import test from 'node:test';
import assert from 'node:assert/strict';
import {createChaseConnectionFlow} from '../server/plaid-chase-connection.mjs';
import {createTokenSealer} from '../server/token-sealer.mjs';
const ownerId='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',sessionBinding='fixture-session-binding-strong';
function fixture(){
 const state={valid:true,time:1000,pending:false,exchanges:0,removed:0,institution:'ins_56',existing:[]},attempts=new Map(),connections=[],sealer=createTokenSealer(Buffer.alloc(32,3));
 const client={linkTokenCreate:async options=>{state.options=options;return {link_token:'link-sandbox-fixture',hosted_link_url:'https://secure.plaid.com/hl/fixture',expiration:new Date(state.time+900000).toISOString()};},linkTokenGet:async()=>({link_token:'link-sandbox-fixture',metadata:{initial_products:['transactions']},link_sessions:state.pending?[]:[{finished_at:'2026-11-08T12:00:00Z',results:{item_add_results:[{institution:{institution_id:state.institution},public_token:'public-sandbox-fixture',accounts:[{id:'fixture-account'}]}]}}]}),itemPublicTokenExchange:async()=>{state.exchanges++;return {access_token:'access-sandbox-fixture',item_id:'fixture-item'};},itemGet:async()=>({item:{item_id:'fixture-item',institution_id:'ins_56',products:['transactions'],error:null}}),accountsGet:async()=>({item:{item_id:'fixture-item',institution_id:'ins_56'},accounts:[{account_id:'fixture-account',type:'depository',subtype:'checking',balances:{iso_currency_code:'USD'}}]}),itemRemove:async()=>{state.removed++;}};
 const services={client,attemptStore:{put:async(id,row)=>attempts.set(id,row),get:async id=>attempts.get(id),consume:async id=>{const row=attempts.get(id);attempts.delete(id);return row;}},connectionStore:{listOwner:async()=>state.existing,insert:async row=>connections.push(row)},sealer,confirmSession:async()=>state.valid,now:()=>state.time};
 return {state,client,services,connections,sealer,flow:createChaseConnectionFlow(services),args:{ownerId,sessionBinding,confirmed:true}};
}
test('bank authorization requests only Transactions and minimizes identity/history/account scope',async()=>{
 const f=fixture(),result=await f.flow.begin(f.args);assert.deepEqual(f.state.options.products,['transactions']);assert.equal(f.state.options.transactions.days_requested,30);assert.equal(f.state.options.user.email_address,undefined);assert.equal(f.state.options.user.phone_number,undefined);assert.notEqual(f.state.options.user.client_user_id,ownerId);assert.equal(f.state.options.enable_multi_item_link,false);assert.equal(result.authorizationUrl,'https://secure.plaid.com/hl/fixture');assert.doesNotMatch(JSON.stringify(result),/link-sandbox/);
});
test('completed link is bound to the verified server session and saved encrypted without tokens in output',async()=>{
 const f=fixture(),start=await f.flow.begin(f.args),result=await f.flow.complete({...f.args,attemptId:start.attemptId});assert.equal(result.accountCount,1);assert.equal(result.selectionRequired,true);assert.doesNotMatch(JSON.stringify(result),/access-sandbox|fixture-account/);assert.doesNotMatch(f.connections[0].encrypted,/access-sandbox/);
 const row=f.connections[0];assert.equal(f.sealer.unseal(row.encrypted,'plaid:'+ownerId+':'+row.connectionId).accessToken,'access-sandbox-fixture');await assert.rejects(f.flow.complete({...f.args,attemptId:start.attemptId}));assert.equal(f.state.exchanges,1);
});
test('pending sessions retain the attempt without exchanging, and other app sessions cannot claim it',async()=>{
 const f=fixture(),start=await f.flow.begin(f.args);f.state.pending=true;assert.equal((await f.flow.complete({...f.args,attemptId:start.attemptId})).status,'pending');assert.equal(f.state.exchanges,0);
 await assert.rejects(f.flow.complete({...f.args,attemptId:start.attemptId,sessionBinding:'other-session-binding-strong'}));assert.equal(f.state.exchanges,0);
});
test('expired sessions and wrong institutions stop before exchange',async()=>{
 const f=fixture(),start=await f.flow.begin(f.args);f.state.time+=900001;await assert.rejects(f.flow.complete({...f.args,attemptId:start.attemptId}));assert.equal(f.state.exchanges,0);
 const g=fixture(),other=await g.flow.begin(g.args);g.state.institution='ins_other';await assert.rejects(g.flow.complete({...g.args,attemptId:other.attemptId}));assert.equal(g.state.exchanges,0);
});
test('failed verification cleans up only the newly exchanged Item',async()=>{
 const f=fixture(),start=await f.flow.begin(f.args);f.client.itemGet=async()=>({item:{item_id:'fixture-item',institution_id:'ins_other',products:['transactions']}});await assert.rejects(f.flow.complete({...f.args,attemptId:start.attemptId}));assert.equal(f.state.removed,1);assert.equal(f.connections.length,0);
});
test('duplicate new links and production access are blocked without approval',async()=>{
 const f=fixture();f.state.existing=[{provider:'plaid',institution:'Chase',environment:'sandbox',status:'authorized'}];await assert.rejects(f.flow.begin(f.args));assert.throws(()=>createChaseConnectionFlow({...f.services,environment:'production'}));await assert.rejects(f.flow.begin({...f.args,confirmed:false}));
});

