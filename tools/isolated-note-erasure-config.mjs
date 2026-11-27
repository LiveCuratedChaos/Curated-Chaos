import {createDevApi} from '../src/dev-api.mjs';
import {createDurableSessionRepository} from '../server/durable-session-repository.mjs';
import {createIsolatedNoteErasureCandidate} from '../server/isolated-note-erasure-candidate.mjs';
import {createServerOnlyRpcClient} from '../server/server-only-rpc-client.mjs';
import {createTokenSealer} from '../server/token-sealer.mjs';

const project=/^[a-z0-9]{10,32}$/;
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;

export function configureIsolatedNoteErasureCandidate(env,{root,database,fetchImpl=fetch,allowR12Loopback=false,allowR13Loopback=false,allowScopedSearch=false}={}){
 const ref=env?.CC_CANDIDATE_PROJECT_REF, original=env?.CC_ORIGINAL_PROJECT_REF;
 if(!project.test(ref??'')||!project.test(original??'')||ref===original||
    ref!==env.CC_APPROVED_CANDIDATE_PROJECT_REF||database?.projectRef!==ref||
    typeof database.query!=='function')throw Error('An approved isolated Auth and database target is required.');
 const email=env.CC_CANDIDATE_TEST_EMAIL_A?.trim().toLowerCase();
 const owner=env.CC_CANDIDATE_TEST_OWNER_ID;
 if(!email||!/^[^\s@]+@[^\s@]+$/.test(email)||!uuid.test(owner??'')||
    !/^[a-f0-9]{64}$/i.test(env.CC_CANDIDATE_SESSION_KEY??''))throw Error('A disposable identity and private session key are required.');
 const origin=env.CC_CANDIDATE_ORIGIN;
 const supabaseOrigin='https://'+ref+'.supabase.co';
 const authConfig={supabaseUrl:supabaseOrigin,projectRef:ref,publishableKey:env.CC_CANDIDATE_PUBLISHABLE_KEY};
 const dev=createDevApi(authConfig,fetchImpl);
 const transport=createServerOnlyRpcClient({supabaseOrigin,expectedProjectRef:ref,serviceRoleKey:env.CC_CANDIDATE_SERVER_KEY,fetchImpl});
 const api={...dev,
  signIn(value,password){
   if(value.trim().toLowerCase()!==email)throw Error('Candidate account unavailable.');
   return dev.signIn(email,password);
  },
  async getUser(token){
   const value=await dev.getUser(token);
   if(value.id!==owner||value.email?.toLowerCase()!==email)throw Error('Candidate account unavailable.');
   return value;
  },
 };
 return createIsolatedNoteErasureCandidate({
  origin,root,allowR12Loopback,allowR13Loopback,approvedProjectRef:ref,authConfig,api,fetchImpl,
  repository:createDurableSessionRepository(transport),
  sealer:createTokenSealer(Buffer.from(env.CC_CANDIDATE_SESSION_KEY,'hex')),keyVersion:'isolated-r12-v1',
  ...(allowScopedSearch?{scopedQuery(sql,args){
   if(args[1]!==owner)throw Error('Candidate account unavailable.');
   return database.query(sql,args);
  }}:{}),
  query(sql,args){
   if(args[0]!==owner)throw Error('Candidate account unavailable.');
   return database.query(sql,args);
  },
 });
}
