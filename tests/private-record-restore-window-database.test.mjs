// Offline fictional PostgreSQL only.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';
import {actor, administrator, createIsolatedDevelopmentDatabase, identities} from './fixtures/isolated-development-database.mjs';
import {privateWorkspaceRestoreDigest} from '../server/private-workspace-restore-contract.mjs';
import {withinPrivateRecoveryWindow} from '../src/private-record-retention.mjs';

const draft = name => readFile(new URL('../supabase/drafts/'+name+'.sql', import.meta.url),'utf8');

test('the installed restore predicate agrees with the app across the exact anniversary and daylight saving',async t=>{
 const db=await createIsolatedDevelopmentDatabase();
 t.after(()=>db.close());
 await db.exec(await draft('private_record_restore_window'));
 await actor(db,identities.a,identities.sa);
 await db.exec("set time zone 'America/New_York'");
 const removed='2026-02-01T12:00:00.123456Z',start=Date.parse(removed);
 for(const elapsed of [-1,0,90*86400000-1,90*86400000,90*86400000+1]){
  const now=start+elapsed;
  const {rows}=await db.query('select cc_private.within_record_restore_window($1,$2) as eligible',[removed,new Date(now).toISOString()]);
  assert.equal(rows[0].eligible,withinPrivateRecoveryWindow(removed,now));
 }
});

test('ordinary updates enforce the original removal time for every protected private type and rollback preserves rows',async t=>{
 const db=await createIsolatedDevelopmentDatabase();
 t.after(()=>db.close());
 await db.exec(await draft('private_record_restore_window'));
 await actor(db,identities.a,identities.sa);
 const payload={fictional:true,title:'Fictional recovery timing'};
 async function insert(type,section){
  const id=randomUUID();
  await db.query("insert into public.cc_records (id,owner_id,visibility,section,item_type,payload,deleted_at) values ($1,$2,'private',$3,$4,$5,clock_timestamp()-interval '91 days')",[id,identities.a,section,type,JSON.stringify(payload)]);
  return id;
 }
 const ids=[];
 for(const [type,section] of [['task','Work'],['note','Personal Life'],['event','Calendar'],['project','Work'],['saved_search','Personal Life']]){
  const id=await insert(type,section);
  ids.push(id);
  const read=async()=>(await db.query('select to_jsonb(r) row from public.cc_records r where id=$1',[id])).rows[0].row;
  const before=await read();
  await assert.rejects(db.query('update public.cc_records set deleted_at=null where id=$1',[id]),/outside its 90-day/);
  await assert.rejects(db.query('update public.cc_records set deleted_at=clock_timestamp() where id=$1',[id]),/original removed/);
  await assert.rejects(db.query("update public.cc_records set item_type='other' where id=$1",[id]),/original removed/);
  assert.deepEqual(await read(),before);
 }
 const active=randomUUID();
 await db.query("insert into public.cc_records(id,owner_id,visibility,section,item_type,payload) values($1,$2,'private','Work','task',$3)",[active,identities.a,JSON.stringify(payload)]);
 await db.query('update public.cc_records set deleted_at=clock_timestamp() where id=$1',[active]);
 await actor(db,identities.b,identities.sb);
 assert.equal((await db.query('update public.cc_records set deleted_at=null where id=$1 returning id',[active])).rows.length,0);
 await actor(db,identities.a,identities.sa);
 assert.equal((await db.query('update public.cc_records set deleted_at=null where id=$1 returning payload',[active])).rows[0].payload.title,payload.title);
 const count=async()=>(await db.query('select count(*)::int n from public.cc_records where id=any($1::uuid[]) and deleted_at is not null',[ids])).rows[0].n;
 assert.equal(await count(),5);
 await administrator(db);
 await db.exec(await draft('private_record_restore_window_rollback'));
 assert.equal(await count(),5);
 assert.equal((await db.query("select to_regprocedure('cc_private.guard_record_restore_window()') as guard")).rows[0].guard,null);
 await db.exec(await draft('private_record_restore_window'));
});

