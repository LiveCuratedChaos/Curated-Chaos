import test from 'node:test';import assert from 'node:assert/strict';
import {createPrivateSavedSearches,privateSavedSearchState,savedSearchFilters,savedSearchName,SAVED_SEARCH_SOURCE,SAVED_SEARCH_ORIGIN} from '../server/private-saved-searches.mjs';
const owner='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',id='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',other='cccccccc-cccc-4ccc-8ccc-cccccccccccc';
const filters=()=>savedSearchFilters({query:'',type:'task',section:'Work',status:'open',priority:'High',dateFrom:'2026-11-10',dateTo:'2026-11-12',dateStatus:'dated'});
function setup(t,{historyApi={},...options}={}){const s={clock:Date.parse('2026-11-10T14:00:00Z'),row:null,writes:0},actor={ownerId:owner,accessToken:'fictional-a'},api={getPrivateSavedSearch:async(_t,_id,who)=>s.row&&s.row.owner_id===who?[structuredClone(s.row)]:[],listPrivateSavedSearches:async(_t,who,removed)=>s.row&&s.row.owner_id===who&&(s.row.deleted_at!==null)===removed?[structuredClone(s.row)]:[],addPrivateSavedSearch:async(_t,row)=>{if(s.row)throw Error('Duplicate');s.writes++;s.row={...structuredClone(row),version:1,deleted_at:null,created_at:new Date(s.clock).toISOString()};return[structuredClone(s.row)];},updatePrivateSavedSearch:async(_t,row,_o,payload)=>{if(s.row.version!==row.version)return[];s.writes++;s.row.payload=structuredClone(payload);s.row.version++;return[structuredClone(s.row)];},setPrivateSavedSearchDeletedAt:async(_t,row,_o,deletedAt)=>{if(s.row.version!==row.version)return[];s.writes++;s.row.deleted_at=deletedAt;s.row.version++;return[structuredClone(s.row)];}},service=createPrivateSavedSearches({api:Object.assign(api,historyApi),now:()=>s.clock,idFactory:()=>id,...options});t.after(()=>service.dispose());
 const offer=()=>service.offer('a',owner,filters(),s.clock+1000000);
 async function reviewCreate(){return service.prepare('a',actor,{action:'create',name:'Work priorities',saveSearchToken:offer().saveSearchToken});}
 async function save(view){const claim=service.claim('a',owner,view.reviewId);assert.equal(await service.authorize(claim,actor),true);return service.save(claim,actor);}
 async function create(){const v=await reviewCreate();await save(v);return s.row;}
 async function list(removed=false){return service.list('a',actor,s.clock+1000000,{removed});}
 async function reviewAction(action,name){const v=await list(action==='restore');return service.prepare('a',actor,{action,savedSearchToken:v.records[0].savedSearchToken,...(name?{name}:{})});}
 return{s,actor,api,service,offer,reviewCreate,save,create,list,reviewAction};}
