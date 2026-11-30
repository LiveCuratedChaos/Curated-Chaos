import test from 'node:test';
import assert from 'node:assert/strict';
import {createBrokerageHoldingsSource} from '../server/private-brokerage-holdings.mjs';
import {createBrokeragePanel} from '../src/private-brokerage-panel.mjs';
import {privateWorkspaceFixture} from './support/private-workspace-fixture.mjs';
import {validatePrivatePreviewArguments} from '../tools/private-session-preview-server.mjs';

const now=Date.parse('2026-11-22T12:00:00Z'),actor={ownerId:'fixture-owner'};
function fixture(){
 const grant={scope:'investments',ownerId:actor.ownerId,environment:'sandbox',status:'authorized',institution:'Example brokerage',institutionId:'fixture-institution',
  itemId:'fixture-item',revision:1,connectionId:'fixture-connection',accessToken:'access-sandbox-sample',accounts:[{id:'chosen',name:'Retirement'},{id:'other',name:'Taxable'}]};
 const data={item:{item_id:grant.itemId,institution_id:grant.institutionId},accounts:[{account_id:'chosen',type:'investment'}],securities:[{security_id:'fund',name:'Index fund'}],
  holdings:[{security_id:'fund',account_id:'chosen',quantity:10.5,institution_price:1.234567,institution_value:13.04,iso_currency_code:'USD',institution_price_as_of:'2026-11-20'}]};
 const f={grant,data,requests:[],calls:0,status:200};
 f.source=createBrokerageHoldingsSource({clientId:'fixture',secret:'fixture',now:()=>now,loadGrant:async()=>{f.calls++;return f.get?f.get():grant;},
  fetcher:async(url,options)=>{f.requests.push({url,body:JSON.parse(options.body)});return {ok:f.status===200,status:f.status,json:async()=>{if(f.nonJson)throw Error('PRIVATE_PROVIDER_BODY');return data;}};}});
 return f;
}
test('brokerage selection reads only consented accounts and uses dated institution amounts without deriving a position from bank activity',async t=>{
 const f=fixture();t.after(()=>f.source.dispose());const opened=await f.source.open('tab',actor,now+200000);
 assert.equal(f.requests.length,0);assert.deepEqual(opened.accounts.map(a=>a.name),['Retirement','Taxable']);
 assert.doesNotMatch(JSON.stringify(opened),/fixture-item|access-sandbox|fixture-connection/);
 const read=()=>f.source.read('tab',actor,[opened.accounts[0].choice]);
 let v=await read();assert.equal(v.positions[0].price,1.234567);assert.equal(v.positions[0].value,13.04);
 assert.equal(v.positions[0].asOf,'2026-11-20');assert.equal(v.positions[0].quantity,10.5);
 assert.equal(f.requests[0].url,'https://sandbox.plaid.com/investments/holdings/get');
 assert.deepEqual(f.requests[0].body.options,{account_ids:['chosen']});
 f.data.holdings[0].institution_price_as_of=null;
 v=await read();assert.equal(v.positions[0].asOf,null);assert.equal(v.positions[0].value,null);
 f.data.holdings[0].institution_price_datetime='2026-11-19T16:00:00-05:00';
 assert.equal((await read()).positions[0].asOf,'2026-11-19');
 await assert.rejects(f.source.read('tab',{ownerId:'another'},[opened.accounts[0].choice]));
 await assert.rejects(f.source.read('tab',actor,['chosen']));
});
test('revoked, changed, incomplete or foreign brokerage results cannot be displayed',async t=>{
 for(const change of ['selection','mismatch','duplicate','foreign institution','wrong product','revoked','no access','failed','missing currency']){
  const f=fixture();t.after(()=>f.source.dispose());const v=await f.source.open('tab',actor,now+300000);
  if(change==='selection')f.grant.accounts.reverse();
  if(change==='mismatch')f.data.holdings[0].account_id='other';
  if(change==='duplicate')f.data.holdings.push(f.data.holdings[0]);
  if(change==='foreign institution')f.data.item.institution_id='other';
  if(change==='wrong product')f.grant.scope='transactions';
  if(change==='revoked')f.get=()=>f.calls>=3?null:f.grant;
  if(change==='no access')f.status=403;
  if(change==='failed')f.data.error_code='ITEM_LOGIN_REQUIRED';
  if(change==='missing currency')f.data.holdings[0].iso_currency_code=null;
  const request=f.source.read('tab',actor,[v.accounts[0].choice]);
  if(change==='missing currency'){const result=await request;assert.equal(result.positions[0].price,null);assert.equal(result.positions[0].value,null);}
  else await assert.rejects(request);
 }
});
test('holdings are withheld when the provider reports that investment consent is missing',async t=>{
 const f=fixture();
 t.after(()=>f.source.dispose());
 const opened=await f.source.open('tab',actor,now+300000);
 const read=()=>f.source.read('tab',actor,[opened.accounts[0].choice]);
 for(const products of [[],['transactions'],null,'investments']){
  const view=await f.source.open('tab',actor,now+300000);
  f.data.item.consented_products=products;
  await assert.rejects(f.source.read('tab',actor,[view.accounts[0].choice]),error=>error.outcome==='access-denied');
 }
 f.data.item.consented_products=['investments'];
 await assert.rejects(read(),error=>error.outcome==='selection-changed');
 const fresh=await f.source.open('tab',actor,now+300000);
 assert.equal((await f.source.read('tab',actor,[fresh.accounts[0].choice])).positions.length,1);
});
test('brokerage HTTP authentication failures are classified even without JSON',async t=>{
 const f=fixture();t.after(()=>f.source.dispose());f.nonJson=true;
 for(const [status,outcome] of [[401,'reconnect-required'],[403,'access-denied'],[503,'source-unavailable']]){
  const view=await f.source.open('tab',actor,now+300000);
  f.status=status;
  await assert.rejects(f.source.read('tab',actor,[view.accounts[0].choice]),
   error=>error.outcome===outcome&&!error.message.includes('PRIVATE_PROVIDER_BODY'));
 }
});
test('signed-in Finance reviews the brokerage selection, hides amounts on reopen, and supports a disconnected source',async t=>{
 const app=privateWorkspaceFixture(t,{fixtureBrokerage:true}),tab=app.tab();await tab.login();
 assert.equal((await(await tab.fetcher('/dev-config.json')).json()).privateBrokerageHoldings,true);
 const panel=createBrokeragePanel({client:tab.client});t.after(()=>panel.reset());
 const click=async action=>{panel.click({target:{closest:()=>({dataset:{brokerageAction:action}})}});await new Promise(r=>setImmediate(r));};
 await click('open');const key=/data-brokerage-account="([^"]+)"/.exec(panel.render())[1];
 assert.match(panel.render(),/Read holdings from selected accounts"?.*disabled|disabled[^>]*>Read holdings from selected accounts/);
 panel.input({type:'change',target:{dataset:{brokerageAccount:key},checked:true}});
 await click('read');assert.match(panel.render(),/Fictional index fund/);assert.match(panel.render(),/Price as of 2026-11-18/);assert.doesNotMatch(panel.render(),/270\.00/);
 await click('amounts');assert.match(panel.render(),/270\.00/);await click('open');assert.doesNotMatch(panel.render(),/270\.00/);
 await tab.client.signOut();await assert.rejects(tab.client.brokerageRead([key]));
 const off=privateWorkspaceFixture(t).tab();assert.equal((await off.fetcher('/auth/workspace/brokerage/open',{method:'POST',body:'{}'})).status,404);
 const disconnected=fixture();t.after(()=>disconnected.source.dispose());disconnected.get=()=>null;
 assert.deepEqual(await disconnected.source.open('tab',actor,now+300000),{connected:false});
 assert.throws(()=>validatePrivatePreviewArguments(['--start-private-session-preview','--fictional-brokerage-holdings']));
});

