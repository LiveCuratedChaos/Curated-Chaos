import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {actor,administrator,createIsolatedDevelopmentDatabase,identities as i} from './fixtures/isolated-development-database.mjs';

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

 await actor(db,i.b,i.sb);
 assert.deepEqual(await search(i.home),[]);
 await assert.rejects(db.query('select * from cc_private.search_unlocks'),/permission denied/);
 await unlock();
 assert.deepEqual((await search(null)).map(row=>row.title),['Fictional private-b']);
 assert.deepEqual(await search(i.other),[]);
 const shared=await search(i.home);
 assert.deepEqual(shared.map(row=>row.title),['Fictional shared-by-b','Fictional shared-home','Fictional shared-school']);
 const original=shared[1],school=shared[2];
 assert.deepEqual(await open(i.home,original.record_id),[original]);
 assert.deepEqual(await open(null,original.record_id),[]);
 assert.deepEqual(Object.keys(original).sort(),['record_id','record_type','section','title']);

 await administrator(db);
 await db.query("update public.cc_household_memberships set write_sections='{}' where user_id=$1",[i.b]);
 await actor(db,i.b,i.sb);
 assert.deepEqual(await open(i.home,school.record_id),[]);
 assert.equal((await search(i.home)).length,2);

 await administrator(db);
 await db.exec("update cc_private.search_unlocks set expires_at=now()-interval '1 second' where section='Home'");
 await actor(db,i.b,i.sb);
 assert.deepEqual(await search(i.home),[]);
 assert.deepEqual(await open(i.home,original.record_id),[]);
 await administrator(db);
 await db.exec("update cc_private.search_unlocks set expires_at=now()+interval '1 minute'");
 await actor(db,i.a,i.sa);
 assert.deepEqual(await open(i.home,original.record_id),[]);

 await administrator(db);
 await db.query("update public.cc_household_memberships set status='removed' where user_id=$1",[i.b]);
 await actor(db,i.b,i.sb);
 assert.deepEqual(await search(i.home),[]);
 assert.deepEqual(await open(i.home,original.record_id),[]);

 await administrator(db);
 await db.exec(await draft('private_scoped_search_rollback'));
 assert.equal((await db.query('select count(*)::int as count from public.cc_records')).rows[0].count,7);
});