test('canonical reusable filters exclude pagination, unsupported fields and invalid combinations',()=>{assert.equal(savedSearchName(' Work '),'Work');assert.deepEqual(filters(),{dateStatus:'dated',dateFrom:'2026-11-10',dateTo:'2026-11-12',priority:'High',query:'',type:'task',section:'Work',status:'open'});for(const value of [{...filters(),offset:0},{...filters(),history:true},{...filters(),dateStatus:'undated'},{...filters(),type:'note'},{...filters(),dateFrom:'2026-02-30'},{...filters(),query:'bad\nquery'},[],null])assert.throws(()=>savedSearchFilters(value));for(const name of ['', ' ', 'x'.repeat(81),'bad\nname',null])assert.throws(()=>savedSearchName(name));});
test('create review writes nothing; approved one-use save stores only reusable private filters',async t=>{const x=setup(t),view=await x.reviewCreate();assert.equal(x.s.writes,0);assert.equal(x.s.row,null);assert.deepEqual(view.filters,filters());assert.doesNotMatch(JSON.stringify(view),/bbbbbbbb|fictional-a|owner_id/);assert.deepEqual(await x.save(view),{saved:true,action:'create'});assert.equal(x.s.row.item_type,'saved_search');assert.deepEqual(x.s.row.payload.filters,filters());assert.equal(x.s.row.payload.source,SAVED_SEARCH_SOURCE);assert.equal(x.s.row.origin,SAVED_SEARCH_ORIGIN);assert.throws(()=>x.service.claim('a',owner,view.reviewId));assert.equal(x.s.writes,1);});
test('load returns explicit saved filters without executing or recording search history',async t=>{const x=setup(t);await x.create();const list=await x.list(),loaded=await x.service.load('a',x.actor,list.records[0].savedSearchToken);assert.deepEqual(loaded,{name:'Work priorities',filters:filters()});loaded.filters.query='changed';assert.equal(x.s.row.payload.filters.query,'');assert.equal(x.s.writes,1);assert.doesNotMatch(JSON.stringify(list),/bbbbbbbb|owner_id|created_at|source/);});
test('rename/remove/restore preserve filters, extensions and original save time',async t=>{const x=setup(t);await x.create();const date=x.s.row.created_at;x.s.row.payload.extension={preserve:true};const rename=await x.reviewAction('rename','Urgent work');assert.equal(x.s.writes,1);await x.save(rename);assert.equal(x.s.row.payload.title,'Urgent work');assert.deepEqual(x.s.row.payload.extension,{preserve:true});await x.save(await x.reviewAction('remove'));assert.ok(x.s.row.deleted_at);assert.equal((await x.list()).records.length,0);const removed=await x.list(true);await assert.rejects(x.service.load('a',x.actor,removed.records[0].savedSearchToken));await x.save(await x.reviewAction('restore'));assert.equal(x.s.row.deleted_at,null);assert.deepEqual(x.s.row.payload.filters,filters());assert.equal(x.s.row.created_at,date);assert.equal(x.s.row.version,4);});
test('rename selected from sparse list preserves unlisted extension metadata',async t=>{const x=setup(t);await x.create();x.s.row.payload.extension={nested:['keep']};const listApi=x.api.listPrivateSavedSearches;x.api.listPrivateSavedSearches=async(...a)=>(await listApi(...a)).map(r=>{delete r.payload.extension;return r;});await x.save(await x.reviewAction('rename','New name'));assert.deepEqual(x.s.row.payload.extension,{nested:['keep']});});
test('identity, namespace, private scope and canonical payload fail closed',async t=>{const x=setup(t);await x.create();for(const patch of [{id:'bad'},{owner_id:other},{household_id:other},{visibility:'household'},{section:'Calendar'},{item_type:'task'},{origin:'manual'},{version:0},{created_at:'bad'},{deleted_at:undefined},{payload:{...x.s.row.payload,schemaVersion:2}},{payload:{...x.s.row.payload,title:' Untrimmed'}},{payload:{...x.s.row.payload,filters:{...filters(),offset:0}}}])assert.throws(()=>privateSavedSearchState({...x.s.row,...patch},owner));});
test('foreign owners and contexts cannot select, review, claim or load',async t=>{const x=setup(t),view=await x.reviewCreate();assert.throws(()=>x.service.claim('a',other,view.reviewId));assert.throws(()=>x.service.claim('b',owner,view.reviewId));await assert.rejects(x.service.prepare('a',{...x.actor,ownerId:other},{action:'create',name:'No',saveSearchToken:x.offer().saveSearchToken}));await x.create();const list=await x.list(),key=list.records[0].savedSearchToken;await assert.rejects(x.service.load('a',{...x.actor,ownerId:other},key));await assert.rejects(x.service.prepare('b',x.actor,{action:'remove',savedSearchToken:key}));assert.equal(x.s.writes,1);});
test('expiry, cleared contexts, disposal and replaced offers block old reviews',async t=>{for(const mode of ['expiry','clear','dispose','replace']){const x=setup(t),view=await x.reviewCreate();if(mode==='expiry')x.s.clock+=300000;if(mode==='clear')x.service.clear('a');if(mode==='dispose')x.service.dispose();if(mode==='replace')x.offer();assert.throws(()=>x.service.claim('a',owner,view.reviewId));assert.equal(x.s.writes,0);}});
test('existing UUID collision refuses insert without overwriting',async t=>{const x=setup(t);await x.create();const view=await x.reviewCreate(),claim=x.service.claim('a',owner,view.reviewId);assert.equal(await x.service.authorize(claim,x.actor),false);await assert.rejects(x.service.save(claim,x.actor));assert.equal(x.s.writes,1);});
test('claimed review cannot save without successful preflight or replay after write',async t=>{const x=setup(t),view=await x.reviewCreate(),claim=x.service.claim('a',owner,view.reviewId);await assert.rejects(x.service.save(claim,x.actor));assert.equal(x.s.writes,0);assert.equal(await x.service.authorize(claim,x.actor),true);await x.service.save(claim,x.actor);await assert.rejects(x.service.save(claim,x.actor));assert.equal(x.s.writes,1);});
test('stale versions and changed filters block selected load, review and preflight',async t=>{for(const stage of ['load','review','preflight']){const x=setup(t);await x.create();const list=await x.list(),key=list.records[0].savedSearchToken;if(stage==='preflight'){const v=await x.service.prepare('a',x.actor,{action:'remove',savedSearchToken:key}),c=x.service.claim('a',owner,v.reviewId);x.s.row.version++;assert.equal(await x.service.authorize(c,x.actor),false);}else{x.s.row.payload.filters.query='concurrent';if(stage==='load')await assert.rejects(x.service.load('a',x.actor,key));else await assert.rejects(x.service.prepare('a',x.actor,{action:'remove',savedSearchToken:key}));}assert.equal(x.s.writes,1);}});
test('late list/review/preflight results cannot revive a retired context',async t=>{for(const stage of ['list','review','preflight']){const x=setup(t);await x.create();let release,pending;if(stage==='list'){x.api.listPrivateSavedSearches=()=>new Promise(r=>release=r);pending=x.list();}else{const list=await x.list(),key=list.records[0].savedSearchToken;if(stage==='review'){x.api.getPrivateSavedSearch=()=>new Promise(r=>release=r);pending=x.service.prepare('a',x.actor,{action:'remove',savedSearchToken:key});}else{const view=await x.service.prepare('a',x.actor,{action:'remove',savedSearchToken:key}),claim=x.service.claim('a',owner,view.reviewId);x.api.getPrivateSavedSearch=()=>new Promise(r=>release=r);pending=x.service.authorize(claim,x.actor);}}x.service.clear('a');release([structuredClone(x.s.row)]);if(stage==='preflight')assert.equal(await pending,false);else await assert.rejects(pending);assert.equal(x.s.writes,1);}});
test('uncertain insert/update acknowledgement never retries a mutation',async t=>{for(const mode of ['lost','ack','reread']){const x=setup(t),view=await x.reviewCreate(),claim=x.service.claim('a',owner,view.reviewId);assert.equal(await x.service.authorize(claim,x.actor),true);const original=x.api.addPrivateSavedSearch;x.api.addPrivateSavedSearch=async(...args)=>{const r=await original(...args);if(mode==='lost')throw Error('Lost response');if(mode==='ack')return[];x.s.row.version++;return r;};await assert.rejects(x.service.save(claim,x.actor));await assert.rejects(x.service.save(claim,x.actor));assert.equal(x.s.writes,1);}});
test('removed list enforces inclusive 90 days and rechecks eligibility before mutation',async t=>{const x=setup(t);await x.create();for(const delta of [-1,0,90*86400000,90*86400000+1]){x.s.row.deleted_at=new Date(x.s.clock-delta).toISOString();assert.equal((await x.list(true)).records.length,delta>=0&&delta<=90*86400000?1:0);}x.s.row.deleted_at=new Date(x.s.clock-90*86400000).toISOString();const view=await x.reviewAction('restore'),claim=x.service.claim('a',owner,view.reviewId);x.s.clock++;await assert.rejects(x.service.authorize(claim,x.actor));assert.equal(x.s.writes,1);});
test('same-name review is nonwriting; extra or missing review fields rejected',async t=>{const x=setup(t);await x.create();assert.deepEqual(await x.reviewAction('rename','Work priorities'),{noChanges:true});const list=await x.list(),key=list.records[0].savedSearchToken;for(const values of [{action:'rename',savedSearchToken:key},{action:'remove',savedSearchToken:key,name:'extra'},{action:'restore',savedSearchToken:key}])await assert.rejects(x.service.prepare('a',x.actor,values));assert.equal(x.s.writes,1);});
test('lists are bounded, paginated and reject wrong namespace/duplicates without partial results',async t=>{const x=setup(t);await x.create();const row=structuredClone(x.s.row);x.api.listPrivateSavedSearches=async()=>Array.from({length:51},(_,i)=>({...row,id:(i+1).toString(16).padStart(8,'0')+'-bbbb-4bbb-8bbb-bbbbbbbbbbbb'}));assert.equal((await x.list()).records.length,50);assert.equal((await x.service.list('a',x.actor,x.s.clock+10000,{offset:50})).records.length,1);for(const result of [[row,row],[{...row,item_type:'task'}],[{...row,deleted_at:new Date(x.s.clock).toISOString()}],Array(2001).fill(row)]){x.api.listPrivateSavedSearches=async()=>result;await assert.rejects(x.list());}for(const offset of [-1,1,2000,'0'])await assert.rejects(x.service.list('a',x.actor,x.s.clock+10000,{offset}));});
test('equivalent PostgreSQL timestamps allow restoration without replacing filters',async t=>{const x=setup(t);await x.create();x.s.row.deleted_at='2026-11-10T14:00:00+00:00';const view=await x.reviewAction('restore');x.s.row.deleted_at='2026-11-10T14:00:00.000Z';await x.save(view);assert.equal(x.s.row.deleted_at,null);});
test('review readiness remains false before selection, after claim and after disposal',async t=>{const x=setup(t);x.offer();assert.equal(x.service.current('a',undefined),false);const view=await x.reviewCreate();assert.equal(x.service.current('a',view.reviewId),true);x.service.claim('a',owner,view.reviewId);assert.equal(x.service.current('a',view.reviewId),false);x.service.dispose();assert.equal(x.service.current('a',view.reviewId),false);});
test('changed compare-and-swap target after preflight cannot overwrite or retry',async t=>{const x=setup(t);await x.create();const view=await x.reviewAction('rename','New name'),claim=x.service.claim('a',owner,view.reviewId);assert.equal(await x.service.authorize(claim,x.actor),true);x.s.row.version++;x.s.row.payload.title='Concurrent user edit';await assert.rejects(x.service.save(claim,x.actor));await assert.rejects(x.service.save(claim,x.actor));assert.equal(x.s.writes,1);assert.equal(x.s.row.payload.title,'Concurrent user edit');});
test('an off-page removed shortcut bounds the count, tokens, review and final approval',async t=>{
 const x=setup(t);
 await x.create();
 const remaining=new Date(x.s.clock).toISOString(),boundary=x.s.clock+1;
 x.s.row.deleted_at=remaining;
 x.api.listPrivateSavedSearches=async()=>Array.from({length:51},(_,n)=>({
  ...structuredClone(x.s.row),
  id:n===0?id:n.toString(16).padStart(8,'0')+'-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
  deleted_at:n===50?new Date(boundary-90*86400000).toISOString():remaining,
  payload:{...x.s.row.payload,title:n===0?x.s.row.payload.title:'Z shortcut '+String(n).padStart(2,'0')}
 }));
 const list=await x.list(true),token=list.records[0].savedSearchToken;
 assert.equal(list.matchCount,51);
 assert.equal(list.records.length,50);
 assert.equal(list.expiresAt,boundary+1);
 x.s.clock=boundary;
 const review=await x.service.prepare('a',x.actor,{action:'restore',savedSearchToken:token});
 assert.equal(review.expiresAt,boundary+1);
 const claim=x.service.claim('a',owner,review.reviewId);
 assert.equal(await x.service.authorize(claim,x.actor),true);
 x.s.clock++;
 assert.equal(x.service.currentView('a',list.viewId),false);
 assert.equal(x.service.hasAction('a',token),false);
 await assert.rejects(x.service.save(claim,x.actor));
 assert.equal(x.s.writes,1);
 assert.equal((await x.list(true)).matchCount,50);
});