test('confirmed removal and its explicit Undo preserve exact payloads, source identity and both prior versions',async t=>{
 const {createPrivateRecordRecovery,privateRecoveryState}=await import('../server/private-record-recovery.mjs');
 const db=await createIsolatedDevelopmentDatabase();
 t.after(()=>db.close());
 await db.exec(await draft('private_record_restore_window'));
 await db.exec(await draft('private_record_versions'));
 const owner=identities.a,viewer={ownerId:owner,accessToken:'fictional'};
 await actor(db,owner,identities.sa);
 const row=async id=>(await db.query('select to_jsonb(r) value from public.cc_records r where id=$1',[id])).rows[0].value;
 const versions=async id=>(await db.query('select snapshot,source_version,operation,recovery from cc_private.record_versions where record_id=$1 order by source_version',[id])).rows;
 const sparse=record=>privateRecoveryState(record,owner,{allowProjects:true});
 let clock=Date.now();
 const api={
  listPrivateDeletedRecords:async()=>[],
  getPrivateRecordState:async(_token,id)=>[sparse(await row(id))],
  setPrivateRecordDeletedAt:async(_token,record,ownerId,deletedAt)=>(await db.query(
   'update public.cc_records r set deleted_at=$1 where id=$2 and owner_id=$3 and version=$4 and deleted_at is not distinct from $5 returning to_jsonb(r) value',
   [deletedAt,record.id,ownerId,record.version,record.deleted_at]
  )).rows.map(result=>sparse(result.value))
 };
 const recovery=createPrivateRecordRecovery({api,now:()=>clock,allowProjects:true});
 t.after(()=>recovery.dispose());
 async function approve(token,onRemoved){
  const review=await recovery.prepare('audit',viewer,token),claim=recovery.claim('audit',owner,review.reviewId);
  assert.equal(await recovery.authorize(claim,viewer),true);
  return recovery.save(claim,viewer,onRemoved);
 }
 async function insert(type,section,deletedAt=null){
  const id=randomUUID(),payload={fictional:true,title:'Same fictional title',extension:{original:id},...(type==='project'?{schemaVersion:1}:{})};
  await db.query("insert into public.cc_records(id,owner_id,visibility,section,item_type,origin,payload,deleted_at) values($1,$2,'private',$3,$4,$5,$6,$7)",
   [id,owner,section,type,type==='project'?'PRIVATE_COOKIE_PROJECT':'manual-test',JSON.stringify(payload),deletedAt]);
  return row(id);
 }
 const untouched=await insert('note','Personal Life');
 for(const [type,section] of [['note','Personal Life'],['task','Work'],['event','Calendar'],['project','Work']]){
  const original=await insert(type,section);
  const remove=recovery.begin('audit',owner,clock+300000)(sparse(original)).recordToken;
  let acknowledged;
  assert.deepEqual(await approve(remove,r=>{acknowledged=r;}),{saved:true,restored:false});
  const removed=await row(original.id);
  assert.equal(removed.version,original.version+1);
  assert.equal(Date.parse(removed.deleted_at),clock);
  const undo=recovery.add('audit',owner,clock+300000,acknowledged);
  assert.deepEqual(await approve(undo.recordToken),{saved:true,restored:true});
  const restored=await row(original.id);
  assert.equal(restored.deleted_at,null);
  assert.equal(restored.version,original.version+2);
  assert.deepEqual(restored.payload,original.payload);
  const history=await versions(original.id);
  assert.deepEqual(history.map(({snapshot,...entry})=>entry),[original,removed].map(r=>({source_version:r.version,operation:'UPDATE',recovery:null})));
  assert.deepEqual(history.map(entry=>privateWorkspaceRestoreDigest([entry.snapshot])),[original,removed].map(r=>privateWorkspaceRestoreDigest([r])));
 }
 assert.deepEqual(await row(untouched.id),untouched);
 assert.deepEqual(await versions(untouched.id),[]);
 // A stale application clock cannot override the database deadline or create a misleading audit entry.
 const expired=await insert('note','Personal Life',new Date(clock-91*86400000).toISOString());
 clock=Date.parse(expired.deleted_at)+86400000;
 const denied=recovery.add('audit',owner,clock+300000,sparse(expired));
 await assert.rejects(approve(denied.recordToken),/outside its 90-day/);
 assert.deepEqual(await row(expired.id),expired);
 assert.deepEqual(await versions(expired.id),[]);
});

test('deleting an expired source retains its contents in protected history and rollback restores the source',async t=>{
 const db=await createIsolatedDevelopmentDatabase();
 t.after(()=>db.close());
 await db.exec(await draft('private_record_restore_window'));
 await db.exec(await draft('private_record_versions'));
 await db.exec(await draft('private_record_retention_cleanup'));
 const id=randomUUID();
 const payload={fictional:true,title:'Fictional expired note',body:'Fictional retained text'};
 await db.query(`insert into public.cc_records
  (id,owner_id,visibility,section,item_type,origin,payload,deleted_at)
  values ($1,$2,'private','Personal Life','note','PRIVATE_COOKIE_NOTE_CREATE',$3,clock_timestamp()-interval '91 days')`,
  [id,identities.a,JSON.stringify(payload)]);
 const source=()=>db.query('select to_jsonb(r) as row from public.cc_records r where id=$1',[id]);
 const history=()=>db.query('select operation,snapshot from cc_private.record_versions where record_id=$1',[id]);
 const cleanup=async (version=1)=>(await db.query(
  'select cc_private.cleanup_expired_private_record($1,$2,$3,(select deleted_at from public.cc_records where id=$2)) as removed',
  [identities.a,id,version]
 )).rows[0].removed;
 const before=(await source()).rows;
 assert.equal(before.length,1);
 assert.equal(await cleanup(2),false);
 await actor(db,identities.a,identities.sa);
 await assert.rejects(cleanup(),/permission denied/);
 await administrator(db);
 await db.exec('alter table public.cc_records disable trigger cc_capture_private_record_version');
 await assert.rejects(cleanup(),/requires enabled history capture/);
 await db.exec('alter table public.cc_records enable trigger cc_capture_private_record_version');
 await db.exec('begin');
 try{
  await db.exec(`create or replace function cc_private.capture_record_version()
    returns trigger language plpgsql as $$begin return old; end$$`);
  await assert.rejects(cleanup(),/could not verify the saved source version/);
 }finally{
  await db.exec('rollback');
 }
 assert.deepEqual((await source()).rows,before);
 assert.deepEqual((await history()).rows,[]);
 const referenceId=randomUUID();
 for(const [type,reference] of [
  ['project',{noteIds:[id]}],
  ['preferences',{favoriteItems:{items:[{type:'note',id}]}}],
 ]){
  await db.exec('begin');
  try{
   // Simulate a legacy reference that predates current link validation.
   await db.exec('alter table public.cc_records disable trigger user');
   await db.query(`insert into public.cc_records
    (id,owner_id,visibility,section,item_type,origin,payload)
    values ($1,$2,'private','Work',$3,'PRIVATE_COOKIE_PROJECT',$4)`,
    [referenceId,identities.a,type,JSON.stringify(reference)]);
   await db.exec('alter table public.cc_records enable trigger user');
   assert.equal(await cleanup(),false);
   assert.deepEqual((await source()).rows,before);
   assert.deepEqual((await history()).rows,[]);
  }finally{
   await db.exec('rollback');
  }
 }

 await db.exec('begin');
 try{
  assert.equal(await cleanup(),true);
  assert.deepEqual((await source()).rows,[]);
  const versions=(await history()).rows;
  assert.equal(versions.length,1);
  assert.equal(versions[0].operation,'DELETE');
  assert.deepEqual(versions[0].snapshot.payload,payload);
 }finally{
  await db.exec('rollback');
 }
 assert.deepEqual((await source()).rows,before);
 assert.deepEqual((await history()).rows,[]);
 await db.exec('begin');
 try{
  assert.equal(await cleanup(),true);
  await db.exec('commit');
 }catch(error){
  await db.exec('rollback');
  throw error;
 }
 assert.equal(await cleanup(),false);
 assert.deepEqual((await source()).rows,[]);
 const retained=(await history()).rows;
 assert.equal(retained.length,1);
 assert.deepEqual(retained[0].snapshot.payload,payload);
});

