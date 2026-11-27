import test from 'node:test';
import assert from 'node:assert/strict';
import {privateWorkspaceFixture} from './support/private-workspace-fixture.mjs';

const selection = 's'.repeat(43);
const reviewId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';

async function setup(t, fixtureNoteErasure) {
  const tab = privateWorkspaceFixture(t,{fixtureNoteErasure}).tab();
  const status = await tab.client.status();
  const post = (action, value, csrf, origin) => tab.fetcher('/auth/workspace/notes/erasure-'+action,{
    method:'POST',
    headers:{'Content-Type':'application/json','X-CC-Request':'workspace-session',
      'X-CC-CSRF':csrf,...(origin?{origin}:{})},
    body:JSON.stringify(value),
  });
  return {tab,status,post};
}

test('permanent note erasure route is absent from the default preview',async t=>{
  const {tab,post}=await setup(t);
  const {csrf}=await tab.login();
  assert.equal((await post('prepare',{selection},csrf)).status,404);
});

test('fictional erasure route enforces sign-in, origin, CSRF, opaque review and explicit authenticator approval',async t=>{
  const calls=[];
  const adapter={
    clear:id=>calls.push(['clear',id]),
    resolveSelection:async ({sessionId,selection:value})=>{
      calls.push(['selection',sessionId]);
      return value===selection?'fictional-note':null;
    },
    prepare:async (id,record)=>{
      calls.push(['prepare',id,record]);
      return {reviewId,expiresAt:60000,sourceState:'history-only',retainedVersions:1,revisionDigest:'internal'};
    },
    approve:async (id,value)=>{
      calls.push(['approve',id,value]);
      return true;
    },
  };
  const {tab,status,post}=await setup(t,adapter);
  assert.equal((await post('prepare',{selection},status.csrf)).status,401);
  const {csrf}=await tab.login();
  assert.equal((await post('prepare',{selection},'wrong')).status,403);
  assert.equal((await post('prepare',{selection},csrf,'https://example.invalid')).status,403);
  assert.equal((await post('prepare',{selection:'raw-record-id'},csrf)).status,409);
  assert.deepEqual(calls,[]);
  const prepared=await post('prepare',{selection},csrf);
  assert.equal(prepared.status,200);
  assert.deepEqual(prepared.json(),{reviewId,expiresAt:60000,sourceState:'history-only',retainedVersions:1});
  assert.equal((await post('approve',{reviewId,approved:false,code:'123456'},csrf)).status,409);
  assert.deepEqual((await post('approve',{reviewId,approved:true,code:'123456'},csrf)).json(),{erased:true});
  const session=calls.find(([action])=>action==='selection')[1];
  assert.deepEqual(calls.slice(-2),[['prepare',session,'fictional-note'],
    ['approve',session,{reviewId,confirmed:true,proof:{code:'123456'}}]]);
  await tab.client.signOut();
  assert.deepEqual(calls.at(-1),['clear',session]);
});
