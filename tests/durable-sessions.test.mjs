import test from 'node:test';import assert from 'node:assert/strict';
import {createDurableWorkspaceSessions} from '../server/durable-workspace-sessions.mjs';
import {createDurableSessionRepository} from '../server/durable-session-repository.mjs';
import {createTokenSealer} from '../server/token-sealer.mjs';
const owner='11111111-1111-4111-8111-111111111111';
function fixture(){let time=100000,refreshes=0,hook;const rows=new Map();const repository={async create(r){const v={...r,revision:1};rows.set(r.key,v);return structuredClone(v);},async read(k){return structuredClone(rows.get(k)||null);},async acquire(k,lease,ms){const r=rows.get(k);if(!r||r.revokedAt)return null;if(r.idleAt<=time||r.absoluteAt<=time||r.lease&&r.until<=time){r.revokedAt=time;return null;}if(r.lease)return null;r.lease=lease;r.until=time+ms;return structuredClone(r);},async commit(k,revision,lease,p){const r=rows.get(k);if(!r||r.revokedAt||r.revision!==revision||r.lease!==lease||r.until<=time||r.idleAt<=time)return null;Object.assign(r,p,{revision:revision+1,lease:null});return structuredClone(r);},async revoke(k){const r=rows.get(k);if(r){r.revokedAt=time;r.revision++;r.lease=null;}return structuredClone(r||null);}};const api={async signIn(){return {accessToken:'access',refreshToken:'refresh',expiresAt:time+120000};},async getUser(){return {id:owner,email:'synthetic@example.invalid'};},async isSessionActive(){return true;},async refreshSession(){refreshes++;await hook?.();return {accessToken:'rotated',refreshToken:'rotated-refresh',expiresAt:time+120000};},async signOutLocal(){}};const options={api,repository,sealer:createTokenSealer(Buffer.alloc(32,4)),keyVersion:'test-v1',now:()=>time,idleMs:180000};return {make:()=>createDurableWorkspaceSessions(options),rows,repository,api,advance:n=>time+=n,setHook:h=>hook=h,refreshes:()=>refreshes};}
test('adapter survives instance recreation; ciphertext excludes tokens; passive inspect keeps idle deadline',async()=>{const f=fixture(),s=await f.make().signIn('synthetic@example.invalid','synthetic');const row=[...f.rows.values()][0];assert(!JSON.stringify(row).includes('refreshToken'));f.advance(10000);const inspected=await f.make().inspect(s.sessionId,{touch:false});assert.equal(inspected.expiresAt,s.expiresAt);assert.equal(inspected.csrf,s.csrf);assert(!JSON.stringify(row).includes(s.csrf));assert(!('accessToken' in inspected));assert(!('refreshToken' in inspected));assert(await f.make().checkCsrf(s.sessionId,s.csrf));assert(!await f.make().checkCsrf(s.sessionId,'x'.repeat(43)));});
test('cross-instance renewal uses lease; revoked in-flight refresh cannot resurrect',async()=>{const f=fixture(),s=await f.make().signIn('synthetic@example.invalid','synthetic');f.advance(70000);let release,entered;const gate=new Promise(r=>release=r),start=new Promise(r=>entered=r);f.setHook(async()=>{entered();await gate;});const pending=f.make().inspect(s.sessionId);await start;await assert.rejects(f.make().inspect(s.sessionId),error=>error.code==='SESSION_BUSY');assert(![...f.rows.values()][0].revokedAt);await f.make().signOut(s.sessionId);release();await assert.rejects(pending,/ended/);await assert.rejects(f.make().inspect(s.sessionId));assert.equal(f.refreshes(),1);});
test('expired renewal lease fails closed instead of replaying refresh token',async()=>{const f=fixture(),s=await f.make().signIn('synthetic@example.invalid','synthetic');const row=[...f.rows.values()][0];await f.repository.acquire(row.key,'x'.repeat(43),100);f.advance(101);await assert.rejects(f.make().inspect(s.sessionId));assert.equal(f.refreshes(),0);assert(row.revokedAt);});
test('refresh rotation failure and encryption context tampering revoke sessions',async()=>{for(const mode of ['rotation','context']){const f=fixture(),s=await f.make().signIn('synthetic@example.invalid','synthetic');if(mode==='rotation'){f.advance(70000);f.api.refreshSession=async()=>{throw Error('synthetic refresh failure');};}else [...f.rows.values()][0].ownerId='22222222-2222-4222-8222-222222222222';await assert.rejects(f.make().inspect(s.sessionId),/ended/);assert([...f.rows.values()][0].revokedAt);}});
test('read results withheld after revocation; uncertain writes require reconciliation',async()=>{const f=fixture(),sessions=f.make(),s=await sessions.signIn('synthetic@example.invalid','synthetic');await assert.rejects(sessions.readWithAccess(s.sessionId,async()=>{await sessions.signOut(s.sessionId);return 'private';}));const next=await sessions.signIn('synthetic@example.invalid','synthetic');await assert.rejects(sessions.writeWithAccess(next.sessionId,async()=>true,async()=>{await sessions.signOut(next.sessionId);return 'saved';}),error=>error.code==='SESSION_ENDED'&&error.uncertainWrite===true&&/may have completed/.test(error.message));});
test('RPC adapter only forwards bounded server calls and hides transport errors',async()=>{let args;const r=createDurableSessionRepository({rpc:async(...a)=>{args=a;return {data:{revision:1}};}});assert.deepEqual(await r.read('a'.repeat(64)),{revision:1});assert.equal(args[0],'cc_durable_session');assert.equal(args[1].operation,'read');await assert.rejects(r.read('raw-cookie'));const failed=createDurableSessionRepository({rpc:async()=>({error:{message:'private detail'}})});await assert.rejects(failed.read('a'.repeat(64)),/^Error: Session storage unavailable\.$/);});

