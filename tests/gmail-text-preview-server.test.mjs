import test from 'node:test';import assert from 'node:assert/strict';import {execFileSync} from 'node:child_process';import {fileURLToPath} from 'node:url';import {createGmailTextCurrentCheck,makeGmailTextPreviewServer,validateGmailTextArguments} from '../tools/gmail-text-preview-server.mjs';
const root=fileURLToPath(new URL('..',import.meta.url));
function call(server,url,headers={},method='GET'){
 return new Promise(resolve=>{
  const req={url,method,headers:{host:'127.0.0.1:5306',...headers}};
  const res={
   writeHead(status,headers){
    this.status=status;
    this.headers=Object.fromEntries(Object.entries(headers).map(([key,value])=>[key.toLowerCase(),value]));
   },
   end(body){resolve({status:this.status,headers:this.headers,body});},
  };
  server.emit('request',req,res);
 });
}
test('email content preview CLI stays offline unless exact one-message scope is approved',()=>{
 const output=execFileSync(process.execPath,[fileURLToPath(new URL('../tools/gmail-text-preview-server.mjs',import.meta.url))],{encoding:'utf8'});assert.match(output,/PLAN ONLY/);assert.match(output,/no credentials read/);
 const args=['--allow-one-gmail-text-preview','--project=fngauurauwvbawlfzbbe','--saved-count=9','--messages=1','--start=2026-11-01','--end=2026-11-08'];assert.equal(validateGmailTextArguments(args).messages,1);for(const bad of [args.filter(a=>!a.startsWith('--project=')),args.map(a=>a==='--messages=1'?'--messages=2':a),[...args,'--attachments=true'],args.map(a=>a.startsWith('--start=')?'--start=2026-02-30':a)])assert.throws(()=>validateGmailTextArguments(bad));
});
test('private text server requires a one-use launch cookie, matching host and active session; expiry clears access',async t=>{
 let clock=1000,active=true,consumed=0;const server=makeGmailTextPreviewServer({root,preview:{text:'PRIVATE FICTIONAL BODY',plainTextAvailable:true},expiresAt:100000,confirmCurrent:async()=>active,ticket:'fictional-once',consumeTicket:async()=>consumed++,now:()=>clock});t.after(()=>server.emit('close'));
 assert.equal((await call(server,'/auth/email-text/data')).status,401);assert.equal((await call(server,'/start/fictional-once',{host:'attacker.test'})).status,403);assert.equal((await call(server,'/auth/email-text/data',{},'POST')).status,403);
 const launch=await call(server,'/start/fictional-once');assert.equal(launch.status,303);assert.equal(consumed,1);assert.match(launch.headers['set-cookie'],/HttpOnly; SameSite=Strict/);assert.equal((await call(server,'/start/fictional-once')).status,401);const cookie=launch.headers['set-cookie'].split(';')[0];const data=await call(server,'/auth/email-text/data',{cookie});assert.equal(data.status,200);assert.equal(data.headers['cache-control'],'no-store');assert.doesNotMatch(data.body,/PRIVATE FICTIONAL BODY/);assert.match((await call(server,'/auth/email-text/text',{cookie})).body,/PRIVATE FICTIONAL BODY/);
 active=false;assert.equal((await call(server,'/auth/email-text/text',{cookie})).status,401);active=true;assert.equal((await call(server,'/auth/email-text/data',{cookie})).status,401);clock=100001;assert.equal((await call(server,'/auth/email-text/data',{cookie})).status,401);
});

test('an authorized launch refuses a revoked grant and erases the fictional preview',async t=>{
 let checks=0;
 const server=makeGmailTextPreviewServer({root,preview:{text:'Fictional body'},expiresAt:100000,now:()=>1000,ticket:'fictional-revoked',consumeTicket:async()=>{},confirmCurrent:async()=>{
  if(++checks===1)throw Error('Grant revoked');
  return true;
 }});
 t.after(()=>server.emit('close'));
 const launch=await call(server,'/start/fictional-revoked');
 assert.equal(launch.status,401);
 assert.equal(launch.headers['set-cookie'],undefined);
 assert.equal((await call(server,'/start/fictional-revoked')).status,401);
 assert.equal(checks,1);
});

test('the open text route erases its preview when a pause and resume occurs during message verification',async t=>{
 const row={id:'fictional-message'},grant={scope:'fictional-read-only',pauseHistory:'',
  credentials:{refreshToken:'fictional-refresh'},selection:{source:'INBOX'}};
 let current=grant,interrupt=false,retirements=0;
 const confirmCurrent=createGmailTextCurrentCheck({row,grant,confirmSession:async()=>true,
  loadGrant:async()=>current,readMessage:async()=>{
   if(interrupt)current={...grant,pauseHistory:'fictional-resume'};
   return [row];
  }});
 const server=makeGmailTextPreviewServer({root,preview:{text:'Fictional private text'},expiresAt:100000,
  now:()=>1000,ticket:'fictional-pause',consumeTicket:async()=>{},confirmCurrent,onRetire:()=>{retirements++;}});
 t.after(()=>server.emit('close'));
 const launch=await call(server,'/start/fictional-pause');
 assert.equal(launch.status,303);
 const cookie=launch.headers['set-cookie'].split(';')[0];
 interrupt=true;
 const blocked=await call(server,'/auth/email-text/text',{cookie});
 assert.equal(blocked.status,401);
 assert.doesNotMatch(blocked.body,/Fictional private text|fictional-refresh/);
 current=grant;interrupt=false;
 assert.equal((await call(server,'/auth/email-text/text',{cookie})).status,401);
 server.emit('close');
 await Promise.resolve();
 assert.equal(retirements,1);
});

test('session revocation during a saved-message read prevents text from leaving the preview',async t=>{
 const row={id:'fictional-message'};
 const grant={scope:'fictional-read-only',pauseHistory:'',
  credentials:{refreshToken:'fictional-refresh'},selection:{source:'INBOX'}};
 let active=true,revokeOnRead=false;
 const confirmCurrent=createGmailTextCurrentCheck({row,grant,
  confirmSession:async()=>active,loadGrant:async()=>grant,
  readMessage:async()=>{if(revokeOnRead)active=false;return [row];},
 });
 const server=makeGmailTextPreviewServer({root,preview:{text:'Fictional private text'},expiresAt:100000,
  now:()=>1000,ticket:'fictional-session',consumeTicket:async()=>{},confirmCurrent});
 t.after(()=>server.emit('close'));
 const launch=await call(server,'/start/fictional-session');
 assert.equal(launch.status,303);
 const cookie=launch.headers['set-cookie'].split(';')[0];
 revokeOnRead=true;
 const blocked=await call(server,'/auth/email-text/text',{cookie});
 assert.equal(blocked.status,401);
 assert.doesNotMatch(blocked.body,/Fictional private text/);
 active=true;revokeOnRead=false;
 assert.equal((await call(server,'/auth/email-text/data',{cookie})).status,401);
});
