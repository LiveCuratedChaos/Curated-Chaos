import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {actor,administrator,createIsolatedDevelopmentDatabase,identities as i} from './fixtures/isolated-development-database.mjs';

import {createPrivateScopedSearchReader} from '../server/private-scoped-search-reader.mjs';

const draft=name=>readFile(new URL('../supabase/drafts/'+name+'.sql',import.meta.url),'utf8');

test('scoped search and original resolution enforce current profile, Household grants and locks',async t=>{
 const db=await createIsolatedDevelopmentDatabase();
 t.after(()=>db.close());
 await db.exec(await draft('private_scoped_search'));
 await db.exec("update public.cc_records set payload=payload || jsonb_build_object('title','Fictional ' || (payload->>'label'))");
 const unlock=async()=>{
  await administrator(db);
  await db.query(`insert into cc_private.search_unlocks values
   ($1,$2,'Home',now()+interval '1 minute'),($1,$2,'School',now()+interval '1 minute')`,[i.sb,i.b]);
  await actor(db,i.b,i.sb);
 };
 const search=async household=>(await db.query('select * from public.cc_search_scoped_titles($1,$2)',[household,'fictional'])).rows;
 const open=async(household,id)=>(await db.query('select * from public.cc_open_scoped_search_source($1,$2)',[household,id])).rows;

 const reader=createPrivateScopedSearchReader({
  searchTitles:(_actor,{householdId})=>search(householdId),
  openSource:(_actor,{householdId,recordId})=>open(householdId,recordId)
 });
 const profile={ownerId:i.b,sessionId:i.sb,accessToken:'fictional test session'};
 const readResults=()=>reader.search('session context',profile,{householdId:i.home,query:'fictional'},Date.now()+60000);
 const readOriginal=token=>reader.open('session context',profile,token);
 await actor(db,i.b,i.sb);
 assert.deepEqual(await readResults(),[]);
 assert.deepEqual(await search(i.home),[]);
 await assert.rejects(db.query('select * from cc_private.search_unlocks'),/permission denied/);
 await unlock();
 assert.deepEqual((await search(null)).map(row=>row.title),['Fictional private-b']);
 assert.deepEqual(await search(i.other),[]);
 const choices=async()=>(await db.query('select * from public.cc_scoped_search_households()')).rows;
 assert.deepEqual(await choices(),[{household_id:i.home,name:'Fictional home'}]);
 const shared=await search(i.home);
 assert.deepEqual(shared.map(row=>row.title),['Fictional shared-by-b','Fictional shared-home','Fictional shared-school']);
 const original=shared[1],school=shared[2];
 const detailText='Fictional preserved text\n<literal>';
 assert.deepEqual(await open(i.home,original.record_id),[{...original,detail_text:detailText}]);
 assert.deepEqual(await open(null,original.record_id),[]);
 assert.deepEqual(Object.keys(original).sort(),['record_id','record_type','section','title']);

 const results=await readResults();
 const homeSelection=results.find(item=>item.title===original.title);
 const schoolSelection=results.find(item=>item.title===school.title);
 assert.deepEqual(Object.keys(homeSelection).sort(),['section','title','token','type']);
 assert.doesNotMatch(JSON.stringify(results),new RegExp(original.record_id));
 assert.deepEqual(await readOriginal(homeSelection.token),{type:original.record_type,section:original.section,title:original.title,detailText});
 await assert.rejects(reader.open('session context',{...profile,sessionId:i.sa},homeSelection.token),/Source unavailable/);

 await administrator(db);
 await db.query("update public.cc_household_memberships set write_sections='{}' where user_id=$1",[i.b]);
 await actor(db,i.b,i.sb);
 assert.deepEqual(await open(i.home,school.record_id),[]);
 await assert.rejects(readOriginal(schoolSelection.token),/Source unavailable/);
 assert.equal((await search(i.home)).length,2);

 await administrator(db);
 await db.exec("update cc_private.search_unlocks set expires_at=now()-interval '1 second' where section='Home'");
 await actor(db,i.b,i.sb);
 assert.deepEqual(await search(i.home),[]);
 assert.deepEqual(await open(i.home,original.record_id),[]);
 await assert.rejects(readOriginal(homeSelection.token),/Source unavailable/);
 await administrator(db);
 await db.exec("update cc_private.search_unlocks set expires_at=now()+interval '1 minute'");
 await actor(db,i.a,i.sa);
 assert.deepEqual(await open(i.home,original.record_id),[]);

 await actor(db,i.b,i.sb);
 const beforeLock=(await readResults()).find(item=>item.title===original.title);
 await administrator(db);
 await db.query('delete from cc_private.search_unlocks where session_id=$1',[i.sb]);
 await actor(db,i.b,i.sb);
 await assert.rejects(readOriginal(beforeLock.token),/Source unavailable/);
 assert.deepEqual(await readResults(),[]);
 await unlock();
 const beforeRemoval=(await readResults()).find(item=>item.title===original.title);
 await administrator(db);
 await db.query("update public.cc_household_memberships set status='removed' where user_id=$1",[i.b]);
 await actor(db,i.b,i.sb);
 assert.deepEqual(await choices(),[]);
 assert.deepEqual(await search(i.home),[]);
 assert.deepEqual(await open(i.home,original.record_id),[]);

 await assert.rejects(readOriginal(beforeRemoval.token),/Source unavailable/);
 assert.deepEqual(await readResults(),[]);
 reader.dispose();
 await administrator(db);
 await db.exec(await draft('private_scoped_search_rollback'));
 assert.equal((await db.query('select count(*)::int as count from public.cc_records')).rows[0].count,7);
});