test('recovered CSRF survives refresh and tampered hash ends session',async()=>{const f=fixture(),s=await f.make().signIn('synthetic@example.invalid','synthetic');f.advance(70000);assert.equal((await f.make().inspect(s.sessionId)).csrf,s.csrf);assert(await f.make().checkCsrf(s.sessionId,s.csrf));[...f.rows.values()][0].csrfHash='a'.repeat(64);await assert.rejects(f.make().inspect(s.sessionId),/ended/);});
test('sign-out decrypts bundled access token for remote revocation',async()=>{const f=fixture(),s=await f.make().signIn('synthetic@example.invalid','synthetic');let revoked;f.api.signOutLocal=async token=>{revoked=token;};assert.equal((await f.make().signOut(s.sessionId)).remoteRevoked,true);assert.equal(revoked,'access');});
test('access token validation rejects whitespace and DEL but permits ordinary token letters',async()=>{for(const accessToken of ['has space','has\ttab','has\nnewline','has\rreturn','has'+String.fromCharCode(127)+'del']){const f=fixture();f.api.signIn=async()=>({accessToken,refreshToken:'refresh',expiresAt:200000});await assert.rejects(f.make().signIn('synthetic@example.invalid','synthetic'));}const f=fixture();f.api.signIn=async()=>({accessToken:'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789._-',refreshToken:'refresh',expiresAt:200000});assert((await f.make().signIn('synthetic@example.invalid','synthetic')).sessionId);});

