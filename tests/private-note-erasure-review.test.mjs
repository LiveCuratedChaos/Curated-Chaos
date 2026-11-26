import test from 'node:test';
import assert from 'node:assert/strict';
import {createPrivateNoteErasureReview} from '../server/private-note-erasure-review.mjs';

const actor = {ownerId:'fictional-owner',sessionId:'fictional-session'};
const recordId = 'fictional-note';
const state = {source_state:'history-only',retained_versions:2,revision_digest:'a'.repeat(64),blocked_by_references:false};

test('explicit same-session approval and fresh reauthentication forward only the exact reviewed revisions once',async()=>{
  const writes=[];
  const service=createPrivateNoteErasureReview({
    inventory:async()=>state,
    reauthenticate:async request=>request.proof==='fictional-confirmation',
    erase:async request=>{writes.push(request);return true;},
  });
  const review=await service.prepare(actor,recordId);
  assert.equal(review.revisionDigest,undefined);
  const approval={reviewId:review.reviewId,confirmed:true,proof:'fictional-confirmation'};
  assert.equal(await service.approve({...actor,sessionId:'another-session'},approval),false);
  assert.equal(await service.approve(actor,{...approval,confirmed:false}),false);
  assert.deepEqual(await Promise.all([service.approve(actor,approval),service.approve(actor,approval)]),[true,false]);
  assert.deepEqual(writes,[{...actor,recordId,sourceState:'history-only',retainedVersions:2,revisionDigest:'a'.repeat(64)}]);
});

test('linked notes, failed verification, expiry and clearing during reauthentication cannot write',async()=>{
  let current={...state,blocked_by_references:true},time=0,release,writes=0;
  const service=createPrivateNoteErasureReview({
    now:()=>time,inventory:async()=>current,
    reauthenticate:()=>new Promise(resolve=>{release=resolve;}),
    erase:async()=>{writes++;return true;},
  });
  assert.equal(await service.prepare(actor,recordId),null);
  current=state;
  for(const mode of ['failed','expiry','cleared']){
    const {reviewId}=await service.prepare(actor,recordId);
    const approval=service.approve(actor,{reviewId,confirmed:true});
    if(mode==='expiry')time+=300_000;
    if(mode==='cleared')service.clear(actor.sessionId);
    release(mode!=='failed');
    assert.equal(await approval,false);
  }
  assert.equal(writes,0);
});