test('reauthorization starts only for an explicitly approved, unchanged owner grant',async()=>{
 const f=fixture(),connectionId='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
 const grant={accessToken:'access-sandbox-fixture',itemId:'fixture-item',institutionId:'ins_56',
  environment:'sandbox',products:['transactions'],accountIds:['fixture-account']};
 const row={ownerId,connectionId,provider:'plaid',institution:'Chase',environment:'sandbox',scope:'transactions',
  encrypted:f.sealer.seal(grant,'plaid:'+ownerId+':'+connectionId)};
 f.state.existing=[row];
 let requests=0;
 f.client.linkTokenUpdate=async options=>{
  requests++;
  assert.equal(options.access_token,grant.accessToken);
  assert.notEqual(options.client_user_id,ownerId);
  return {link_token:'link-sandbox-update',hosted_link_url:'https://secure.plaid.com/hl/fictional',
   expiration:new Date(f.state.time+900000).toISOString()};
 };
 const args={...f.args,connectionId};
 await assert.rejects(f.flow.beginReauthorization({...args,confirmed:false}));
 await assert.rejects(f.flow.beginReauthorization({...args,ownerId:connectionId}));
 assert.equal(requests,0);
 const attempt=await f.flow.beginReauthorization(args);
 assert.doesNotMatch(JSON.stringify(attempt),/access-sandbox|link-sandbox|fixture-account/);
 await assert.rejects(f.flow.complete({...args,attemptId:attempt.attemptId}));
 const completeArgs={...args,attemptId:attempt.attemptId};
 await assert.rejects(f.flow.completeReauthorization({...completeArgs,sessionBinding:'other-session-binding-strong'}));
 f.client.linkTokenGet=async()=>({link_token:'link-sandbox-update',link_sessions:[]});
 assert.equal((await f.flow.completeReauthorization(completeArgs)).status,'pending');
 f.client.linkTokenGet=async()=>({link_token:'link-sandbox-update',link_sessions:[
  {finished_at:'2026-11-08T12:00:00Z',on_success:{metadata:{}}},
 ]});
 const fetchAccounts=f.client.accountsGet;
 f.client.accountsGet=async()=>({...await fetchAccounts(),accounts:[{account_id:'other'}]});
 await assert.rejects(f.flow.completeReauthorization(completeArgs),/original bank account selection/);
 f.client.accountsGet=fetchAccounts;
 const completions=await Promise.allSettled([f.flow.completeReauthorization(completeArgs),f.flow.completeReauthorization(completeArgs)]);
 assert.deepEqual(completions.filter(x=>x.status==='fulfilled').map(x=>x.value),[
  {status:'authorized',connectionId,accountCount:1},
 ]);
 await assert.rejects(f.flow.completeReauthorization(completeArgs));

 const interrupted=await f.flow.beginReauthorization(args);
 f.client.linkTokenGet=async()=>{
  row.status='disconnected';
  return {link_token:'link-sandbox-update',link_sessions:[]};
 };
 await assert.rejects(f.flow.completeReauthorization({...args,attemptId:interrupted.attemptId}),/authorization is unavailable/);
 row.status='authorized';

 const update=f.client.linkTokenUpdate;
 f.client.linkTokenUpdate=async options=>{const result=await update(options);row.status='disconnected';return result;};
 await assert.rejects(f.flow.beginReauthorization(args));
 assert.equal(requests,3);
 assert.equal(f.state.exchanges,0);
 assert.equal(f.connections.length,0);
});