test('bounded cleanup pass advances past referenced notes and preserves committed history on retry',async t=>{
 const db=await createIsolatedDevelopmentDatabase();
 t.after(()=>db.close());
 await db.exec(await draft('private_record_restore_window'));
 await db.exec(await draft('private_record_versions'));
 await db.exec(await draft('private_record_retention_cleanup'));
 await db.exec(await draft('private_note_erasure_inventory'));
 const ids=Array.from({length:4},randomUUID).sort();
 for(const [index,id] of ids.entries()){
  await db.query(`insert into public.cc_records
   (id,owner_id,visibility,section,item_type,origin,payload,deleted_at)
   values ($1,$2,'private','Personal Life','note','PRIVATE_COOKIE_NOTE_CREATE',$3,
           clock_timestamp()-$4::integer*interval '1 day')`,
   [id,index===2?identities.b:identities.a,JSON.stringify({fictional:true,title:'Fictional batch note'}),index===3?1:91]);
 }
 await db.query(`insert into public.cc_records(owner_id,visibility,section,item_type,payload)
  values ($1,'private','Personal Life','preferences',$2)`,
  [identities.a,JSON.stringify({favoriteItems:{items:[{type:'note',id:ids[0]}]}})]);
 const batch=async (after=null,limit=1)=>(await db.query(
  'select * from cc_private.cleanup_expired_private_record_batch($1,$2,$3)',[identities.a,limit,after]
 )).rows[0];
 const inventoryRaw=async (id,owner=identities.a)=>(await db.query(
  'select * from cc_private.private_note_erasure_inventory($1,$2)',[owner,id]
 )).rows;
 const inventory=async (id,owner)=>(await inventoryRaw(id,owner))
  .map(({revision_digest,...summary})=>summary);
 const recheck=async (id,state,versions,owner=identities.a,digest)=>(await db.query(
  'select cc_private.check_private_note_erasure_review($1,$2,$3,$4,$5) as eligible',
  [owner,id,state,versions,digest ?? (await inventoryRaw(id,owner))[0]?.revision_digest ?? '0'.repeat(64)]
 )).rows[0].eligible;
 assert.deepEqual(await inventory(ids[0]),[{source_state:'recently-deleted',retained_versions:0,blocked_by_references:true}]);
 await db.exec('begin');
 try{
  await db.query(`update public.cc_records set payload=payload-'favoriteItems'
   where owner_id=$1 and item_type='preferences'`,[identities.a]);
  assert.deepEqual(await inventory(ids[0]),[{source_state:'recently-deleted',retained_versions:0,blocked_by_references:false}]);
 }finally{
  await db.exec('rollback');
 }
 assert.deepEqual(await inventory(ids[0]),[{source_state:'recently-deleted',retained_versions:0,blocked_by_references:true}]);
 assert.deepEqual(await inventory(ids[2]),[]);
 assert.equal(await recheck(ids[0],'recently-deleted',0),false);
 assert.equal(await recheck(ids[3],'recently-deleted',0),true);
 assert.equal(await recheck(ids[3],'recently-deleted',1),false);
 await actor(db,identities.a,identities.sa);
 await assert.rejects(inventory(ids[0]),/permission denied/);
 await assert.rejects(recheck(ids[0],'recently-deleted',0,identities.a,'0'.repeat(64)),/permission denied/);
 await administrator(db);
 await assert.rejects(batch(null,51),/batch limit/);
 assert.deepEqual(await batch(),{examined:1,removed:0,last_examined:ids[0]});
 const {runPrivateRecordRetentionPass}=await import('../server/private-record-retention-worker.mjs');
 const pass=()=>runPrivateRecordRetentionPass({query:db.query.bind(db),ownerId:identities.a});
 assert.deepEqual(await pass(),{examined:2,removed:1,nextCursor:null});
 assert.deepEqual(await inventory(ids[1]),[{source_state:'history-only',retained_versions:1,blocked_by_references:false}]);
 assert.deepEqual(await inventory(ids[1],identities.b),[]);
 assert.equal(await recheck(ids[1],'recently-deleted',1),false);
 assert.equal(await recheck(ids[1],'history-only',1),true);
 assert.equal(await recheck(ids[1],'history-only',1,identities.b),false);
 const [reviewed]=await inventoryRaw(ids[1]);
 assert.match(reviewed.revision_digest,/^[0-9a-f]{64}$/);
 await db.exec('begin');
 try{
  await db.exec('alter table cc_private.record_versions disable trigger cc_immutable_private_record_version');
  await db.query(`update cc_private.record_versions set snapshot=jsonb_set(snapshot,'{payload,title}','"Fictional changed history"')
   where record_id=$1`,[ids[1]]);
  assert.equal(await recheck(ids[1],'history-only',1,identities.a,reviewed.revision_digest),false);
 }finally{
  await db.exec('rollback');
 }
 assert.equal(await recheck(ids[1],'history-only',1,identities.a,reviewed.revision_digest),true);
 await db.query(`update public.cc_records set payload=$2
  where owner_id=$1 and item_type='preferences'`,
  [identities.a,JSON.stringify({favoriteItems:{items:[{type:'note',id:ids[1]}]}})]);
 assert.equal(await recheck(ids[1],'history-only',1),false);
 assert.deepEqual(await batch(ids[0]),{examined:0,removed:0,last_examined:null});
 assert.deepEqual((await db.query('select id from public.cc_records where id=any($1::uuid[]) order by id',[ids])).rows,
  [ids[0],ids[2],ids[3]].map(id=>({id})));
 assert.deepEqual((await db.query("select record_id from cc_private.record_versions where operation='DELETE'")).rows,[{record_id:ids[1]}]);
});

