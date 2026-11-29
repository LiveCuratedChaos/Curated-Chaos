import test from 'node:test';import assert from 'node:assert/strict';import {request} from 'node:http';import {execFileSync} from 'node:child_process';import {fileURLToPath} from 'node:url';import {makeGmailTextPreviewServer,validateGmailTextArguments} from '../tools/gmail-text-preview-server.mjs';
const root=fileURLToPath(new URL('..',import.meta.url));
function call(port,path,headers={},method='GET'){return new Promise((yes,no)=>{const req=request({host:'127.0.0.1',port,path,method,headers:{host:'127.0.0.1:5306',...headers}},res=>{let body='';res.setEncoding('utf8');res.on('data',part=>body+=part);res.on('end',()=>yes({status:res.statusCode,headers:res.headers,body}));});req.on('error',no);req.end();});}
test('email content preview CLI stays offline unless exact one-message scope is approved',()=>{
 const output=execFileSync(process.execPath,[fileURLToPath(new URL('../tools/gmail-text-preview-server.mjs',import.meta.url))],{encoding:'utf8'});assert.match(output,/PLAN ONLY/);assert.match(output,/no credentials read/);
 const args=['--allow-one-gmail-text-preview','--project=fngauurauwvbawlfzbbe','--saved-count=9','--messages=1','--start=2026-11-01','--end=2026-11-08'];assert.equal(validateGmailTextArguments(args).messages,1);for(const bad of [args.filter(a=>!a.startsWith('--project=')),args.map(a=>a==='--messages=1'?'--messages=2':a),[...args,'--attachments=true'],args.map(a=>a.startsWith('--start=')?'--start=2026-02-30':a)])assert.throws(()=>validateGmailTextArguments(bad));
});
test('private text server requires a one-use launch cookie, matching host and active session; expiry clears access',async t=>{
 let clock=1000,active=true,consumed=0;const server=makeGmailTextPreviewServer({root,preview:{text:'PRIVATE FICTIONAL BODY',plainTextAvailable:true},expiresAt:100000,confirmCurrent:async()=>active,ticket:'fictional-once',consumeTicket:async()=>consumed++,now:()=>clock});await new Promise(yes=>server.listen(0,'127.0.0.1',yes));t.after(()=>new Promise(yes=>server.close(yes)));const port=server.address().port;
 assert.equal((await call(port,'/auth/email-text/data')).status,401);assert.equal((await call(port,'/start/fictional-once',{host:'attacker.test'})).status,403);assert.equal((await call(port,'/auth/email-text/data',{},'POST')).status,403);
 const launch=await call(port,'/start/fictional-once');assert.equal(launch.status,303);assert.equal(consumed,1);assert.match(launch.headers['set-cookie'][0],/HttpOnly; SameSite=Strict/);assert.equal((await call(port,'/start/fictional-once')).status,401);const cookie=launch.headers['set-cookie'][0].split(';')[0];const data=await call(port,'/auth/email-text/data',{cookie});assert.equal(data.status,200);assert.equal(data.headers['cache-control'],'no-store');assert.doesNotMatch(data.body,/PRIVATE FICTIONAL BODY/);assert.match((await call(port,'/auth/email-text/text',{cookie})).body,/PRIVATE FICTIONAL BODY/);
 active=false;assert.equal((await call(port,'/auth/email-text/text',{cookie})).status,401);active=true;assert.equal((await call(port,'/auth/email-text/data',{cookie})).status,401);clock=100001;assert.equal((await call(port,'/auth/email-text/data',{cookie})).status,401);
});

test('an authorized launch refuses a revoked grant and erases the fictional preview',async t=>{
 let checks=0;
 const server=makeGmailTextPreviewServer({root,preview:{text:'Fictional body'},expiresAt:100000,now:()=>1000,ticket:'fictional-revoked',consumeTicket:async()=>{},confirmCurrent:async()=>{
  if(++checks===1)throw Error('Grant revoked');
  return true;
 }});
 await new Promise((yes,no)=>{server.once('error',no);server.listen(0,'127.0.0.1',yes);});
 t.after(()=>new Promise(yes=>server.close(yes)));
 const port=server.address().port;
 const launch=await call(port,'/start/fictional-revoked');
 assert.equal(launch.status,401);
 assert.equal(launch.headers['set-cookie'],undefined);
 assert.equal((await call(port,'/start/fictional-revoked')).status,401);
 assert.equal(checks,1);
});
