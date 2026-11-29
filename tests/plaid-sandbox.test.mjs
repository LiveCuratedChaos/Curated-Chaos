import test from 'node:test';
import assert from 'node:assert/strict';
import {verifyPlaidSandbox} from '../tools/verify-plaid-sandbox.mjs';
import {validatePlaidSandboxConfig,loadPlaidSandboxConfig} from '../server/plaid-sandbox-config.mjs';
import {mkdtemp,mkdir,writeFile,chmod,rm,symlink} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const config={environment:'sandbox',clientId:'fixtureclientid123456',secret:'fixturesecret123456'};
function fixture({badItem=false,denyAfterRemoval=false,denyAfterReset=true}={}){
 const calls=[],item={item_id:'fixture-item',institution_id:'ins_56',error:null},account={account_id:'fixture-account',name:'Fictional checking',type:'depository',subtype:'checking',balances:{current:120.25,available:null,iso_currency_code:'USD',unofficial_currency_code:null}};
 let removed=false, reset=false;
 const fetcher=async(url,options)=>{assert.equal(new URL(url).origin,'https://sandbox.plaid.com');const path=new URL(url).pathname,body=JSON.parse(options.body);calls.push({path,body});let data;
  if(path==='/accounts/get'&&removed&&denyAfterRemoval)return {ok:false,status:400,json:async()=>({error_code:'ITEM_NOT_FOUND'})};
  if(path==='/accounts/get'&&reset&&denyAfterReset)return {ok:false,status:400,json:async()=>({error_code:'ITEM_LOGIN_REQUIRED'})};
  if(path==='/sandbox/item/reset_login'){reset=true;data={reset_login:true};}
  else if(path==='/sandbox/public_token/create')data={public_token:'public-sandbox-fixture'};
  else if(path==='/item/public_token/exchange')data={item_id:'fixture-item',access_token:'access-sandbox-fixture'};
  else if(path==='/accounts/get')data={item:badItem?{...item,item_id:'other'}:item,accounts:[account]};
  else if(path==='/transactions/get')data={item,total_transactions:0,transactions:[]};
  else if(path==='/item/remove'){removed=true;data={request_id:'fixture-request'};}
  else throw Error('Unapproved endpoint');return {ok:true,json:async()=>data};};
 return {calls,fetcher};
}
test('Sandbox workflow creates only fake Transactions access, returns a summary, and cleans up',async()=>{
 const f=fixture(),result=await verifyPlaidSandbox(config,{fetcher:f.fetcher});assert.equal(result.temporaryItemRemoved,true);assert.equal(result.liveBankConnected,false);assert.equal(result.databaseWritten,false);assert.doesNotMatch(JSON.stringify(result),/fixturesecret|access-sandbox|12025|fixture-account/);assert.deepEqual(f.calls[0].body.initial_products,['transactions']);assert.equal(f.calls.at(-1).path,'/item/remove');
});
test('Sandbox workflow cleans up its own fake Item when validation fails',async()=>{
 const f=fixture({badItem:true});await assert.rejects(verifyPlaidSandbox(config,{fetcher:f.fetcher}));assert.equal(f.calls.at(-1).path,'/item/remove');
});
test('private credential loader rejects production, extra keys and unsafe permissions',async t=>{
 assert.throws(()=>validatePlaidSandboxConfig({...config,environment:'production'}));assert.throws(()=>validatePlaidSandboxConfig({...config,productionSecret:'not-allowed'}));
 const root=await mkdtemp(join(tmpdir(),'cc-plaid-config-'));t.after(()=>rm(root,{recursive:true,force:true}));await mkdir(join(root,'.local'),{mode:0o700});const file=join(root,'.local/plaid-sandbox.json');await writeFile(file,JSON.stringify(config),{mode:0o600});assert.deepEqual(await loadPlaidSandboxConfig(root),config);await chmod(file,0o644);await assert.rejects(loadPlaidSandboxConfig(root));
});
test('Sandbox CLI defaults to an offline plan even without a local configuration',async t=>{
 const root=await mkdtemp(join(tmpdir(),'cc-plaid-offline-'));t.after(()=>rm(root,{recursive:true,force:true}));const output=execFileSync(process.execPath,[fileURLToPath(new URL('../tools/verify-plaid-sandbox.mjs',import.meta.url))],{cwd:root,encoding:'utf8'});assert.match(output,/PLAN ONLY/);assert.match(output,/no credentials read, no network requests, no database writes/);
});

