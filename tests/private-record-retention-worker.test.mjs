import test from 'node:test';
import assert from 'node:assert/strict';
import {setImmediate as flush} from 'node:timers/promises';
import {runPrivateRecordRetentionPass,startPrivateRecordRetentionWorker} from '../server/private-record-retention-worker.mjs';

test('a retention pass caps work, advances across blocked rows and resumes from the confirmed cursor',async()=>{
  const ownerId='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
  const cursors=['00000001-aaaa-4aaa-8aaa-aaaaaaaaaaaa','00000002-aaaa-4aaa-8aaa-aaaaaaaaaaaa'];
  const requests=[];
  const query=async (_sql,params)=>{
    requests.push(params);
    const cursor=cursors[requests.length-1];
    return {rows:[cursor?{examined:50,removed:0,last_examined:cursor}:
      {examined:0,removed:0,last_examined:null}]};
  };
  const first=await runPrivateRecordRetentionPass({query,ownerId,maxBatches:2});
  assert.deepEqual(first,{examined:100,removed:0,nextCursor:cursors[1]});
  assert.deepEqual(await runPrivateRecordRetentionPass({query,ownerId,afterRecord:first.nextCursor}),
    {examined:0,removed:0,nextCursor:null});
  assert.deepEqual(requests,[[ownerId,50,null,'note'],[ownerId,50,cursors[0],'note'],[ownerId,50,cursors[1],'note']]);
  await assert.rejects(runPrivateRecordRetentionPass({query,ownerId,maxBatches:5}),/bounded/);
  await assert.rejects(runPrivateRecordRetentionPass({ownerId,afterRecord:cursors[0],
    query:async()=>({rows:[{examined:50,removed:0,last_examined:cursors[0]}]})}),/could not be verified/);
  assert.equal(requests.length,3);
});

test('scheduler never overlaps passes, retries failures and drains on shutdown',async t=>{
  t.mock.timers.enable({apis:['setTimeout']});
  const ownerId='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
  const outcomes=[];
  let count=0,finish;
  const stop=startPrivateRecordRetentionWorker({
    ownerId,intervalMs:100,
    query:()=>{
      count++;
      return new Promise((resolve,reject)=>{finish={resolve,reject};});
    },
    onOutcome:result=>outcomes.push(result),
  });
  t.after(stop);
  assert.equal(count,0);
  t.mock.timers.tick(100);
  assert.equal(count,1);
  t.mock.timers.tick(1000);
  assert.equal(count,1);
  finish.reject(Error('Fictional database interruption'));
  await flush();
  assert.deepEqual(outcomes,[{ok:false}]);
  t.mock.timers.tick(100);
  assert.equal(count,2);
  let drained=false;
  const shutdown=stop().then(()=>{drained=true;});
  await flush();
  assert.equal(drained,false);
  finish.resolve({rows:[{examined:2,removed:1,last_examined:ownerId}]});
  await shutdown;
  assert.deepEqual(outcomes,[{ok:false},{ok:true,examined:2,removed:1,more:false}]);
  t.mock.timers.tick(1000);
  assert.equal(count,2);
});

test('a multi-type schedule isolates cursors and advances past a failed type',async t=>{
  t.mock.timers.enable({apis:['setTimeout']});
  const ownerId='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
  const noteCursor=n=>`0000000${n}-aaaa-4aaa-8aaa-aaaaaaaaaaaa`;
  const types=['note','event','task','project'];
  const requests=[],outcomes=[];
  let noteQueries=0;
  const stop=startPrivateRecordRetentionWorker({
    ownerId,recordTypes:types,intervalMs:100,
    async query(_sql,[owner,limit,cursor,type]){
      assert.equal(owner,ownerId);
      assert.equal(limit,50);
      requests.push([type,cursor]);
      if(type==='event')throw Error('Fictional event interruption');
      if(type==='note'&&++noteQueries<=4){
        return {rows:[{examined:50,removed:0,last_examined:noteCursor(noteQueries)}]};
      }
      return {rows:[{examined:0,removed:0,last_examined:null}]};
    },
    onOutcome(outcome,type){outcomes.push([type,outcome.ok]);},
  });
  t.after(stop);
  types.reverse();
  for(let tick=0;tick<5;tick++){
    t.mock.timers.tick(100);
    await flush();
  }
  await stop();
  assert.deepEqual(requests,[
    ['note',null],['note',noteCursor(1)],['note',noteCursor(2)],['note',noteCursor(3)],
    ['event',null],['task',null],['project',null],['note',noteCursor(4)],
  ]);
  assert.deepEqual(outcomes,[['note',true],['event',false],['task',true],['project',true],['note',true]]);
  assert.throws(()=>startPrivateRecordRetentionWorker({
    query:async()=>{},ownerId,intervalMs:100,recordTypes:['note','note'],
  }),/configured/);
});