test('Finance offers existing brokerage reauthorization only after a reconnect outcome',async t=>{
 const key='a'.repeat(43),requests=[];
 const panel=createBrokeragePanel({clock:()=>now,client:{
  brokerageOpen:async()=>({connected:true,canReauthorize:true,institution:'Fictional Brokerage',
   accounts:[{name:'Fictional investment account',choice:key}],expiresAt:now+300000}),
  brokerageRead:async()=>{throw Object.assign(Error('Reconnect'),{code:'reconnect-required'});},
  brokerageBegin:async mode=>{requests.push(mode);return {institution:'Fictional Brokerage',
   authorizationUrl:'https://secure.plaid.com/hl/fixture',expiresAt:now+300000};},
  brokerageFinish:async()=>({authorized:true}),
 }});
 t.after(()=>panel.reset());
 const click=async action=>{panel.click({target:{closest:()=>({dataset:{brokerageAction:action}})}});await new Promise(resolve=>setImmediate(resolve));};
 await click('open');
 assert.doesNotMatch(panel.render(),/Reconnect read-only/);
 panel.input({type:'change',target:{dataset:{brokerageAccount:key},checked:true}});
 await click('read');
 assert.match(panel.render(),/Reconnect read-only brokerage access/);
 assert.deepEqual(requests,[]);
 await click('begin');
 assert.deepEqual(requests,[true]);
 assert.match(panel.render(),/Reconnect your existing brokerage/);
 await click('finish');
 assert.match(panel.render(),/Choose accounts for a read-only holdings check/);
});

test('Finance clears revealed holdings when the connection becomes disconnected',async t=>{
 const key='a'.repeat(43),expiresAt=now+300000;
 let connected=true,reads=0;
 const panel=createBrokeragePanel({clock:()=>now,client:{
  brokerageOpen:async()=>connected?{connected:true,institution:'Fictional Brokerage',
   accounts:[{name:'Fictional investment account',choice:key}],expiresAt}:{connected:false},
  brokerageRead:async()=>{
   reads++;
   return {institution:'Fictional Brokerage',checkedAt:new Date(now).toISOString(),expiresAt,
    positions:[{name:'Fictional fund',account:'Fictional investment account',asOf:'2026-11-18',
     currency:'USD',quantity:3,price:90,value:270}]};
  },
 }});
 t.after(()=>panel.reset());
 async function click(action){
  panel.click({target:{closest:()=>({dataset:{brokerageAction:action}})}});
  await new Promise(resolve=>setImmediate(resolve));
 }
 await click('open');
 panel.input({type:'change',target:{dataset:{brokerageAccount:key},checked:true}});
 await click('read');
 assert.match(panel.render(),/Fictional fund/);
 assert.doesNotMatch(panel.render(),/Reported price|Reported value|270\.00/);
 await click('amounts');
 assert.match(panel.render(),/270\.00/);
 await click('amounts');
 assert.doesNotMatch(panel.render(),/Reported price|Reported value|270\.00/);
 await click('amounts');
 panel.concealAmounts();
 assert.match(panel.render(),/Fictional fund/);
 assert.doesNotMatch(panel.render(),/Reported price|Reported value|270\.00/);
 await click('amounts');

 connected=false;
 await click('open');
 assert.match(panel.render(),/No authorized brokerage account is available/);
 assert.doesNotMatch(panel.render(),/Fictional Brokerage|Fictional investment account|Fictional fund|270\.00|data-brokerage-account|Start read-only|Reconnect read-only/);
 await click('read');
 assert.equal(reads,1);
});
