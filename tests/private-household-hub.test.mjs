import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createIsolatedDevelopmentDatabase,identities as i,actor,administrator,visibleLabels} from './fixtures/isolated-development-database.mjs';

const draft=name=>readFile(new URL('../supabase/drafts/'+name+'.sql',import.meta.url),'utf8');
async function setup(t){
 const db=await createIsolatedDevelopmentDatabase();
 t.after(()=>db.close());
 await db.exec(await draft('private_household_hub'));
 return db;
}

test('the active household picker and selected totals expose only current grants and ownership counts',async t=>{
 const db=await setup(t);
 const choices=async()=>(await db.query('select * from public.cc_household_hub_choices()')).rows;
 const totals=async home=>(await db.query('select * from public.cc_household_hub_totals($1)',[home])).rows;
 await actor(db,i.b,i.sb);
 assert.deepEqual(await choices(),[{household_id:i.home,name:'Fictional home',is_owner:false}]);
 assert.deepEqual(await totals(i.home),[
  {section:'Home',item_type:'note',total:2,owned:1},{section:'School',item_type:'note',total:1,owned:0}
 ]);
 assert.deepEqual(await totals(i.other),[]);
 await administrator(db);
 await db.query("update public.cc_records set deleted_at=now() where payload->>'label'='shared-home'");
 await db.query("update public.cc_household_memberships set write_sections='{}' where user_id=$1",[i.b]);
 await actor(db,i.b,i.sb);
 assert.deepEqual(await totals(i.home),[{section:'Home',item_type:'note',total:1,owned:1}]);
 await administrator(db);
 await db.query("update public.cc_household_memberships set status='removed' where user_id=$1",[i.b]);
 await actor(db,i.b,i.sb);
 assert.deepEqual(await choices(),[]);
 assert.deepEqual(await totals(i.home),[]);
 assert.deepEqual(await visibleLabels(db),['private-b']);
 await actor(db,i.a,i.sa);
 assert.deepEqual(await choices(),[{household_id:i.home,name:'Fictional home',is_owner:true}]);
});

test('anonymous access is denied, revoked sessions get no totals, and rollback preserves records',async t=>{
 const db=await setup(t);
 const before=await visibleLabels(db);
 await db.exec('set role anon');
 await assert.rejects(db.query('select * from public.cc_household_hub_choices()'),/permission denied/);
 await assert.rejects(db.query('select * from public.cc_household_hub_totals($1)',[i.home]),/permission denied/);
 await administrator(db);
 await db.query('delete from auth.sessions where id=$1',[i.sb]);
 await actor(db,i.b,i.sb);
 assert.deepEqual((await db.query('select * from public.cc_household_hub_choices()')).rows,[]);
 assert.deepEqual((await db.query('select * from public.cc_household_hub_totals($1)',[i.home])).rows,[]);
 await administrator(db);
 await db.exec(await draft('private_household_hub_rollback'));
 assert.deepEqual(await visibleLabels(db),before);
 await assert.rejects(db.query('select * from public.cc_household_hub_choices()'),/does not exist/);
});

test('Household Brief counts only permitted records for the requested date and active membership',async t=>{
 const db=await setup(t);
 await db.exec(await draft('private_scoped_search'));
 await db.exec(await draft('private_household_brief'));
 const day='2026-11-19';
 for(const [section,kind,date,done,visibility,household] of [
  ['Home','task',day,false,'household',i.home],
  ['Home','task',day,true,'household',i.home],
  ['Home','task','2026-11-20',false,'household',i.home],
  ['School','event',day,false,'household',i.home],
  ['Finances','task',day,false,'household',i.home],
  ['Home','task',day,false,'private',null],
 ]){
  await db.query(`insert into public.cc_records(owner_id,household_id,visibility,section,item_type,payload)
   values ($1,$2,$3,$4,$5,$6)`,[i.a,household,visibility,section,kind,JSON.stringify({fictional:true,day:date,done})]);
 }
 const counts=async(household,date=day,sections=['Home','School','Finances'])=>(await db.query(
  'select * from public.cc_household_brief_day($1,$2,$3)',[household,date,sections])).rows;
 await actor(db,i.b,i.sb);
 assert.deepEqual(await counts(i.home),[{due_tasks:0,completed_tasks:0,events:0}]);
 await administrator(db);
 await db.query(`insert into cc_private.search_unlocks(session_id,profile_id,section,expires_at)
  values ($1,$2,'Home',now()+interval '1 minute'),
         ($1,$2,'School',now()-interval '1 minute'),
         ($3,$4,'School',now()+interval '1 minute')`,[i.sb,i.b,i.sa,i.a]);
 await actor(db,i.b,i.sb);
 assert.deepEqual(await counts(i.home),[{due_tasks:1,completed_tasks:1,events:0}]);
 await administrator(db);
 await db.query("update cc_private.search_unlocks set expires_at=now()+interval '1 minute' where session_id=$1 and section='School'",[i.sb]);
 await actor(db,i.b,i.sb);
 assert.deepEqual(await counts(i.home),[{due_tasks:1,completed_tasks:1,events:1}]);
 assert.deepEqual(await counts(i.other),[]);
 assert.deepEqual(await counts(i.home,day,['Home']),[{due_tasks:1,completed_tasks:1,events:0}]);
 assert.deepEqual(await counts(i.home,day,[]),[{due_tasks:0,completed_tasks:0,events:0}]);
 assert.deepEqual(await counts(i.home,day,null),[]);
 assert.deepEqual(await counts(i.home,'2026-11-21'),[{due_tasks:0,completed_tasks:0,events:0}]);
 await administrator(db);
 await db.query("update public.cc_household_memberships set write_sections='{}' where user_id=$1",[i.b]);
 await actor(db,i.b,i.sb);
 assert.deepEqual(await counts(i.home),[{due_tasks:1,completed_tasks:1,events:0}]);
 await db.query('select public.cc_lock_scoped_search()');
 assert.deepEqual(await counts(i.home),[{due_tasks:0,completed_tasks:0,events:0}]);
 await administrator(db);
 await db.query("update public.cc_household_memberships set status='removed' where user_id=$1",[i.b]);
 await actor(db,i.b,i.sb);
 assert.deepEqual(await counts(i.home),[]);
 await administrator(db);
 const before=(await db.query('select count(*) as total from public.cc_records')).rows;
 await db.exec(await draft('private_household_brief_rollback'));
 assert.deepEqual((await db.query('select count(*) as total from public.cc_records')).rows,before);
});
