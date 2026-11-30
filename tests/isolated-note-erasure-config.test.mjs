import test from 'node:test';
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {configureIsolatedNoteErasureCandidate} from '../tools/isolated-note-erasure-config.mjs';

const ref='fictionaltestproject';
const env={
 CC_CANDIDATE_PROJECT_REF:ref,CC_APPROVED_CANDIDATE_PROJECT_REF:ref,CC_ORIGINAL_PROJECT_REF:'fictionaloriginalproject',
 CC_CANDIDATE_TEST_EMAIL_A:'fixture@example.test',CC_CANDIDATE_TEST_OWNER_ID:'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
 CC_CANDIDATE_SESSION_KEY:'a'.repeat(64),CC_CANDIDATE_ORIGIN:'https://workspace.example.test',
 CC_CANDIDATE_PUBLISHABLE_KEY:'sb_publishable_fictional',CC_CANDIDATE_SERVER_KEY:'sb_secret_' + 'fictionalfixtureonly',
};
test('R12 configuration requires a separate matching project and has no network side effects',async()=>{
 let calls=0;
 const options={root:resolve('.'),database:{projectRef:ref,async query(){calls++;throw Error();}},async fetchImpl(){calls++;throw Error();}};
 for(const patch of [{CC_APPROVED_CANDIDATE_PROJECT_REF:''},{CC_ORIGINAL_PROJECT_REF:ref},{CC_CANDIDATE_TEST_OWNER_ID:''},{CC_CANDIDATE_SESSION_KEY:''}]){
  assert.throws(()=>configureIsolatedNoteErasureCandidate({...env,...patch},options));
 }
 assert.throws(()=>configureIsolatedNoteErasureCandidate(env,{...options,database:{...options.database,projectRef:'foreign'}}));
 const candidate=configureIsolatedNoteErasureCandidate(env,options);
 await candidate.dispose();
 assert.equal(calls,0);
});

test('R13 launcher composition is explicitly enabled and keeps isolated configuration guards',async()=>{
 let calls=0;
 const options={root:resolve('.'),allowScopedSearch:true,database:{projectRef:ref,async query(){calls++;throw Error();}},async fetchImpl(){calls++;throw Error();}};
 assert.throws(()=>configureIsolatedNoteErasureCandidate({...env,CC_ORIGINAL_PROJECT_REF:ref},options));
 const candidate=configureIsolatedNoteErasureCandidate(env,options);
 await candidate.dispose();
 assert.equal(calls,0);
});