test('a denied reopen retires the selection even while an earlier source read is pending',async t=>{
 const original={record_id:i.home,record_type:'note',section:'Home',title:'Fictional protected original'};
 let finish,reads=0;
 const reader=createPrivateScopedSearchReader({
  searchTitles:async()=>[original],
  openSource:async()=>{
   reads++;
   if(reads===1)return new Promise(resolve=>{finish=resolve;});
   return [];
  }
 });
 t.after(()=>reader.dispose());
 const profile={ownerId:i.b,sessionId:i.sb,accessToken:'fictional session'};
 const [choice]=await reader.search('view',profile,{householdId:i.home,query:'fictional'},Date.now()+60000);
 const pending=reader.open('view',profile,choice.token);
 await assert.rejects(reader.open('view',profile,choice.token),/Source unavailable/);
 finish([original]);
 await assert.rejects(pending,/Source unavailable/);
 await assert.rejects(reader.open('view',profile,choice.token),/Source unavailable/);
 assert.equal(reads,2);
});

test('scoped project search and exact-original selection recheck the Work lock',async t=>{
 const db=await createIsolatedDevelopmentDatabase();
 t.after(()=>db.close());
 await db.exec(await draft('private_scoped_search'));
 const project='aaaaaaaa-1111-4111-8111-111111111111';
 const title='Fictional lock-tested project';
 await db.query(`insert into public.cc_records(id,owner_id,visibility,section,item_type,origin,payload)
  values ($1,$2,'private','Work','project','PRIVATE_COOKIE_PROJECT',$3)`,[project,i.a,JSON.stringify({
   fictional:true,schemaVersion:1,title,status:'Active',description:'Fictional protected body'
  })]);
 const reader=createPrivateScopedSearchReader({
  searchTitles:async(_actor,{householdId,query})=>(await db.query(
   'select * from public.cc_search_scoped_titles($1,$2)',[householdId,query])).rows,
  openSource:async(_actor,{householdId,recordId})=>(await db.query(
   'select * from public.cc_open_scoped_search_source($1,$2)',[householdId,recordId])).rows,
 });
 t.after(()=>reader.dispose());
 const profile={ownerId:i.a,sessionId:i.sa,accessToken:'fictional session'};
 const search=(householdId=null)=>reader.search('view',profile,{householdId,query:title},Date.now()+60000);
 await actor(db,i.a,i.sa);
 assert.deepEqual(await search(),[]);
 await administrator(db);
 const priorVersion=(await db.query(
  'select cc_private.scoped_search_lock_version($1,$2) as version',[i.sa,i.a])).rows[0].version;
 const issue=(session,profile,version=priorVersion)=>db.query(
  'select cc_private.grant_scoped_search_unlock($1,$2,$3,$4)>now() as issued',[session,profile,'Work',version]);
 await assert.rejects(issue(i.sa,i.b),/Active profile session required/);
 assert.deepEqual((await issue(i.sa,i.a)).rows,[{issued:true}]);
 assert.deepEqual((await issue(i.sa,i.a)).rows,[{issued:true}]);
 await actor(db,i.a,i.sa);
 await assert.rejects(issue(i.sa,i.a),/permission denied/);
 assert.deepEqual(await search(i.home),[]);
 const [selection]=await search();
 assert.equal(selection.type,'project');
 assert.doesNotMatch(JSON.stringify(selection),/protected body|aaaaaaaa-1111/);
 assert.deepEqual(await reader.open('view',profile,selection.token),{type:'project',section:'Work',title,detailText:'Fictional protected body'});

 await actor(db,i.b,i.sb);
 await db.query('select public.cc_lock_scoped_search()');
 await actor(db,i.a,i.sa);
 assert.equal((await reader.open('view',profile,selection.token)).title,title);
 await db.query('select public.cc_lock_scoped_search()');
 await assert.rejects(reader.open('view',profile,selection.token),/Source unavailable/);
 assert.deepEqual(await search(),[]);
 await administrator(db);
 await assert.rejects(issue(i.sa,i.a),/locked after verification started/);
 const newVersion=(await db.query(
  'select cc_private.scoped_search_lock_version($1,$2) as version',[i.sa,i.a])).rows[0].version;
 assert.notEqual(newVersion,priorVersion);
 assert.deepEqual((await issue(i.sa,i.a,newVersion)).rows,[{issued:true}]);
 await actor(db,i.a,i.sa);
 assert.equal((await search()).length,1);
});