test('fictional erasure commits note and history together and restores both on failure',async t=>{
 const {createPrivateNoteErasureReview}=await import('../server/private-note-erasure-review.mjs');
 const db=await createIsolatedDevelopmentDatabase();
 t.after(()=>db.close());
 for(const name of ['private_record_restore_window','private_record_versions','private_note_erasure_inventory','private_note_erasure','private_record_retention_cleanup']){
  await db.exec(await draft(name));
 }
 const ownerId=identities.a,sessionId=identities.sa,id=randomUUID(),unrelated=randomUUID(),expired=randomUUID();
 const payload=JSON.stringify({fictional:true,title:'Fictional erasure drill'});
 for(const record of [id,unrelated,expired]){
  await db.query(`insert into public.cc_records(id,owner_id,visibility,section,item_type,origin,payload)
    values($1,$2,'private','Personal Life','note','PRIVATE_COOKIE_NOTE_CREATE',$3)`,[record,ownerId,payload]);
  await db.query("update public.cc_records set deleted_at=clock_timestamp()-$2::int*interval '1 day' where id=$1",[record,record===expired?91:0]);
 }
 const counts=async record=>(await db.query(`select
    (select count(*)::int from public.cc_records where id=$1) as sources,
    (select count(*)::int from cc_private.record_versions where record_id=$1) as versions`,[record])).rows[0];
 const snapshot=async record=>(await db.query(`select
    (select to_jsonb(r) from public.cc_records r where id=$1) as source,
    (select jsonb_agg(to_jsonb(v) order by v.source_version, v.operation)
       from cc_private.record_versions v where record_id=$1) as history`,[record])).rows[0];
 let clock=1;
 let failDuringErase=true;
 const service=createPrivateNoteErasureReview({
  now:()=>clock,
  inventory:async(owner,record)=>{
   const [inventory]=(await db.query('select * from cc_private.private_note_erasure_inventory($1,$2)',[owner,record])).rows;
   return inventory&&{...inventory,retained_versions:Number(inventory.retained_versions)};
  },
  reauthenticate:async(binding,proof)=>proof==='fictional-proof'
   ? {...binding,method:'authenticator',verifiedAt:clock,expiresAt:clock+60_000}:null,
  erase:async request=>{
   await db.exec('begin');
   try{
    const [check]=(await db.query('select cc_private.erase_reviewed_fictional_note($1,$2,$3,$4,$5,$6) as allowed',
     [request.ownerId,request.sessionId,request.recordId,request.sourceState,request.retainedVersions,request.revisionDigest])).rows;
    if(!check.allowed){
     await db.exec('rollback');
     return false;
    }
    if(failDuringErase)throw Error('Fictional transaction interruption');
    await db.exec('commit');
    return true;
   }catch(error){
    await db.exec('rollback');
    throw error;
   }
  },
 });
 const identity={ownerId,sessionId};
 async function approve(record=id,requester=identity){
  const review=await service.prepare(requester,record);
  return service.approve(requester,{reviewId:review.reviewId,confirmed:true,proof:'fictional-proof'});
 }
 const submit=(review,requester=identity,proof='fictional-proof')=>
  service.approve(requester,{reviewId:review.reviewId,confirmed:true,proof});
 const baseline=await snapshot(id);
 for(const proof of [null,'incorrect-fictional-proof']){
  assert.equal(await submit(await service.prepare(identity,id),identity,proof),false);
  assert.deepEqual(await snapshot(id),baseline);
 }

 const crossTab=await service.prepare(identity,id);
 assert.equal(await submit(crossTab,{ownerId,sessionId:identities.sb}),false);
 assert.deepEqual(await snapshot(id),baseline);
 const expiredReview=await service.prepare(identity,id);
 clock=expiredReview.expiresAt;
 assert.equal(await submit(expiredReview),false);
 assert.deepEqual(await snapshot(id),baseline);

 const staleSource=await service.prepare(identity,unrelated);
 await db.query("update public.cc_records set deleted_at=null where id=$1",[unrelated]);
 const restored=await snapshot(unrelated);
 assert.equal(await submit(staleSource),false);
 assert.deepEqual(await snapshot(unrelated),restored);
 await db.query("update public.cc_records set deleted_at=clock_timestamp() where id=$1",[unrelated]);
 const staleHistory=await service.prepare(identity,unrelated);
 await db.exec('alter table cc_private.record_versions disable trigger cc_immutable_private_record_version');
 await db.query(`update cc_private.record_versions set snapshot=jsonb_set(snapshot,'{payload,title}','"Fictional altered history"')
   where record_id=$1`,[unrelated]);
 await db.exec('alter table cc_private.record_versions enable trigger cc_immutable_private_record_version');
 const changed=await snapshot(unrelated);
 assert.equal(await submit(staleHistory),false);
 assert.deepEqual(await snapshot(unrelated),changed);
 await assert.rejects(approve(),/Fictional transaction interruption/);
 assert.deepEqual(await counts(id),{sources:1,versions:1});
 failDuringErase=false;
 assert.equal(await approve(),true);
 assert.deepEqual(await counts(id),{sources:0,versions:0});
 assert.deepEqual(await snapshot(unrelated),changed);
 assert.deepEqual((await db.query('select count(*)::int as count from cc_private.note_erasure_scope')).rows,[{count:0}]);
 assert.equal(await approve(unrelated,{ownerId,sessionId:identities.sb}),false);
 assert.deepEqual(await snapshot(unrelated),changed);
 assert.equal((await db.query(
  'select cc_private.cleanup_expired_private_record($1,$2,2,(select deleted_at from public.cc_records where id=$2)) as removed',
  [ownerId,expired]
 )).rows[0].removed,true);
 assert.deepEqual(await counts(expired),{sources:0,versions:2});
 assert.equal(await approve(expired),true);
 assert.deepEqual(await counts(expired),{sources:0,versions:0});
 await actor(db,ownerId,sessionId);
 const ready=async()=>(await db.query('select public.cc_private_record_versions_ready() as ready')).rows[0].ready;
 assert.equal(await ready(),true);
 await assert.rejects(db.query('select cc_private.erase_reviewed_fictional_note($1,$2,$3,$4,$5,$6)',
  [ownerId,sessionId,unrelated,'recently-deleted',1,'0'.repeat(64)]),/permission denied/);
 await administrator(db);
 await db.exec('begin');
 try{
  await db.exec('grant insert on cc_private.note_erasure_scope to authenticated');
  await actor(db,ownerId,sessionId);
  assert.equal(await ready(),false);
 }finally{
  await db.exec('rollback');
 }
 await administrator(db);

 await assert.rejects(db.query('delete from cc_private.record_versions where record_id=$1',[unrelated]),/cannot be edited or deleted/);
 const revokedReview=await service.prepare(identity,unrelated);
 await db.query('delete from auth.sessions where id=$1',[sessionId]);
 assert.equal(await submit(revokedReview),false);
 assert.deepEqual(await snapshot(unrelated),changed);
});

