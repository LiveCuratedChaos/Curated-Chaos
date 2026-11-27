import test from 'node:test';
import assert from 'node:assert/strict';
import {runPrivateNoteRetentionPass} from '../server/private-note-retention-worker.mjs';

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
  const first=await runPrivateNoteRetentionPass({query,ownerId,maxBatches:2});
  assert.deepEqual(first,{examined:100,removed:0,nextCursor:cursors[1]});
  assert.deepEqual(await runPrivateNoteRetentionPass({query,ownerId,afterRecord:first.nextCursor}),
    {examined:0,removed:0,nextCursor:null});
  assert.deepEqual(requests,[[ownerId,50,null],[ownerId,50,cursors[0]],[ownerId,50,cursors[1]]]);
  await assert.rejects(runPrivateNoteRetentionPass({query,ownerId,maxBatches:5}),/bounded/);
  await assert.rejects(runPrivateNoteRetentionPass({ownerId,afterRecord:cursors[0],
    query:async()=>({rows:[{examined:50,removed:0,last_examined:cursors[0]}]})}),/could not be verified/);
  assert.equal(requests.length,3);
});
