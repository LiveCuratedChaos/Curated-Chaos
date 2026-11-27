import {createHash,randomUUID} from 'node:crypto';
import {verifiedProviderSession} from './private-note-erasure-session.mjs';

const sections=['Home','Personal Life','Work','School','Calendar','Documents'];

export async function unlockScopedSearch({sessions,verifyStepUp,readLockVersion,issue,sessionId,section,code,current,now=Date.now}){
 if(!sections.includes(section)||typeof code!=='string'||!/^\d{6}$/.test(code)||!current())throw Error('Search unlock unavailable.');
 const {user}=await sessions.inspect(sessionId,{touch:false});
 const ownerId=user?.id;
 if(!ownerId||!current())throw Error('Search unlock unavailable.');
 const intent=Object.freeze({ownerId,section,action:'private_scoped_search_unlock',
  sessionHash:createHash('sha256').update(sessionId).digest('hex'),intentId:randomUUID()});
 const startedAt=now();
 const proof=await sessions.upgradeWithAccess(sessionId,async actor=>{
  const providerSession=verifiedProviderSession(actor.accessToken,ownerId);
  if(actor.ownerId!==ownerId||!providerSession||!current())return null;
  const lockVersion=await readLockVersion({sessionId:providerSession,ownerId});
  if(typeof lockVersion!=='string'||!/^[0-9a-f-]{36}$/i.test(lockVersion)||!current())return null;
  const upgraded=await verifyStepUp({code},intent,actor.accessToken);
  const verified=upgraded?.proof;
  if(!verified||Object.keys(intent).some(key=>verified[key]!==intent[key])||
     verified.method!=='authenticator'||!Number.isSafeInteger(verified.verifiedAt)||
     !Number.isSafeInteger(verified.expiresAt)||verified.verifiedAt<startedAt||
     verified.verifiedAt>now()||verified.expiresAt<=now()||verified.expiresAt>verified.verifiedAt+60000||
     verifiedProviderSession(upgraded.token?.accessToken,ownerId)!==providerSession)return null;
  return {token:upgraded.token,proof:{providerSession,lockVersion,expiresAt:verified.expiresAt}};
 });
 if(!proof)throw Error('Search unlock unavailable.');
 const authorized=actor=>current()&&proof.expiresAt>now()&&actor.ownerId===ownerId&&
  verifiedProviderSession(actor.accessToken,ownerId)===proof.providerSession;
 return sessions.writeWithAccess(sessionId,authorized,async actor=>{
  if(!authorized(actor))throw Error('Search unlock unavailable.');
  await issue({sessionId:proof.providerSession,ownerId,section,lockVersion:proof.lockVersion});
  return {unlocked:true};
 });
}

export function createScopedSearchUnlockAdapter({query,verifyStepUp}){
 if(typeof query!=='function'||typeof verifyStepUp!=='function')throw Error('Trusted scoped unlock configuration required.');
 return {
  verifyStepUp,
  async readLockVersion({sessionId,ownerId}){
   const {rows}=await query('select cc_private.scoped_search_lock_version($1,$2) as version',[sessionId,ownerId]);
   return rows?.length===1?rows[0].version:null;
  },
  async issueUnlock({sessionId,ownerId,section,lockVersion}){
   const {rows}=await query('select cc_private.grant_scoped_search_unlock($1,$2,$3,$4) as deadline',
    [sessionId,ownerId,section,lockVersion]);
   if(rows?.length!==1||!Number.isFinite(Date.parse(rows[0].deadline)))throw Error('Search unlock unavailable.');
  }
 };
}
