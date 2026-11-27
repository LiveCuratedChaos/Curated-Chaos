import test from 'node:test';
import assert from 'node:assert/strict';
import {unlockScopedSearch} from '../server/private-scoped-search-unlock.mjs';

test('scoped unlock requires a fresh authenticator proof for the exact profile, session and section',async()=>{
 const ownerId='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
 const sessionId='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
 const jwt=id=>'fixture.'+Buffer.from(JSON.stringify({sub:ownerId,session_id:id})).toString('base64url')+'.fixture';
 const actor={ownerId,accessToken:jwt(sessionId)};
 const lockVersion='00000000-0000-0000-0000-000000000000';
 for(const mode of ['authorized','wrong-section','changed-session','expired','locked']){
  let live=true;
  const issued=[];
  const sessions={
   inspect:async()=>({user:{id:ownerId}}),
   upgradeWithAccess:async(_id,upgrade)=>(await upgrade(actor))?.proof,
   writeWithAccess:async(_id,authorize,write)=>{
    if(!authorize(actor))throw Error('Unauthorized');
    return write(actor);
   },
  };
  const result=unlockScopedSearch({sessions,sessionId:'fictional-cookie',section:'Work',code:'123456',now:()=>100,
   current:()=>live,readLockVersion:async scope=>{assert.deepEqual(scope,{ownerId,sessionId});return lockVersion;},issue:async grant=>issued.push(grant),
   verifyStepUp:async (assertion,intent)=>{
    assert.equal(assertion.code,'123456');
    if(mode==='locked')live=false;
    return {token:{accessToken:mode==='changed-session'?jwt(ownerId):actor.accessToken},
     proof:{...intent,section:mode==='wrong-section'?'Home':intent.section,method:'authenticator',
      verifiedAt:100,expiresAt:mode==='expired'?100:60100}};
   },
  });
  if(mode==='authorized'){
   assert.deepEqual(await result,{unlocked:true});
   assert.deepEqual(issued,[{ownerId,sessionId,section:'Work',lockVersion}]);
  }else{
   await assert.rejects(result);
   assert.deepEqual(issued,[]);
  }
 }
});

test('the opt-in browser form clears the code as it submits and ignores a reply after reset',async()=>{
 const {createScopedSearchPanel}=await import('../src/private-scoped-search-panel.mjs');
 let release;
 const calls=[];
 const client={unlockScopedSearch:(...args)=>{
  calls.push(args);
  return new Promise(resolve=>{release=resolve;});
 }};
 const base={client,canUse:()=>true,onChange:()=>{}};
 assert.doesNotMatch(createScopedSearchPanel(base).render(),/Authenticator code/);
 const panel=createScopedSearchPanel({...base,allowUnlock:true});
 assert.match(panel.render(),/Authenticator code/);
 const code={value:'123456'};
 assert.equal(panel.submit({target:{id:'private-scoped-unlock-form',elements:{code,section:{value:'Work'}}},preventDefault(){}}),true);
 assert.equal(code.value,'');
 assert.deepEqual(calls,[['Work','123456']]);
 assert.doesNotMatch(panel.render(),/123456/);
 panel.reset();
 release({unlocked:true});
 await new Promise(resolve=>setImmediate(resolve));
 assert.doesNotMatch(panel.render(),/Search unlocked for Work/);
});

test('the scoped panel can lock during a pending unlock and drops its late reply',async()=>{
 const {createScopedSearchPanel}=await import('../src/private-scoped-search-panel.mjs');
 let finishUnlock,finishLock,locks=0;
 const panel=createScopedSearchPanel({allowUnlock:true,canUse:()=>true,onChange(){},client:{
  unlockScopedSearch:()=>new Promise(resolve=>{finishUnlock=resolve;}),
  lockScopedSearch:()=>{
   locks++;
   return new Promise(resolve=>{finishLock=resolve;});
  }
 }});
 panel.submit({target:{id:'private-scoped-unlock-form',elements:{code:{value:'123456'},section:{value:'Work'}}},preventDefault(){}});
 assert.match(panel.render(),/id="private-scoped-search-lock">/);
 const lock={target:{closest:selector=>selector==='#private-scoped-search-lock'}};
 panel.click(lock);
 panel.click(lock);
 assert.equal(locks,1);
 assert.match(panel.render(),/id="private-scoped-search-lock" disabled/);
 finishUnlock({unlocked:true});
 await new Promise(resolve=>setImmediate(resolve));
 assert.doesNotMatch(panel.render(),/Search unlocked for Work/);
 finishLock({locked:true});
 await new Promise(resolve=>setImmediate(resolve));
 assert.match(panel.render(),/id="private-scoped-search-lock">/);
});