test('confirmed revoked, expired and missing sessions return SESSION_ENDED',async()=>{for(const mode of ['revoked','expired','missing']){const f=fixture(),session=f.make(),s=await session.signIn('synthetic@example.invalid','synthetic');if(mode==='revoked')await session.signOut(s.sessionId);if(mode==='expired')f.advance(180001);if(mode==='missing')f.rows.clear();await assert.rejects(session.inspect(s.sessionId),error=>error.code==='SESSION_ENDED');}});
test('storage outages are typed and do not expose transport details or mask initial failure',async()=>{for(const operation of ['acquire','read','commit']){const f=fixture(),session=f.make(),s=await session.signIn('synthetic@example.invalid','synthetic');if(operation==='read')f.repository.acquire=async()=>null;f.repository[operation]=async()=>{throw Error('private transport details');};if(operation==='commit')f.repository.revoke=async()=>{throw Error('secondary cleanup failure');};await assert.rejects(session.inspect(s.sessionId),error=>error.code==='SESSION_UNAVAILABLE'&&!error.message.includes('private'));}const f=fixture(),session=f.make(),s=await session.signIn('synthetic@example.invalid','synthetic');[...f.rows.values()][0].encrypted='tampered';f.repository.revoke=async()=>{throw Error('cleanup failed');};await assert.rejects(session.inspect(s.sessionId),error=>error.code==='SESSION_ENDED');});
test('readWithAccess propagates busy and unavailable without invoking private read',async()=>{for(const mode of ['busy','unavailable']){const f=fixture(),session=f.make(),s=await session.signIn('synthetic@example.invalid','synthetic');if(mode==='busy')await f.repository.acquire([...f.rows.keys()][0],'x'.repeat(43),10000);else f.repository.acquire=async()=>{throw Error('outage');};let called=false;await assert.rejects(session.readWithAccess(s.sessionId,async()=>{called=true;}),error=>error.code===(mode==='busy'?'SESSION_BUSY':'SESSION_UNAVAILABLE'));assert.equal(called,false);}});

test('same-session step-up persists the upgraded token before releasing the proof', async () => {
  const f = fixture();
  const signed = await f.make().signIn('synthetic@example.invalid', 'synthetic');
  const proof = {id: 'fictional-proof'};
  assert.equal(await f.make().upgradeWithAccess(signed.sessionId, async () => null), undefined);
  assert.deepEqual(await f.make().upgradeWithAccess(signed.sessionId, async actor => {
    assert.equal(actor.accessToken, 'access');
    await assert.rejects(f.make().inspect(signed.sessionId), error => error.code === 'SESSION_BUSY');
    f.api.isSessionActive = async access => access === 'elevated';
    return {proof, token: {accessToken: 'elevated', refreshToken: 'elevated-refresh', expiresAt: 220000}};
  }), proof);
  assert.equal((await f.make().inspect(signed.sessionId)).csrf, signed.csrf);
  assert.equal(await f.make().readWithAccess(signed.sessionId, async actor => actor.accessToken), 'elevated');
});

