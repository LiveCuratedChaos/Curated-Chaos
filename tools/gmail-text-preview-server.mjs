// One explicitly approved saved-message content read. Offline by default; no database/provider writes.
import {createServer} from 'node:http';import {readFile,writeFile,mkdtemp,unlink} from 'node:fs/promises';import {join,resolve} from 'node:path';import {fileURLToPath} from 'node:url';import {randomBytes} from 'node:crypto';
import {OAuth2Client} from 'google-auth-library';import {assertDevTarget,loadLocalConfig} from './dev-env.mjs';import {createDevApi} from '../src/dev-api.mjs';import {createLocalProviderStore} from '../server/local-provider-store.mjs';import {createDevProviderRepository} from '../server/dev-provider-repository.mjs';import {savedProviderRecords} from '../server/saved-provider-records.mjs';import {validateGoogleSourceSelection} from '../server/google-source-selection.mjs';import {GMAIL_READ_SCOPE} from '../server/gmail.mjs';import {readOneGmailTextPreview} from '../server/gmail-text-preview.mjs';import {stableStringify} from '../server/stable-json.mjs';
const origin='http://127.0.0.1:5306';
export function validateGmailTextArguments(argv){
 if(!argv.includes('--allow-one-gmail-text-preview'))return null;
 if(argv.some(a=>!/^--(?:allow-one-gmail-text-preview$|(?:project|saved-count|messages|start|end)=)/.test(a)))throw Error('Unexpected preview option.');
 const get=name=>{const values=argv.filter(a=>a.startsWith('--'+name+'='));if(values.length!==1)throw Error('Exact preview scope required.');return values[0].slice(name.length+3);};
 const project=get('project'),savedCount=Number(get('saved-count')),messages=Number(get('messages')),selection=validateGoogleSourceSelection('gmail',{source:'INBOX',startDate:get('start'),endDate:get('end')});
 if(!/^[a-z0-9]{10,32}$/.test(project)||savedCount!==9||messages!==1)throw Error('Only one of the nine original saved messages may be previewed.');return{project,savedCount,messages,selection};
}
export function makeGmailTextPreviewServer({root,preview,expiresAt,confirmCurrent,ticket,consumeTicket,onRetire=()=>{},now=()=>Date.now()}){
 let content=preview,launchTicket=ticket,cookie=null,retired=false;
 const erase=()=>{
  content=null;launchTicket=null;cookie=null;
  if(retired)return;
  retired=true;
  void Promise.resolve().then(onRetire).catch(()=>{});
 };
 async function stillCurrent(){
  try{if(await confirmCurrent()&&content&&now()<expiresAt)return true;}catch{}
  erase();return false;
 }
 function send(res,status,data,type='application/json',headers={}){res.writeHead(status,{'Content-Type':type,'Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",...headers});res.end(typeof data==='string'?data:JSON.stringify(data));}
 const server=createServer(async(req,res)=>{try{
  if(req.method!=='GET'||req.headers.host!=='127.0.0.1:5306'){send(res,403,{error:'Private local preview required.'});return;}
  if(now()>=expiresAt||!content){erase();send(res,401,{error:'Preview expired.'});return;}const path=new URL(req.url,origin).pathname;
  if(launchTicket&&path==='/start/'+launchTicket){launchTicket=null;await consumeTicket();if(!await stillCurrent()){send(res,401,{error:'Verified preview session required.'});return;}cookie=randomBytes(32).toString('base64url');send(res,303,'','text/plain',{'Location':'/auth/email-text/','Set-Cookie':'cc_mail_text='+cookie+'; HttpOnly; SameSite=Strict; Path=/auth/email-text; Max-Age=300'});return;}
  if(path==='/src/styles.css'){send(res,200,await readFile(join(root,'src/styles.css'),'utf8'),'text/css');return;}
  if(!cookie||!(req.headers.cookie||'').split(';').some(v=>v.trim()==='cc_mail_text='+cookie)||!await stillCurrent()){send(res,401,{error:'Verified preview session required.'});return;}
  if(path==='/auth/email-text/'){send(res,200,'<!doctype html><html lang="en"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Private email preview · Curated Chaos</title><link rel="stylesheet" href="/src/styles.css"><body data-theme="neutral"><main class="content cc-connections-page"><h1>Private email text preview</h1><div id="mail-text-preview">Loading private preview…</div></main><script type="module" src="/auth/email-text/ui.mjs"></script></body></html>','text/html; charset=utf-8');return;}
  if(path==='/auth/email-text/ui.mjs'){send(res,200,await readFile(join(root,'server/gmail-text-preview-ui.mjs'),'utf8'),'text/javascript');return;}
  if(path==='/auth/email-text/data'){
   const {plainTextAvailable,candidates}=content;
   send(res,200,{plainTextAvailable,candidates,expiresAt});return;
  }
  if(path==='/auth/email-text/text'){
   const {subject,sender,receivedAt,text}=content;
   send(res,200,{subject,sender,receivedAt,text,expiresAt});return;
  }
  send(res,404,{error:'Not found.'});
 }catch{send(res,400,{error:'Private preview unavailable.'});}});
 const timer=setTimeout(erase,Math.max(0,expiresAt-now()));timer.unref();server.on('close',()=>{clearTimeout(timer);erase();});return server;
}
export function createGmailTextCurrentCheck({grant,row,confirmSession,loadGrant,readMessage}){
 const fingerprint=stableStringify(row);
 const sameGrant=async()=>{
  const current=await loadGrant();
  return current.scope===grant.scope&&current.pauseHistory===grant.pauseHistory&&
   current.credentials.refreshToken===grant.credentials.refreshToken&&
   stableStringify(current.selection)===stableStringify(grant.selection);
 };
 return async()=>{
  if(!await confirmSession()||!await sameGrant())return false;
  const current=await readMessage();
  return current.length===1&&stableStringify(current[0])===fingerprint&&
   await sameGrant()&&await confirmSession();
 };
}
export async function startGmailTextPreview(root,approved){
 const config=assertDevTarget(loadLocalConfig(join(root,'.env.local')));if(config.ref!==approved.project)throw Error('Unexpected app project.');const api=createDevApi({supabaseUrl:config.url,projectRef:config.ref,publishableKey:config.publishableKey});
 let signed,launchFile,cleanupPromise;
 function cleanup(){
  cleanupPromise??=Promise.allSettled([
   ...(launchFile?[unlink(launchFile)]:[]),
   ...(signed?.accessToken?[api.signOutLocal(signed.accessToken)]:[]),
  ]);
  return cleanupPromise;
 }
 try{
  signed=await api.signIn(config.users[0].email,config.users[0].password);const user=await api.getUser(signed.accessToken);if(!user?.id)throw Error('Verified app owner required.');
  const ownerId=user.id,actor={accessToken:signed.accessToken},repo=createDevProviderRepository({supabaseUrl:config.url,projectRef:config.ref,publishableKey:config.publishableKey},{expectedProjectRef:approved.project}),stores=await createLocalProviderStore(join(root,'.local/provider-storage'));
  const rows=await repo.listSaved(actor,ownerId);savedProviderRecords(rows,ownerId);
  const selected=rows.filter(r=>r.item_type==='provider_email'&&r.origin==='google_readonly'&&r.payload.fictional===false&&r.payload.content.receivedAt>=approved.selection.timeMin&&r.payload.content.receivedAt<approved.selection.timeMax).sort((a,b)=>Date.parse(b.payload.content.receivedAt)-Date.parse(a.payload.content.receivedAt)||a.id.localeCompare(b.id));
  if(selected.length!==approved.savedCount||new Set(selected.map(r=>r.payload.connectionId)).size!==1)throw Error('Saved message selection changed.');const row=selected[0],connectionId=row.payload.connectionId;
  const connections=(await stores.connectionStore.listOwner(ownerId)).filter(c=>c.connectionId===connectionId&&c.provider==='gmail'&&c.status==='authorized');if(connections.length!==1)throw Error('Original Gmail connection required.');const selectionId=connections[0].sourceSelection?.selectionId;
  const grant=await stores.connectionStore.loadSelected(ownerId,connectionId,selectionId);if(grant.scope!==GMAIL_READ_SCOPE||stableStringify(grant.selection)!==stableStringify(approved.selection))throw Error('Original Inbox selection required.');
  const expiresAt=Math.min(Date.now()+5*60000,signed.expiresAt);
  const confirmSession=async()=>{
   if(Date.now()>=expiresAt)return false;
   const token=signed.accessToken;
   if((await api.getUser(token))?.id!==ownerId)return false;
   return await api.isSessionActive(token)&&Date.now()<expiresAt;
  };
  const confirmCurrent=createGmailTextCurrentCheck({grant,row,confirmSession,
   loadGrant:()=>stores.connectionStore.loadSelected(ownerId,connectionId,selectionId),
   readMessage:()=>repo.readByIds(actor,ownerId,[row.id]),
  });
  const web=JSON.parse(await readFile(join(root,'.local/google-oauth.json'),'utf8')).web;if(web?.project_id!=='curated-chaos-development'||!web.client_id?.endsWith('.apps.googleusercontent.com')||!web.client_secret)throw Error('Original Google development credential required.');const oauth=new OAuth2Client({clientId:web.client_id,clientSecret:web.client_secret});oauth.setCredentials({refresh_token:grant.credentials.refreshToken});if(!await confirmCurrent())throw Error('App session or saved selection changed.');const {token}=await oauth.getAccessToken();
  const preview=await readOneGmailTextPreview({approved:true,ownerId,connectionId,grant:{ownerId,connectionId,provider:'gmail',scopes:[grant.scope]},accessToken:token,savedMessage:{ownerId,connectionId,provider:'gmail',visibility:'private',messageId:row.payload.sourceId,receivedAt:row.payload.content.receivedAt,subject:row.payload.content.subject,sender:row.payload.content.sender,labelIds:['INBOX']},confirmCurrent});
  const directory=await mkdtemp('/private/tmp/curated-mail-text-');
  launchFile=join(directory,'launch-url');
  const ticket=randomBytes(32).toString('base64url');
  await writeFile(launchFile,origin+'/start/'+ticket,{flag:'wx',mode:0o600});
  const server=makeGmailTextPreviewServer({root,preview,expiresAt,confirmCurrent,ticket,
   consumeTicket:()=>unlink(launchFile),onRetire:cleanup});
  await new Promise((resolve,reject)=>{
   server.once('error',error=>{server.close();reject(error);});
   server.listen(5306,'127.0.0.1',resolve);
  });
  return {server,launchFile,expiresAt,plainTextAvailable:preview.plainTextAvailable};
 }catch(error){
  await cleanup();
  throw error;
 }
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{const approved=validateGmailTextArguments(process.argv.slice(2));if(!approved)console.log('PLAN ONLY: no credentials read, network requests or database writes. After explicit message-content approval, preview the single newest of nine original saved Inbox messages with exact project/count/date flags. Message text stays in memory for five minutes, hidden until revealed. No external model, attachment requests, task creation, source edits or content persistence.');else{const result=await startGmailTextPreview(process.cwd(),approved);console.log(JSON.stringify({ready:true,messages:1,plainTextAvailable:result.plainTextAvailable,launchFile:result.launchFile,expiresAt:result.expiresAt,databaseWritten:false}));}}catch(error){const reasons=new Map([['Message preview unavailable.','provider-read-unavailable'],['Message response exceeded limits or could not be verified.','response-limit-or-format'],['Message identity or Inbox membership changed.','saved-message-changed'],['Unsupported message text encoding.','unsupported-text-encoding'],['Message text encoding could not be verified.','unsupported-text-encoding'],['Message structure exceeds preview limits.','structure-limit'],['Message text exceeds preview limits.','text-limit'],['App session or saved selection changed.','session-or-selection-changed']]);console.error('Private Gmail text preview STOPPED ('+(['network-timeout','network-unavailable','http-401','http-403','http-404','http-429','provider-error'].includes(error.safeReason)?error.safeReason:reasons.get(error.message)||'setup-check')+'). No message content or credentials are printed. Nothing was imported.');process.exitCode=1;}
}