test('retention cleans eligible native Calendar fixtures without touching provider or referenced copies',async t=>{
 const {runPrivateRecordRetentionPass}=await import('../server/private-record-retention-worker.mjs');
 const db=await createIsolatedDevelopmentDatabase();
 t.after(()=>db.close());
 for(const name of ['private_record_restore_window','private_record_versions','private_record_retention_cleanup']){
  await db.exec(await draft(name));
 }
 const rows=[
  [randomUUID(),'event','PRIVATE_COOKIE_EVENT_CREATE',91],
  [randomUUID(),'event','PRIVATE_COOKIE_EVENT_CREATE',91],
  [randomUUID(),'event','PRIVATE_COOKIE_EVENT_CREATE',1],
  [randomUUID(),'provider_mac_event','apple_import_qa',91],
 ];
 const payload=JSON.stringify({fictional:true,title:'Fictional Calendar retention'});
 for(const [id,type,origin,age] of rows){
  await db.query(`insert into public.cc_records
   (id,owner_id,visibility,section,item_type,origin,payload,deleted_at)
   values ($1,$2,'private','Calendar',$3,$4,$5,clock_timestamp()-$6::integer*interval '1 day')`,
   [id,identities.a,type,origin,payload,age]);
 }
 await db.query(`insert into public.cc_records(owner_id,visibility,section,item_type,payload)
  values ($1,'private','Personal Life','preferences',$2)`,
  [identities.a,JSON.stringify({favoriteItems:{items:[{type:'event',id:rows[1][0]}]}})]);
 const pass=()=>runPrivateRecordRetentionPass({query:db.query.bind(db),ownerId:identities.a,recordType:'event'});
 assert.deepEqual(await pass(),{examined:2,removed:1,nextCursor:null});
 assert.equal((await db.query('select count(*)::int as n from public.cc_records where id=any($1::uuid[])',
  [rows.slice(1).map(([id])=>id)])).rows[0].n,3);
 assert.deepEqual((await db.query("select record_id,snapshot->'payload' as payload from cc_private.record_versions where operation='DELETE'")).rows,
  [{record_id:rows[0][0],payload:JSON.parse(payload)}]);
 assert.deepEqual(await pass(),{examined:1,removed:0,nextCursor:null});
});

