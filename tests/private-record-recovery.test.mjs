import test from 'node:test';import assert from 'node:assert/strict';
import {createPrivateRecordRecovery,privateRecoveryState,previewPrivateRecoveryRetention,PRIVATE_RECOVERY_DAYS} from '../server/private-record-recovery.mjs';
const owner='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',id='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',other='cccccccc-cccc-4ccc-8ccc-cccccccccccc';
function setup(t,type='note'){
 const s={clock:Date.parse('2026-11-09T12:00:00Z'),writes:0,row:{id,owner_id:owner,household_id:null,visibility:'private',item_type:type,section:{note:'Personal Life',task:'Work',event:'Calendar'}[type],version:1,deleted_at:null,payload:{fictional:true,title:'Fictional recovery item',body:'Private body must never be read',subtasks:[{title:'Preserve',done:true}],extension:{preserve:true}}}},sparse=()=>privateRecoveryState(s.row,owner),api={getPrivateRecordState:async()=>[sparse()],listPrivateDeletedRecords:async()=>s.row.deleted_at?[sparse()]:[],setPrivateRecordDeletedAt:async(_token,record,_owner,deletedAt)=>{s.writes++;if(record.version!==s.row.version||(record.deleted_at===null?s.row.deleted_at!==null:Date.parse(record.deleted_at)!==Date.parse(s.row.deleted_at)))return[];s.row.deleted_at=deletedAt;s.row.version++;return[sparse()];}},actor={ownerId:owner,accessToken:'fictional-token'},service=createPrivateRecordRecovery({api,now:()=>s.clock});
 t.after(()=>service.dispose());const issue=()=>service.begin('ctx',owner,s.clock+1800000)(sparse()).recordToken;
 async function review(){return service.prepare('ctx',actor,issue());}
 async function save(view){const claim=service.claim('ctx',owner,view.reviewId);assert.equal(await service.authorize(claim,actor),true);return service.save(claim,actor);}
 return{s,api,actor,service,issue,review,save,sparse};
}
test('all supported private types remove/restore without reading or replacing payloads',async t=>{for(const type of ['task','note','event']){const x=setup(t,type),payload=structuredClone(x.s.row.payload),view=await x.review();assert.equal(x.s.writes,0);assert.equal(view.restoring,false);assert.doesNotMatch(JSON.stringify(view),/Private body|subtasks|extension|bbbbbbbb|fictional-token/);assert.deepEqual(await x.save(view),{saved:true,restored:false});assert.ok(x.s.row.deleted_at);assert.deepEqual(x.s.row.payload,payload);const list=await x.service.list('ctx',x.actor,x.s.clock+1800000);assert.equal(list.retentionDays,90);assert.equal(list.records.length,1);const restore=await x.service.prepare('ctx',x.actor,list.records[0].recordToken);assert.equal(restore.restoring,true);assert.equal(x.s.writes,1);assert.deepEqual(await x.save(restore),{saved:true,restored:true});assert.equal(x.s.row.deleted_at,null);assert.equal(x.s.row.version,3);assert.deepEqual(x.s.row.payload,payload);}});
test('widget recovery adds a short-lived original action without retiring the existing deletion token',async t=>{const x=setup(t),original=x.issue(),added=x.service.add('ctx',owner,x.s.clock+250000,x.sparse());assert.equal(x.service.hasAction('ctx',original),true);assert.equal(x.service.hasAction('ctx',added.recordToken),true);assert.equal(added.expiresAt,x.s.clock+250000);x.s.clock+=260000;assert.equal(x.service.hasAction('ctx',added.recordToken),false);assert.equal(x.service.hasAction('ctx',original),true);await assert.rejects(x.service.prepare('ctx',x.actor,added.recordToken));});
test('exact owner-private type/section/title/version boundaries fail closed',t=>{const x=setup(t);for(const patch of [{owner_id:other},{household_id:other},{visibility:'household'},{section:'Calendar'},{item_type:'email_fixture'},{version:0},{deleted_at:undefined},{deleted_at:'invalid'},{id:'invalid'},{payload:{fictional:false,title:'No'}},{payload:{fictional:true,title:' '}},{payload:{fictional:true,title:'x'.repeat(201)}}])assert.throws(()=>privateRecoveryState({...x.s.row,...patch},owner));});
test('recovery list excludes older/future removals and uses exact inclusive 90-day boundary',async t=>{const x=setup(t);assert.equal(PRIVATE_RECOVERY_DAYS,90);for(const delta of [-1,0,1,90*86400000,90*86400000+1]){x.s.row.deleted_at=new Date(x.s.clock-delta).toISOString();const result=await x.service.list('ctx',x.actor,x.s.clock+100000);assert.equal(result.records.length,delta>=0&&delta<=90*86400000?1:0);}x.s.row.deleted_at=new Date(x.s.clock-90*86400000-1).toISOString();assert.throws(()=>x.issue());assert.equal(x.s.writes,0);});
test('restoration eligibility is checked again after review and before mutation',async t=>{const x=setup(t);x.s.row.deleted_at=new Date(x.s.clock-90*86400000).toISOString();const view=await x.review(),claim=x.service.claim('ctx',owner,view.reviewId);x.s.clock++;await assert.rejects(x.service.authorize(claim,x.actor));await assert.rejects(x.service.save(claim,x.actor));assert.equal(x.s.writes,0);});
test('foreign accounts, replay, expiry, cancellation and replaced selections cannot claim',async t=>{for(const mode of ['foreign','replay','expiry','cancel','replace']){const x=setup(t),view=await x.review();if(mode==='replay')x.service.claim('ctx',owner,view.reviewId);if(mode==='expiry')x.s.clock+=300000;if(mode==='cancel')x.service.clear('ctx');if(mode==='replace')x.issue();assert.throws(()=>x.service.claim('ctx',mode==='foreign'?other:owner,view.reviewId));assert.equal(x.s.writes,0);}});
test('concurrent changes block stale review/preflight/save without replacing payload',async t=>{for(const stage of ['review','preflight','save']){const x=setup(t);if(stage==='review'){const token=x.issue();x.s.row.version++;await assert.rejects(x.service.prepare('ctx',x.actor,token));}else{const view=await x.review(),claim=x.service.claim('ctx',owner,view.reviewId);x.s.row.version++;if(stage==='preflight')assert.equal(await x.service.authorize(claim,x.actor),false);else await assert.rejects(x.service.save(claim,x.actor));}assert.equal(x.s.row.deleted_at,null);}});
test('late list/review responses cannot revive cleared or replaced contexts',async t=>{const x=setup(t);let release;x.api.listPrivateDeletedRecords=()=>new Promise(resolve=>release=resolve);const pending=x.service.list('ctx',x.actor,x.s.clock+100000);x.service.clear('ctx');release([]);await assert.rejects(pending);const token=x.issue();x.api.getPrivateRecordState=()=>new Promise(resolve=>release=resolve);const review=x.service.prepare('ctx',x.actor,token);x.service.clear('ctx');release([x.sparse()]);await assert.rejects(review);});
test('duplicate, active, foreign and oversized recovery lists fail closed',async t=>{for(const mode of ['duplicate','active','foreign','oversized']){const x=setup(t);x.s.row.deleted_at=new Date(x.s.clock).toISOString();const row=x.sparse();x.api.listPrivateDeletedRecords=async()=>mode==='duplicate'?[row,row]:mode==='active'?[{...row,deleted_at:null}]:mode==='foreign'?[{...row,owner_id:other}]:Array(2001).fill(row);await assert.rejects(x.service.list('ctx',x.actor,x.s.clock+100000));assert.equal(x.s.writes,0);}});
test('bounded recovery pagination exposes no storage identifiers or bodies',async t=>{const x=setup(t);x.s.row.deleted_at=new Date(x.s.clock).toISOString();x.api.listPrivateDeletedRecords=async()=>Array.from({length:51},(_,i)=>({...x.sparse(),id:(i+1).toString(16).padStart(8,'0')+'-bbbb-4bbb-8bbb-bbbbbbbbbbbb'}));const first=await x.service.list('ctx',x.actor,x.s.clock+100000);assert.equal(first.matchCount,51);assert.equal(first.records.length,50);const second=await x.service.list('ctx',x.actor,x.s.clock+100000,50);assert.equal(second.records.length,1);assert.doesNotMatch(JSON.stringify(second),/bbbbbbbb|body|accessToken/);for(const offset of [-1,1,2000,0.5,'0'])await assert.rejects(x.service.list('ctx',x.actor,x.s.clock+100000,offset));});
test('uncertain acknowledgement and changed reread never retry the same mutation',async t=>{for(const mode of ['lost','ack','reread']){const x=setup(t),view=await x.review(),claim=x.service.claim('ctx',owner,view.reviewId),original=x.api.setPrivateRecordDeletedAt;assert.equal(await x.service.authorize(claim,x.actor),true);x.api.setPrivateRecordDeletedAt=async(...args)=>{const result=await original(...args);if(mode==='lost')throw Error('Lost response');if(mode==='ack')return[];x.s.row.version++;return result;};await assert.rejects(x.service.save(claim,x.actor));await assert.rejects(x.service.save(claim,x.actor));assert.equal(x.s.writes,1);}});
test('equivalent PostgreSQL timestamp formatting does not invalidate restoration',async t=>{const x=setup(t);x.s.row.deleted_at='2026-11-09T12:00:00+00:00';const view=await x.review();x.s.row.deleted_at='2026-11-09T12:00:00.000Z';assert.deepEqual(await x.save(view),{saved:true,restored:true});});
test('claimed reviews require successful exact-state preflight before any mutation',async t=>{const x=setup(t),view=await x.review(),claim=x.service.claim('ctx',owner,view.reviewId);await assert.rejects(x.service.save(claim,x.actor));assert.equal(x.s.writes,0);assert.equal(await x.service.authorize(claim,x.actor),true);await x.service.save(claim,x.actor);assert.equal(x.s.writes,1);});
test('lists, opaque selections and approvals use the first ineligible millisecond',async t=>{
 const x=setup(t),boundary=x.s.clock+1;
 x.s.row.deleted_at=new Date(boundary-90*86400000).toISOString();
 const view=await x.service.list('ctx',x.actor,boundary+30000);
 assert.equal(view.expiresAt,boundary+1);
 const token=view.records[0].recordToken;
 x.s.clock=boundary;
 const review=await x.service.prepare('ctx',x.actor,token);
 assert.equal(review.expiresAt,boundary+1);
 assert.equal(x.service.current('ctx',review.reviewId),true);
 x.s.clock++;
 assert.equal(x.service.current('ctx',review.reviewId),false);
 assert.equal(x.service.hasAction('ctx',token),false);
 assert.throws(()=>x.service.claim('ctx',owner,review.reviewId));
 assert.equal((await x.service.list('ctx',x.actor,x.s.clock+30000)).matchCount,0);
 assert.equal(x.s.writes,0);
});
test('shorter widget selections expire during preflight or before the final write',async t=>{
 for(const stage of ['claim','preflight','save']){
  const x=setup(t),original=x.issue(),deadline=x.s.clock+20;
  const added=x.service.add('ctx',owner,deadline,x.sparse());
  const review=await x.service.prepare('ctx',x.actor,added.recordToken);
  assert.equal(review.expiresAt,deadline);
  if(stage==='claim'){
   x.s.clock=deadline;
   assert.equal(x.service.current('ctx',review.reviewId),false);
   assert.throws(()=>x.service.claim('ctx',owner,review.reviewId));
  }else{
   const claim=x.service.claim('ctx',owner,review.reviewId);
   if(stage==='preflight')x.api.getPrivateRecordState=async()=>{x.s.clock=deadline;return [x.sparse()];};
   assert.equal(await x.service.authorize(claim,x.actor),stage==='save');
   x.s.clock=deadline;
   await assert.rejects(x.service.save(claim,x.actor));
  }
  assert.equal(x.service.hasAction('ctx',original),true);
  assert.equal(x.s.writes,0);
 }
});