test('R12 note erasure uses the upgraded durable session and the exact reviewed provider session',async t=>{
 const {createPrivateNoteErasureSession}=await import('../server/private-note-erasure-session.mjs');
 const {createIsolatedAuthenticatorVerifier}=await import('../server/isolated-authenticator-verifier.mjs');
 const f=fixture(),now=()=>100000;
 const {createIsolatedDevelopmentDatabase,identities}=await import('./fixtures/isolated-development-database.mjs');
 const {readFile}=await import('node:fs/promises');
 const db=await createIsolatedDevelopmentDatabase();
 t.after(()=>db.close());
 for(const name of ['private_record_restore_window','private_record_versions','private_note_erasure_inventory','private_note_erasure']){
  await db.exec(await readFile(new URL('../supabase/drafts/'+name+'.sql',import.meta.url),'utf8'));
 }
 const providerSession=identities.sa,owner=identities.a;
 const factor='33333333-3333-4333-8333-333333333333';
 const challenge='44444444-4444-4444-8444-444444444444';
 const recordId='55555555-5555-4555-8555-555555555555';
 const token=(aal,session_id=providerSession)=>'fixture.'+Buffer.from(JSON.stringify({sub:owner,session_id,aal,exp:240})).toString('base64url')+'.fixture';
 const original=token('aal1'),upgraded=token('aal2');
 const paths=[],writes=[];
 const otherNote='66666666-6666-4666-8666-666666666666';
 const preferences='77777777-7777-4777-8777-777777777777';
 for(const id of [recordId,otherNote]){
  await db.query(`insert into public.cc_records(id,owner_id,visibility,section,item_type,origin,payload)
   values($1,$2,'private','Personal Life','note','PRIVATE_COOKIE_NOTE_CREATE',$3)`,
   [id,owner,JSON.stringify({fictional:true,title:'Fictional reviewed note'})]);
  await db.query('update public.cc_records set deleted_at=clock_timestamp() where id=$1',[id]);
 }
 await db.query(`insert into public.cc_records(id,owner_id,visibility,section,item_type,payload)
  values($1,$2,'private','Personal Life','preferences',$3)`,
  [preferences,owner,JSON.stringify({favoriteItems:{items:[{type:'note',id:recordId}]}})]);
 const inspectNote=async id=>({
  source:(await db.query('select to_jsonb(r) as row from public.cc_records r where id=$1',[id])).rows,
  history:(await db.query('select to_jsonb(v) as row from cc_private.record_versions v where record_id=$1 order by id',[id])).rows,
 });
 const selectedBefore=await inspectNote(recordId),otherBefore=await inspectNote(otherNote);
 assert.ok(selectedBefore.history.length>0&&otherBefore.history.length>0);
 let changeSession=false;
 f.api.getUser=async()=>({id:owner,email:'synthetic@example.invalid'});
 f.api.signIn=async()=>({accessToken:original,refreshToken:'fictional-original',expiresAt:240000});
 const verifyStepUp=createIsolatedAuthenticatorVerifier({
  supabaseUrl:'https://fictional.supabase.co',projectRef:'fictional',publishableKey:'sb_publishable_fictional'
 },{now,async fetchImpl(url,request){
  const path=new URL(url).pathname;
  paths.push(path);
  assert.equal(request.headers.Authorization,'Bearer '+original);
  if(path.endsWith('/user'))return Response.json({id:owner,factors:[{id:factor,factor_type:'totp',status:'verified'}]});
  if(path.endsWith('/challenge'))return Response.json({id:challenge});
  assert.equal(path,'/auth/v1/factors/'+factor+'/verify');
  const {code,challenge_id}=JSON.parse(request.body);
  assert.equal(challenge_id,challenge);
  if(code!=='123456')return new Response(null,{status:422});
  return Response.json({access_token:changeSession?token('aal2',factor):upgraded,refresh_token:'fictional-upgraded'});
 }});
 const sessions=f.make();
 const service=createPrivateNoteErasureSession({sessions,verifyStepUp,now,
  async inventory(ownerId,id){
   const [row]=(await db.query('select * from cc_private.private_note_erasure_inventory($1,$2)',[ownerId,id])).rows;
   return row&&{...row,retained_versions:Number(row.retained_versions)};
  },
  async erase(request){
   writes.push(request);
   const {ownerId,sessionId,recordId,sourceState,retainedVersions,revisionDigest}=request;
   const [row]=(await db.query('select cc_private.erase_reviewed_fictional_note($1,$2,$3,$4,$5,$6) as erased',
     [ownerId,sessionId,recordId,sourceState,retainedVersions,revisionDigest])).rows;
   return row.erased;
  }
 });
 const {sessionId}=await sessions.signIn('synthetic@example.invalid','synthetic');
 assert.equal(await service.prepare(sessionId,recordId),null);
 assert.deepEqual(await inspectNote(recordId),selectedBefore);
 assert.equal(paths.length,0);
 await db.query("update public.cc_records set payload=payload-'favoriteItems' where id=$1",[preferences]);
 let review=await service.prepare(sessionId,recordId);
 assert.ok(review);
 assert.equal(await service.approve(sessionId,{reviewId:review.reviewId,confirmed:false,proof:{code:'123456'}}),false);
 assert.equal(paths.length,0);
 assert.equal(await service.approve(sessionId,{reviewId:review.reviewId,confirmed:true,proof:{code:'123455'}}),false);
 assert.equal(writes.length,0);
 assert.equal(await service.approve(sessionId,{reviewId:review.reviewId,confirmed:true,proof:{code:'123456'}}),false);
 const second=await sessions.signIn('synthetic@example.invalid','synthetic');
 review=await service.prepare(second.sessionId,recordId);
 changeSession=true;
 await assert.rejects(service.approve(second.sessionId,{reviewId:review.reviewId,confirmed:true,proof:{code:'123456'}}),{code:'SESSION_ENDED'});
 assert.equal(writes.length,0);
 changeSession=false;
 review=await service.prepare(sessionId,recordId);
 assert.equal(await service.approve(sessionId,{reviewId:review.reviewId,confirmed:true,proof:{code:'123456'}}),true);
 assert.equal(writes.length,1);
 assert.equal(writes[0].sessionId,providerSession);
 assert.equal(writes[0].recordId,recordId);
 assert.deepEqual((await db.query('select id from public.cc_records where id=$1',[recordId])).rows,[]);
 assert.deepEqual((await db.query('select record_id from cc_private.record_versions where record_id=$1',[recordId])).rows,[]);
 assert.equal(await sessions.readWithAccess(sessionId,actor=>actor.accessToken),upgraded);
 const callsAfterApproval=paths.length;
 assert.equal(await service.approve(sessionId,{reviewId:review.reviewId,confirmed:true,proof:{code:'123456'}}),false);
 assert.equal(paths.length,callsAfterApproval);
 assert.equal(writes.length,1);
 assert.deepEqual(await inspectNote(otherNote),otherBefore);

});