test('configured unlock adapter grants access after fresh proof and refuses proof superseded by relock',async t=>{
 const {createScopedSearchUnlockAdapter,unlockScopedSearch}=await import('../server/private-scoped-search-unlock.mjs');
 const db=await createIsolatedDevelopmentDatabase();
 t.after(()=>db.close());
 await db.exec(await draft('private_scoped_search'));
 await db.exec("update public.cc_records set payload=payload || jsonb_build_object('title','Fictional ' || (payload->>'label'))");
 const profile={ownerId:i.b,accessToken:'fixture.'+Buffer.from(JSON.stringify({sub:i.b,session_id:i.sb})).toString('base64url')+'.fixture'};
 const readAsProfile=async statement=>{
  await actor(db,i.b,i.sb);
  try{return await db.query(statement);}
  finally{await administrator(db);}
 };
 const search=async()=>(await readAsProfile(`select * from public.cc_search_scoped_titles('${i.home}','shared-home')`)).rows;
 const lock=()=>readAsProfile('select public.cc_lock_scoped_search()');
 const open=async id=>(await readAsProfile(`select * from public.cc_open_scoped_search_source('${i.home}','${id}')`)).rows;
 const sessions={
  inspect:async()=>({user:{id:i.b}}),
  upgradeWithAccess:async(_id,upgrade)=>(await upgrade(profile))?.proof,
  writeWithAccess:async(_id,authorize,write)=>{
   assert.equal(authorize(profile),true);
   return write(profile);
  }
 };
 const now=()=>100;
 let relockBeforeIssue=false;
 const adapter=createScopedSearchUnlockAdapter({
  query:(sql,args)=>db.query(sql,args),
  async verifyStepUp({code},intent){
   if(code!=='012345')return null;
   if(relockBeforeIssue)await lock();
   return {token:profile,proof:{...intent,method:'authenticator',verifiedAt:now(),expiresAt:now()+1000}};
  }
 });
 const unlock=code=>unlockScopedSearch({sessions,sessionId:'fictional verified cookie',
  verifyStepUp:adapter.verifyStepUp,readLockVersion:adapter.readLockVersion,issue:adapter.issueUnlock,
  section:'Home',code,current:()=>true,now});
 assert.deepEqual(await search(),[]);
 await assert.rejects(unlock('000000'),/Search unlock unavailable/);
 assert.deepEqual(await search(),[]);
 assert.deepEqual(await unlock('012345'),{unlocked:true});
 const [result]=await search();
 assert.equal(result.title,'Fictional shared-home');
 assert.equal((await open(result.record_id))[0].detail_text,'Fictional preserved text\n<literal>');
 relockBeforeIssue=true;
 await assert.rejects(unlock('012345'),/Search was locked/);
 assert.deepEqual(await open(result.record_id),[]);
 assert.deepEqual(await search(),[]);
 relockBeforeIssue=false;
 assert.deepEqual(await unlock('012345'),{unlocked:true});
 assert.equal((await search()).length,1);
});

test('Documents has its own authoritative unlock without granting an ordinary record section',async t=>{
 const db=await createIsolatedDevelopmentDatabase();
 t.after(()=>db.close());
 await db.exec(await draft('private_scoped_search'));
 const current=async()=>{
  await actor(db,i.b,i.sb);
  return (await db.query('select public.cc_unlocked_search_sections() as sections')).rows[0].sections;
 };
 assert.deepEqual(await current(),[]);
 await administrator(db);
 const version=(await db.query('select cc_private.scoped_search_lock_version($1,$2) as version',[i.sb,i.b])).rows[0].version;
 await db.query('select cc_private.grant_scoped_search_unlock($1,$2,$3,$4)',[i.sb,i.b,'Documents',version]);
 assert.deepEqual(await current(),['Documents']);
 await db.query('select public.cc_lock_scoped_search()');
 assert.deepEqual(await current(),[]);
});