test('retention rehearsal uses the actual recovery deadline and excludes other scopes',t=>{
 const {s}=setup(t);
 const cutoff=s.clock-90*86400000;
 const at=ms=>new Date(ms).toISOString();
 const expired={...s.row,deleted_at:at(cutoff-1)};
 const rows=[
  expired,
  {...expired,item_type:'project',origin:'PRIVATE_COOKIE_PROJECT',payload:{...expired.payload,schemaVersion:1}},
  {...expired,deleted_at:at(cutoff)},
  {...expired,deleted_at:at(cutoff+1)},
  {...expired,deleted_at:at(s.clock+1)},
  {...expired,deleted_at:null},
  {...expired,item_type:'school_academic_recovery'},
  {...expired,owner_id:other},
  {...expired,visibility:'household',household_id:other},
 ].map((row,index)=>({...row,id:`0000000${index+1}-bbbb-4bbb-8bbb-bbbbbbbbbbbb`}));
 const before=structuredClone(rows);
 assert.deepEqual(previewPrivateRecoveryRetention({rows,ownerId:owner,asOf:s.clock}),{
  retentionDays:90,cutoff:at(cutoff),eligibleCount:2,
 });
 assert.deepEqual(rows,before);
 assert.throws(()=>previewPrivateRecoveryRetention({rows:[rows[0],rows[0]],ownerId:owner,asOf:s.clock}),/Duplicate/);
 assert.throws(()=>previewPrivateRecoveryRetention({rows:[{...rows[0],deleted_at:'invalid'}],ownerId:owner,asOf:s.clock}),/Invalid removal/);
});