test('optional School and document shortcuts follow their read scope in active and removed lists',async t=>{
 const x=setup(t);await x.create();
 for(const historical of [
  {...filters(),type:'school-course',section:'School',status:'all',priority:'all',dateFrom:'',dateTo:'',dateStatus:'all'},
  {type:'document-text',query:'Private fictional phrase'}
 ]){
  x.s.row.payload.filters=historical;
  for(const removed of [false,true]){
   x.s.row.deleted_at=removed?new Date(x.s.clock).toISOString():null;
   const hidden=await x.list(removed);
   assert.equal(hidden.matchCount,0);assert.deepEqual(hidden.records,[]);
   const scoped=createPrivateSavedSearches({api:x.api,now:()=>x.s.clock,allowSchool:historical.type==='school-course',allowDocuments:historical.type==='document-text'});
   try{
    const visible=await scoped.list('owner',x.actor,x.s.clock+100000,{removed});
    assert.equal(visible.matchCount,1);assert.deepEqual(visible.records[0].filters,historical);
   }finally{scoped.dispose();}
  }
 }
});

test('locked saved searches disappear before counting and stale review and run choices are refused',async t=>{
 let sections=['Personal Life','Work'];
 const x=setup(t,{unlockedSections:async()=>sections});
 await x.create();
 const {records}=await x.list();
 assert.equal(records.length,1);
 const key=records[0].savedSearchToken;
 const review=await x.service.prepare('a',x.actor,{action:'rename',name:'New name',savedSearchToken:key});
 const claim=x.service.claim('a',owner,review.reviewId);
 sections=['Personal Life'];
 await assert.rejects(x.service.load('a',x.actor,key),/Saved search unavailable/);
 await assert.rejects(x.service.authorize(claim,x.actor),/Saved search unavailable/);
 const hidden=await x.list();
 assert.equal(hidden.matchCount,0);
 assert.deepEqual(hidden.records,[]);
 assert.equal(x.s.writes,1);
 sections=['Personal Life','Work'];
 assert.equal((await x.list()).matchCount,1);
});