test('task and project retention keeps linked and specialized fixtures while preserving history',async t=>{
 const {runPrivateRecordRetentionPass}=await import('../server/private-record-retention-worker.mjs');
 const db=await createIsolatedDevelopmentDatabase();
 t.after(()=>db.close());
 for(const name of ['private_record_restore_window','private_record_versions','private_record_retention_cleanup']){
  await db.exec(await draft(name));
 }
 async function add(type,origin,extra={},removed=true){
  const id=randomUUID();
  await db.query(`insert into public.cc_records(id,owner_id,visibility,section,item_type,origin,payload,deleted_at)
   values ($1,$2,'private','Work',$3,$4,$5,
    case when $6::boolean then clock_timestamp()-interval '91 days' end)`,
   [id,identities.a,type,origin,JSON.stringify({fictional:true,title:'Fictional retention',...extra}),removed]);
  return id;
 }
 const task=extra=>add('task','PRIVATE_COOKIE_TASK_CREATE',extra);
 const project=extra=>add('project','PRIVATE_COOKIE_PROJECT',{schemaVersion:1,...extra});
 const removedTask=await task(),linkedTask=await task(),recurringTask=await task({recurrence:{ordinal:0}});
 const removedProject=await project(),linkedProject=await project(),asset=await project({homeAsset:{}});
 const documentId=randomUUID(),contentKey='a'.repeat(64);
 await db.query('insert into public.cc_private_documents(owner_id,id,content_key,metadata,file_envelope) values($1,$2,$3,$4,$5)',
  [identities.a,documentId,contentKey,'fictional sealed metadata','fictional original']);
 const attachedProject=await project({workOriginal:{documentId,contentKey}});
 const ref=await add('common_task_link','FICTIONAL_FIXTURE',
  {task:{recordId:linkedTask.toUpperCase()},target:{recordId:linkedProject}},false);
 const pass=recordType=>runPrivateRecordRetentionPass({query:db.query.bind(db),ownerId:identities.a,recordType});
 assert.deepEqual(await pass('task'),{examined:2,removed:1,nextCursor:null});
 assert.deepEqual(await pass('project'),{examined:2,removed:1,nextCursor:null});
 const direct=await db.query(`select cc_private.cleanup_expired_private_record(
  $1,id,version,deleted_at,'project') as removed from public.cc_records where id=$2`,
  [identities.a,attachedProject]);
 assert.deepEqual(direct.rows,[{removed:false}]);
 const fixtureIds=[removedTask,linkedTask,recurringTask,removedProject,linkedProject,asset,attachedProject,ref];
 const present=(await db.query('select id from public.cc_records where id=any($1::uuid[]) order by id',
  [fixtureIds])).rows.map(row=>row.id);
 assert.deepEqual(present,[linkedTask,recurringTask,linkedProject,asset,attachedProject,ref].sort());
 assert.deepEqual((await db.query("select file_envelope from public.cc_private_documents where owner_id=$1 and id=$2",
  [identities.a,documentId])).rows,[{file_envelope:"fictional original"}]);
 assert.deepEqual((await db.query("select record_id from cc_private.record_versions where operation='DELETE' order by record_id")).rows,
  [removedTask,removedProject].sort().map(record_id=>({record_id})));

 // This checkout predates the Work picker. Model the resulting unlink in the fixture
 // and let the actual retention worker re-evaluate the expired project.
 await db.query("update public.cc_records set payload=payload-'workOriginal' where id=$1",[attachedProject]);
 assert.deepEqual(await pass('project'),{examined:2,removed:1,nextCursor:null});
 assert.deepEqual(await pass('project'),{examined:1,removed:0,nextCursor:null});
 assert.deepEqual((await db.query('select id from public.cc_records where id=$1',[attachedProject])).rows,[]);
 assert.deepEqual((await db.query('select file_envelope from public.cc_private_documents where owner_id=$1 and id=$2',
  [identities.a,documentId])).rows,[{file_envelope:'fictional original'}]);
 assert.equal((await db.query("select count(*)::int as count from cc_private.record_versions where record_id=$1 and operation='DELETE'",
  [attachedProject])).rows[0].count,1);
});

test('retention preserves an expired note and its widget alias until unlinked',async t=>{
 const {runPrivateRecordRetentionPass}=await import('../server/private-record-retention-worker.mjs');
 const db=await createIsolatedDevelopmentDatabase();
 t.after(()=>db.close());
 for(const name of ['private_record_restore_window','private_record_versions',
  'private_widget_source_associations','private_record_retention_cleanup']){
  await db.exec(await draft(name));
 }
 const note=randomUUID(),alias=randomUUID();
 await db.query(`insert into public.cc_records(id,owner_id,visibility,section,item_type,origin,payload,deleted_at)
  values ($1,$2,'private','Personal Life','note','PRIVATE_COOKIE_NOTE_CREATE',$3,clock_timestamp()-interval '91 days')`,
  [note,identities.a,JSON.stringify({fictional:true,title:'Fictional linked note'})]);
 await db.query(`insert into cc_private.widget_source_associations(owner_id,association_id,record_id,item_type)
  values ($1,$2,$3,'note')`,[identities.a,alias,note]);
 const pass=()=>runPrivateRecordRetentionPass({query:db.query.bind(db),ownerId:identities.a});
 assert.deepEqual(await pass(),{examined:1,removed:0,nextCursor:null});
 assert.deepEqual((await db.query('select record_id from cc_private.widget_source_associations where association_id=$1',[alias])).rows,
  [{record_id:note}]);
 const rollback=await draft('private_record_retention_cleanup_rollback');
 await db.exec(rollback);
 await assert.rejects(pass(),/does not exist/);
 assert.deepEqual((await db.query('select record_id from cc_private.widget_source_associations where association_id=$1',[alias])).rows,
  [{record_id:note}]);
 assert.equal((await db.query('select count(*)::int as n from public.cc_records where id=$1',[note])).rows[0].n,1);
 await db.exec(await draft('private_record_retention_cleanup'));
 await db.query('delete from cc_private.widget_source_associations where association_id=$1',[alias]);
 assert.deepEqual(await pass(),{examined:1,removed:1,nextCursor:null});
 assert.deepEqual((await db.query("select record_id from cc_private.record_versions where operation='DELETE'")).rows,
  [{record_id:note}]);
 await db.exec(rollback);
 await db.exec(rollback);
 await assert.rejects(pass(),/does not exist/);
 assert.equal((await db.query('select count(*)::int as n from public.cc_records where id=$1',[note])).rows[0].n,0);
 assert.deepEqual((await db.query("select record_id from cc_private.record_versions where operation='DELETE'")).rows,
  [{record_id:note}]);
});