test('isolated R12 HTTPS candidate lists and reviews a note before authenticator approval',async t=>{
 const {createIsolatedNoteErasureCandidate}=await import('../server/isolated-note-erasure-candidate.mjs');
 const {resolve}=await import('node:path');
 const f=fixture(),now=()=>100000;
 const origin='https://workspace.example.test',providerSession='22222222-2222-4222-8222-222222222222';
 const factor='33333333-3333-4333-8333-333333333333',recordId='55555555-5555-4555-8555-555555555555';
 const token=aal=>'fixture.'+Buffer.from(JSON.stringify({sub:owner,session_id:providerSession,aal,exp:240})).toString('base64url')+'.fixture';
 const row={id:recordId,owner_id:owner,household_id:null,visibility:'private',item_type:'note',section:'Personal Life',
  origin:'PRIVATE_COOKIE_NOTE_CREATE',version:2,deleted_at:new Date(90000).toISOString(),payload:{fictional:true,title:'Fictional removed note'}};
 let erased=false,providerCalls=0;
 Object.assign(f.api,{
  signIn:async()=>({accessToken:token('aal1'),refreshToken:'fictional-original',expiresAt:240000}),
  listPrivateBriefRecords:async()=>[],
  getPrivateRecordState:async()=>erased?[]:[row],
  listPrivateDeletedRecords:async()=>erased?[]:[row],
  setPrivateRecordDeletedAt:async()=>{throw Error('Unexpected restore');},
 });
 const options={origin,root:resolve('.'),approvedProjectRef:'fictional',
  authConfig:{supabaseUrl:'https://fictional.supabase.co',projectRef:'fictional',publishableKey:'sb_publishable_fictional'},
  api:f.api,repository:f.repository,sealer:createTokenSealer(Buffer.alloc(32,4)),keyVersion:'test-v1',now,
  async fetchImpl(url,request){
   providerCalls++;
   const path=new URL(url).pathname;
   if(path.endsWith('/user'))return Response.json({id:owner,factors:[{id:factor,factor_type:'totp',status:'verified'}]});
   if(path.endsWith('/challenge'))return Response.json({id:factor});
   assert.equal(JSON.parse(request.body).code,'123456');
   return Response.json({access_token:token('aal2'),refresh_token:'fictional-upgraded'});
  },
  async query(sql,args){
   if(sql.includes('private_note_erasure_inventory')){
    assert.deepEqual(args,[owner,recordId]);
    return{rows:[{source_state:'recently-deleted',retained_versions:1n,revision_digest:'a'.repeat(64)}]};
   }
   assert.match(sql,/erase_reviewed_fictional_note/);
   assert.deepEqual(args,[owner,providerSession,recordId,'recently-deleted',1,'a'.repeat(64)]);
   erased=true;
   return{rows:[{erased:true}]};
  },
 };
 assert.throws(()=>createIsolatedNoteErasureCandidate({...options,approvedProjectRef:'other'}),/Explicit isolated/);
 const candidate=createIsolatedNoteErasureCandidate(options);
 t.after(()=>candidate.dispose());
 let cookie='',csrf='';
 async function call(url,body){
  const req={url,method:body?'POST':'GET',socket:{encrypted:true,remoteAddress:'192.0.2.10'},
   headers:{host:'workspace.example.test',cookie,...(body?{origin,'content-type':'application/json','x-cc-request':'workspace-session','x-cc-csrf':csrf}:{})},
   async *[Symbol.asyncIterator](){yield JSON.stringify(body);}};
  const res={writeHead(status,headers){this.status=status;this.headers=headers;return this;},end(body){this.body=body;}};
  await candidate.handle(req,res);
  if(res.headers?.['Set-Cookie'])cookie=res.headers['Set-Cookie'].split(';')[0];
  const data=JSON.parse(res.body);
  if(data.csrf)csrf=data.csrf;
  return{status:res.status,data};
 }
 const config=await call('/dev-config.json');
 assert.equal(config.data.privateNoteErasure,true);
 await call('/auth/workspace/status');
 assert.equal((await call('/auth/workspace/login',{email:'fictional@example.test',password:'fictional-only'})).status,200);
 assert.equal((await call('/auth/workspace/status')).status,200);
 assert.equal((await call('/auth/workspace/check')).status,200);
 const list=await call('/auth/workspace/records/deleted',{offset:0});
 assert.equal(list.status,200);
 const {recordToken}=list.data.records[0];
 const review=await call('/auth/workspace/notes/erasure-prepare',{selection:recordToken});
 assert.equal(review.status,200);
 assert.equal(review.data.retainedVersions,1);
 assert.equal(providerCalls,0);
 const approval={reviewId:review.data.reviewId,approved:true,code:'123456'};
 assert.deepEqual((await call('/auth/workspace/notes/erasure-approve',approval)).data,{erased:true});
 assert.equal(providerCalls,3);
 assert.equal((await call('/auth/workspace/notes/erasure-approve',approval)).status,409);
 assert.equal((await call('/auth/workspace/records/deleted',{offset:0})).data.matchCount,0);
});

test('a pending read cannot return the previous owner’s data after a durable identity replacement',async()=>{
 const f=fixture(),sessions=f.make();
 const signed=await sessions.signIn('synthetic@example.invalid','synthetic');
 const [key]=f.rows.keys();
 const replacement='22222222-2222-4222-8222-222222222222';
 const sealer=createTokenSealer(Buffer.alloc(32,4));
 await assert.rejects(sessions.readWithAccess(signed.sessionId,async actor=>{
  assert.equal(actor.ownerId,owner);
  const row=f.rows.get(key);
  const bundle=sealer.unseal(row.encrypted,`workspace-session:${owner}:${key}:${row.keyVersion}`);
  row.ownerId=replacement;
  row.encrypted=sealer.seal(bundle,`workspace-session:${replacement}:${key}:${row.keyVersion}`);
  f.api.getUser=async()=>({id:replacement,email:'replacement@example.invalid'});
  return 'previous owner result';
 }),error=>error.code==='SESSION_ENDED');
});