test('shortcut history rechecks an earlier filter scope before returning its private name',async t=>{
 let sections=['Personal Life','Home','Work'],entry;
 const x=setup(t,{allowHistory:true,unlockedSections:async()=>sections,historyApi:{
  isPrivateSavedSearchVersionsReady:async()=>true,
  listPrivateRecordVersions:async()=>{
   const {owner_id,record_id,snapshot,...metadata}=entry;
   return {offset:0,limit:50,matchCount:1,versions:[metadata]};
  },
  getPrivateRecordVersion:async()=>[entry]
 }});
 await x.create();
 x.s.row.updated_at=x.s.row.created_at;
 const snapshot=structuredClone(x.s.row);
 snapshot.payload={...snapshot.payload,title:'Earlier Home name',
  filters:savedSearchFilters({query:'Fictional',type:'task',section:'Home'})};
 entry={id:other,record_id:id,owner_id:owner,item_type:'saved_search',operation:'UPDATE',
  source_version:1,captured_at:snapshot.created_at,snapshot};
 x.s.row.version=2;
 const {records}=await x.list();
 const history=()=>x.service.listVersions('a',x.actor,records[0].savedSearchToken,0);
 const first=await history();
 assert.equal((await x.service.readVersion('a',x.actor,first.versions[0].historyReadToken)).record.name,'Earlier Home name');
 const second=await history();
 sections=['Personal Life','Work'];
 await assert.rejects(x.service.readVersion('a',x.actor,second.versions[0].historyReadToken),/Saved search unavailable/);
 assert.equal((await x.service.load('a',x.actor,records[0].savedSearchToken)).name,'Work priorities');
});