test('a later failure rolls back every earlier deletion in the same retention batch',async t=>{
 const {runPrivateRecordRetentionPass}=await import('../server/private-record-retention-worker.mjs');
 const db=await createIsolatedDevelopmentDatabase();
 t.after(()=>db.close());
 for(const name of ['private_record_restore_window','private_record_versions','private_record_retention_cleanup']){
  await db.exec(await draft(name));
 }
 const ids=[randomUUID(),randomUUID()].sort();
 for(const id of ids){
  await db.query(`insert into public.cc_records(id,owner_id,visibility,section,item_type,origin,payload,deleted_at)
   values ($1,$2,'private','Personal Life','note','PRIVATE_COOKIE_NOTE_CREATE',$3,clock_timestamp()-interval '91 days')`,
   [id,identities.a,JSON.stringify({fictional:true,title:'Fictional retention rollback'})]);
 }
 const records=async()=>(await db.query('select to_jsonb(r) as saved from public.cc_records r where id=any($1::uuid[]) order by id',
   [ids])).rows;
 const history=async()=>(await db.query('select record_id,operation from cc_private.record_versions where record_id=any($1::uuid[]) order by record_id',
   [ids])).rows;
 const before=await records();
 await db.exec(`create function cc_private.fictional_retention_failure() returns trigger language plpgsql as $$
  begin
   if old.id = '${ids[1]}' then
    if exists(select 1 from public.cc_records where id='${ids[0]}') then
     raise exception 'Earlier source did not reach deletion';
    end if;
    if not exists(select 1 from cc_private.record_versions where record_id='${ids[0]}' and operation='DELETE') then
     raise exception 'Earlier source did not reach history capture';
    end if;
    raise exception 'Fictional failure on second deletion';
   end if;
   return old;
  end$$;
  create trigger fictional_retention_failure after delete on public.cc_records
    for each row execute function cc_private.fictional_retention_failure();`);
 const pass=()=>runPrivateRecordRetentionPass({query:db.query.bind(db),ownerId:identities.a});
 await assert.rejects(pass(),/Fictional failure on second deletion/);
 assert.deepEqual(await records(),before);
 assert.deepEqual(await history(),[]);
 await db.exec('drop trigger fictional_retention_failure on public.cc_records');
 assert.deepEqual(await pass(),{examined:2,removed:2,nextCursor:null});
 assert.deepEqual(await records(),[]);
 assert.deepEqual(await history(),ids.map(record_id=>({record_id,operation:'DELETE'})));
 assert.deepEqual(await pass(),{examined:0,removed:0,nextCursor:null});
});

test('scheduled cleanup rotates across four record types and retries an uncertain committed batch',async t=>{
 const {startPrivateRecordRetentionWorker}=await import('../server/private-record-retention-worker.mjs');
 const {setImmediate:flush}=await import('node:timers/promises');
 const db=await createIsolatedDevelopmentDatabase();
 t.after(()=>db.close());
 for(const name of ['private_record_restore_window','private_record_versions',
  'private_widget_source_associations','private_record_retention_cleanup']){
  await db.exec(await draft(name));
 }
 const shapes={
  note:['Personal Life','PRIVATE_COOKIE_NOTE_CREATE'],
  event:['Calendar','PRIVATE_COOKIE_EVENT_CREATE'],
  task:['Work','PRIVATE_COOKIE_TASK_CREATE'],
  project:['Work','PRIVATE_COOKIE_PROJECT'],
 };
 async function add(type,age,extra={}){
  const id=randomUUID(),[section,origin]=shapes[type];
  const payload={fictional:true,title:'Fictional scheduled '+type,...(type==='project'?{schemaVersion:1}:{}),...extra};
  await db.query(`insert into public.cc_records(id,owner_id,visibility,section,item_type,origin,payload,deleted_at)
   values ($1,$2,'private',$3,$4,$5,$6,clock_timestamp()-$7::int*interval '1 day')`,
   [id,identities.a,section,type,origin,JSON.stringify(payload),age]);
  return {id,payload};
 }
 const types=Object.keys(shapes),expired=[];
 for(const type of types)expired.push(await add(type,91));
 const widget=await add('note',91),favorite=await add('event',91),recent=await add('task',1);
 const documentId=randomUUID(),contentKey='a'.repeat(64);
 await db.query('insert into public.cc_private_documents(owner_id,id,content_key,metadata,file_envelope) values($1,$2,$3,$4,$5)',
  [identities.a,documentId,contentKey,'fictional metadata','fictional original']);
 const linked=await add('project',91,{workOriginal:{documentId,contentKey}});
 await db.query(`insert into cc_private.widget_source_associations(owner_id,association_id,record_id,item_type)
  values ($1,$2,$3,'note')`,[identities.a,randomUUID(),widget.id]);
 await db.query(`insert into public.cc_records(owner_id,visibility,section,item_type,payload)
  values ($1,'private','Personal Life','preferences',$2)`,
  [identities.a,JSON.stringify({favoriteItems:{items:[{type:'event',id:favorite.id}]}})]);
 t.mock.timers.enable({apis:['setTimeout']});
 let loseEventAck=true,complete;
 const stop=startPrivateRecordRetentionWorker({
  ownerId:identities.a,recordTypes:types,intervalMs:100,
  async query(sql,params){
   const result=await db.query(sql,params);
   if(params[3]==='event'&&loseEventAck){
    loseEventAck=false;
    throw Error('Fictional lost commit acknowledgement');
   }
   return result;
  },
  onOutcome(outcome,type){complete({type,...outcome});},
 });
 try{
  const outcomes=[];
  for(let tick=0;tick<8;tick++){
   const next=new Promise(resolve=>{complete=resolve;});
   t.mock.timers.tick(100);
   outcomes.push(await next);
   await flush();
  }
  assert.deepEqual(outcomes.map(({type,ok,removed})=>[type,ok,removed]),[
   ['note',true,1],['event',false,undefined],['task',true,1],['project',true,1],
   ['note',true,0],['event',true,0],['task',true,0],['project',true,0],
  ]);
 }finally{
  await stop();
  t.mock.timers.reset();
 }
 const sources=[widget,favorite,recent,linked];
 const ids=[...expired,...sources].map(row=>row.id);
 assert.deepEqual((await db.query('select id from public.cc_records where id=any($1::uuid[]) order by id',[ids])).rows,
  sources.map(row=>row.id).sort().map(id=>({id})));
 assert.deepEqual((await db.query(`select record_id,snapshot->'payload' as payload
  from cc_private.record_versions where record_id=any($1::uuid[]) and operation='DELETE' order by record_id`,[ids])).rows,
  expired.map(({id,payload})=>({record_id:id,payload})).sort((a,b)=>a.record_id.localeCompare(b.record_id)));
 assert.deepEqual((await db.query('select file_envelope from public.cc_private_documents where id=$1',[documentId])).rows,
  [{file_envelope:'fictional original'}]);
 assert.deepEqual((await db.query('select record_id from cc_private.widget_source_associations where record_id=$1',[widget.id])).rows,
  [{record_id:widget.id}]);
});