test('Sandbox revocation acceptance requires denial after removing the disposable Item', async () => {
 const accepted=fixture({denyAfterRemoval:true});
 assert.equal((await verifyPlaidSandbox(config,{fetcher:accepted.fetcher,verifyRevocation:true})).revocationVerified,true);
 assert.deepEqual(accepted.calls.slice(-2).map(({path})=>path),['/item/remove','/accounts/get']);
 const stillAccessible=fixture();
 await assert.rejects(verifyPlaidSandbox(config,{fetcher:stillAccessible.fetcher,verifyRevocation:true}),/inaccessible/);
});

test('the Sandbox CLI runs its offline plan when invoked through a symlink', async t => {
 const root=await mkdtemp(join(tmpdir(),'cc-plaid-cli-'));
 t.after(()=>rm(root,{recursive:true,force:true}));
 const entry=join(root,'verify.mjs');
 await symlink(fileURLToPath(new URL('../tools/verify-plaid-sandbox.mjs',import.meta.url)),entry);
 assert.match(execFileSync(process.execPath,[entry],{cwd:root,encoding:'utf8'}),/PLAN ONLY/);
});

test('Sandbox refresh verifies the same selected account before cleanup', async () => {
 const f=fixture();
 const result=await verifyPlaidSandbox(config,{fetcher:f.fetcher,verifyRefresh:true});
 assert.equal(result.selectedAccountRefreshVerified,true);
 assert.equal(f.calls.at(-1).path,'/item/remove');
 const selectedReads=f.calls.filter(call=>call.path==='/accounts/get'&&call.body.options);
 assert.equal(selectedReads.length,2);
 assert.deepEqual(selectedReads[0].body.options,selectedReads[1].body.options);
});

test('Sandbox reports reconnect-required after login reset and removes the disposable Item', async () => {
 const f=fixture();
 const result=await verifyPlaidSandbox(config,{fetcher:f.fetcher,verifyReconnect:true});
 assert.equal(result.reconnectRequiredVerified,true);
 assert.deepEqual(f.calls.slice(-3).map(({path})=>path),['/sandbox/item/reset_login','/accounts/get','/item/remove']);
 const unchanged=fixture({denyAfterReset:false});
 await assert.rejects(verifyPlaidSandbox(config,{fetcher:unchanged.fetcher,verifyReconnect:true}),/requirement was not confirmed/);
 assert.equal(unchanged.calls.at(-1).path,'/item/remove');
});

test('Sandbox selection conflict stops the preview before another transaction read', async () => {
 const baseline=fixture(), conflict=fixture();
 await verifyPlaidSandbox(config,{fetcher:baseline.fetcher});
 const result=await verifyPlaidSandbox(config,{fetcher:conflict.fetcher,verifySelectionConflict:true});
 assert.equal(result.selectionConflictVerified,true);
 assert.deepEqual(conflict.calls.map(call=>call.path),[
  ...baseline.calls.slice(0,-1).map(call=>call.path),'/accounts/get','/item/remove'
 ]);
});

test('brokerage Sandbox revocation reads investment holdings then rejects the removed Item', async () => {
 const calls=[];
 let removed=false;
 const item={item_id:'fixture-item',institution_id:'ins_109508',consented_products:['investments']};
 const account={account_id:'fixture-investment',type:'investment'};
 const fetcher=async(url, options)=>{
  const target=new URL(url), path=target.pathname, body=JSON.parse(options.body);
  assert.equal(target.origin,'https://sandbox.plaid.com');
  calls.push(path);
  const ok=data=>({ok:true,json:async()=>data});
  if(path==='/sandbox/public_token/create'){
   assert.deepEqual(body.initial_products,['investments']);
   return ok({public_token:'public-sandbox-fixture'});
  }
  if(path==='/item/public_token/exchange')return ok({item_id:item.item_id,access_token:'access-sandbox-fixture'});
  if(path==='/accounts/get')return ok({item,accounts:[account]});
  if(path==='/item/remove'){removed=true;return ok({request_id:'fictional'});}
  assert.equal(path,'/investments/holdings/get');
  assert.deepEqual(body.options.account_ids,[account.account_id]);
  return removed
   ?{ok:false,status:400,json:async()=>({error_code:'ITEM_NOT_FOUND'})}
   :ok({item,accounts:[account],holdings:[],securities:[]});
 };
 const result=await verifyPlaidSandbox(config,{fetcher,verifyBrokerageRevocation:true});
 assert.equal(result.brokerageRevocationVerified,true);
 assert.deepEqual(calls.slice(-3),['/investments/holdings/get','/item/remove','/investments/holdings/get']);
});
