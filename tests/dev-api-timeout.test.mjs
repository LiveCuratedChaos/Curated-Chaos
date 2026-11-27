import test from 'node:test';import assert from 'node:assert/strict';import {createDevApi} from '../src/dev-api.mjs';
const config={supabaseUrl:'https://devproject123.supabase.co',projectRef:'devproject123',publishableKey:'sb_publishable_fixture'};
test('development request deadline aborts a stalled fetch with an uncertain-save warning',async()=>{
 const api=createDevApi(config,async(_url,options)=>new Promise((_yes,no)=>options.signal.addEventListener('abort',()=>no(Error('fixture aborted')))),{timeoutMs:5});await assert.rejects(api.listBriefRecords('fixture'),/timed out.*save may have reached/);
});
test('development deadline also covers a stalled response body',async()=>{
 const api=createDevApi(config,async(_url,options)=>({ok:true,text:()=>new Promise((_yes,no)=>options.signal.addEventListener('abort',()=>no(Error('fixture body aborted'))))}),{timeoutMs:5});await assert.rejects(api.listBriefRecords('fixture'),/timed out/);
});
test('successful calls clear their deadline without aborting a completed request',async()=>{
 let signal;const api=createDevApi(config,async(_url,options)=>{signal=options.signal;return{ok:true,text:async()=>'[]'};},{timeoutMs:5});assert.deepEqual(await api.listBriefRecords('fixture'),[]);await new Promise(yes=>setTimeout(yes,10));assert.equal(signal.aborted,false);assert.throws(()=>createDevApi(config,fetch,{timeoutMs:0}));
});

test('selected task API projects only display payload fields and scopes the exact private owner record',async()=>{let url;const api=createDevApi(config,async value=>{url=new URL(value);return{ok:true,text:async()=>JSON.stringify([{id:'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',task_title:'Fictional',task_description:'Details',task_subtasks:[]}])};});const rows=await api.getPrivateTaskDetails('fixture','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa');assert.equal(rows[0].payload.description,'Details');assert.equal(url.searchParams.get('visibility'),'eq.private');assert.equal(url.searchParams.get('household_id'),'is.null');assert.equal(url.searchParams.get('deleted_at'),'is.null');assert.equal(url.searchParams.get('item_type'),'eq.task');assert.equal(url.searchParams.get('limit'),'2');assert.match(url.searchParams.get('select'),/task_description:payload->description/);assert.doesNotMatch(url.searchParams.get('select'),/\*|payload->body/);assert.equal(url.searchParams.get('id'),'eq.bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb');assert.equal(url.searchParams.get('owner_id'),'eq.aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa');});

test('scoped search and original lookup use the verified session token on both RPCs',async()=>{
 const calls=[];
 const api=createDevApi(config,async(url,options)=>{
  calls.push({path:new URL(url).pathname,method:options.method,authorization:options.headers.Authorization,body:JSON.parse(options.body)});
  return {ok:true,text:async()=>'[]'};
 });
 const actor={accessToken:'fixture-session'};
 const householdId='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
 const recordId='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
 await api.searchScopedTitles(actor,{householdId,query:'Fictional title'});
 await api.openScopedSearchSource(actor,{householdId,recordId});
 assert.deepEqual(calls,[
  {path:'/rest/v1/rpc/cc_search_scoped_titles',method:'POST',authorization:'Bearer fixture-session',body:{p_household:householdId,p_query:'Fictional title'}},
  {path:'/rest/v1/rpc/cc_open_scoped_search_source',method:'POST',authorization:'Bearer fixture-session',body:{p_household:householdId,p_record:recordId}},
 ]);
 assert.throws(()=>api.searchScopedTitles({},{householdId,query:'Fictional title'}),/Verified search session/);
 assert.throws(()=>api.openScopedSearchSource({},{householdId,recordId}),/Verified search session/);
 assert.equal(calls.length,2);
});