test('retention retry preserves a completed batch when the next batch fails',async t=>{
 const {runPrivateRecordRetentionPass}=await import('../server/private-record-retention-worker.mjs');
 const db=await createIsolatedDevelopmentDatabase();
 t.after(()=>db.close());
 for(const name of ['private_record_restore_window','private_record_versions','private_record_retention_cleanup']){
  await db.exec(await draft(name));
 }
 const ids=Array.from({length:51},()=>randomUUID()).sort();
 const last=ids.at(-1);
 await db.query(`insert into public.cc_records(id,owner_id,visibility,section,item_type,origin,payload,deleted_at)
  select id,$2,'private','Personal Life','note','PRIVATE_COOKIE_NOTE_CREATE',
   jsonb_build_object('fictional',true,'title','Fictional batch checkpoint'),
   clock_timestamp()-interval '91 days'
  from unnest($1::uuid[]) as id`,[ids,identities.a]);
 await db.exec(`create function cc_private.reject_later_fixture() returns trigger language plpgsql as $$
  begin raise exception 'Fictional second batch failure'; end $$;
  create trigger reject_later_fixture before delete on public.cc_records for each row
  when (old.id='${last}') execute function cc_private.reject_later_fixture();`);
 const sourceIds=async()=>(await db.query('select id from public.cc_records where id=any($1::uuid[]) order by id',[ids])).rows.map(row=>row.id);
 const versionIds=async()=>(await db.query(`select record_id from cc_private.record_versions
  where record_id=any($1::uuid[]) and operation='DELETE' order by record_id`,[ids])).rows.map(row=>row.record_id);
 const pass=()=>runPrivateRecordRetentionPass({query:db.query.bind(db),ownerId:identities.a});
 await assert.rejects(pass(),/Fictional second batch failure/);
 assert.deepEqual(await sourceIds(),[last]);
 assert.deepEqual(await versionIds(),ids.slice(0,-1));
 await db.exec('drop trigger reject_later_fixture on public.cc_records');
 assert.deepEqual(await pass(),{examined:1,removed:1,nextCursor:null});
 assert.deepEqual(await sourceIds(),[]);
 assert.deepEqual(await versionIds(),ids);
 assert.deepEqual(await pass(),{examined:0,removed:0,nextCursor:null});
});

test('retention readiness refuses a disabled capture trigger or public-facing execution grant even for an empty batch',async t=>{
 const {runPrivateRecordRetentionPass}=await import('../server/private-record-retention-worker.mjs');
 const db=await createIsolatedDevelopmentDatabase();
 t.after(()=>db.close());
 for(const name of ['private_record_restore_window','private_record_versions','private_record_retention_cleanup']){
  await db.exec(await draft(name));
 }
 const ready=async()=>(await db.query('select cc_private.private_record_retention_ready() as ready')).rows[0].ready;
 const pass=()=>runPrivateRecordRetentionPass({query:db.query.bind(db),ownerId:identities.a,recordType:'project'});
 assert.equal(await ready(),true);
 for(const change of [
  'alter table public.cc_records disable trigger cc_capture_private_record_version',
  'grant execute on function cc_private.cleanup_expired_private_record_batch(uuid,integer,uuid,text) to authenticated',
 ]){
  await db.exec('begin');
  try{
   await db.exec(change);
   assert.equal(await ready(),false);
   await assert.rejects(pass(),/requires enabled history capture and restricted cleanup permissions/);
  }finally{
   await db.exec('rollback');
  }
 }
 assert.equal(await ready(),true);
 assert.deepEqual(await pass(),{examined:0,removed:0,nextCursor:null});
 const rollback=await draft('private_record_retention_cleanup_rollback');
 await db.exec(rollback);
 await db.exec(rollback);
 await assert.rejects(ready(),/does not exist/);
 await assert.rejects(pass(),/does not exist/);
 await db.exec(await draft('private_record_retention_cleanup'));
 assert.equal(await ready(),true);
 assert.deepEqual(await pass(),{examined:0,removed:0,nextCursor:null});
});
