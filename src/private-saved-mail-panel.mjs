import {suggestGmailMessageCategories} from './gmail-message-candidates.mjs';
import {escapeHtml as e} from './core.mjs';
import {newYorkTaskDay} from './private-smart-task.mjs';
export function verifySavedMailView(v,{now=Date.now(),offset=0}={}){const keys=['source','readOnly','snapshot','providerRead','bodyRead','limit','offset','hasMore','browseLimitReached','checkedAt','expiresAt','records'];if(!Number.isFinite(now)||!v||Object.keys(v).sort().join(',')!==keys.sort().join(',')||v.source!=='Saved Gmail copies'||v.readOnly!==true||v.snapshot!==true||v.providerRead!==false||v.bodyRead!==false||v.limit!==5||v.offset!==offset||!Number.isInteger(offset)||offset<0||offset>495||offset%5||typeof v.hasMore!=='boolean'||typeof v.browseLimitReached!=='boolean'||v.hasMore&&(offset===495||v.records?.length!==5)||v.browseLimitReached&&(offset!==495||v.hasMore||v.records?.length!==5)||!Number.isFinite(Date.parse(v.checkedAt))||!Number.isFinite(v.expiresAt)||v.expiresAt<=now||v.expiresAt>now+300000||!Array.isArray(v.records)||v.records.length>5)throw Error('Saved email preview could not be verified.');let last=Infinity;for(const r of v.records){if(!r||Object.keys(r).sort().join(',')!=='receivedAt,savedAt,sender,subject'||typeof r.subject!=='string'||r.subject.length>300||typeof r.sender!=='string'||r.sender.length>500||!Number.isFinite(Date.parse(r.receivedAt))||!Number.isFinite(Date.parse(r.savedAt))||Date.parse(r.receivedAt)>last)throw Error('Saved email preview could not be verified.');last=Date.parse(r.receivedAt);}return v;}

export function savedMailTaskDraft(view,index,{now=Date.now()}={}){verifySavedMailView(view,{now,offset:view?.offset});if(!Number.isInteger(index)||index<0||index>=view.records.length)throw Error('Choose a currently displayed saved email.');const row=view.records[index],subject=row.subject.trim();if(row.subject.includes('\0')||row.sender.includes('\0'))throw Error('This saved metadata cannot be copied into a task.');const title=subject&&subject.length<=140&&!/[\r\n]/.test(subject)?subject:'Follow up on saved email',description='Saved Gmail metadata\nSubject: '+(row.subject||'(No subject)')+'\nSender: '+(row.sender||'(Unavailable)')+'\nReceived: '+row.receivedAt+'\nCopy saved: '+row.savedAt;if(description.length>1000)throw Error('The saved metadata exceeds the task description limit.');
 const categories=suggestGmailMessageCategories({subject}).map(({category})=>category);
 const hint=categories.length?'\nPossible categories from subject: '+categories.join(', ')+'. Confirm before saving.':'';
 return{title,description:description.length+hint.length<=1000?description+hint:description,day:'',section:'Personal Life',priority:'Normal',subtaskText:'',fromSavedMail:true};}
export function pastedMailTaskDraft(subject,text){
 if(typeof subject!=='string'||typeof text!=='string'||subject.length>140||text.length>750||
    /[\u0000-\u001f\u007f]/.test(subject)||text.includes('\0')||!subject.trim()&&!text.trim()){
  throw Error('Enter a subject or a plain-text excerpt within the stated limits.');
 }
 const categories=suggestGmailMessageCategories({subject,text}).map(({category})=>category);
 const hint=categories.length?'\n\nPossible categories: '+categories.join(', ')+'. Confirm before saving.':'';
 return {title:subject.trim()||'Follow up on pasted email',
  description:'Manually pasted email excerpt\n'+text.trim()+hint,day:'',section:'Personal Life',
  priority:'Normal',subtaskText:'',fromPastedMail:true};
}
// Import only a single UTF-8 plain-text message. No HTML or attachments are read.
export function localMailExcerpt(filename,bytes){
 const message=/\.eml$/i.test(filename);
 if((!message&&!/\.txt$/i.test(filename))||bytes.byteLength>(message?16384:3000))throw Error();
 let excerpt=new TextDecoder('utf-8',{fatal:true}).decode(bytes),subject='';
 if(excerpt.includes('\0'))throw Error();
 if(message){
  excerpt=excerpt.replaceAll('\r\n','\n');
  const separator=excerpt.indexOf('\n\n');
  if(separator<1)throw Error();
  const headers=new Map();
  for(const line of excerpt.slice(0,separator).replace(/\n[ \t]+/g,' ').split('\n')){
   const header=/^([A-Za-z0-9-]+):[ \t]*(.*)$/.exec(line);
   if(!header)throw Error();
   const name=header[1].toLowerCase();
   if(!['subject','content-type','content-transfer-encoding','content-disposition'].includes(name))continue;
   if(headers.has(name))throw Error();
   headers.set(name,header[2].trim());
  }
  if(!/^text\/plain(?:;\s*charset\s*=\s*(?:"(?:utf-8|us-ascii)"|utf-8|us-ascii))?$/i.test(headers.get('content-type')??'text/plain')||
     !/^(?:7bit|8bit)$/i.test(headers.get('content-transfer-encoding')??'7bit')||headers.has('content-disposition'))throw Error();
  subject=headers.get('subject')??'';
  if(subject.length>140||/[\u0000-\u001f\u007f]|=\?/.test(subject))throw Error();
  excerpt=excerpt.slice(separator+2).trimEnd();
 }
 if(excerpt.length>750||!excerpt.trim())throw Error();
 return {excerpt,subject};
}
export function createSavedMailPanel({client,clock=Date.now,allowTaskDraft=false,allowDeliveryDraft=false,allowAppointmentDraft=false,onChange=()=>{}}){if(typeof allowTaskDraft!=='boolean')throw Error('Explicit saved-mail task draft scope required.');let disposed=false,busy=false,generation=0,view=null,error='',timer,controller;
 function clear(){generation++;controller?.abort();clearTimeout(timer);view=null;busy=false;error='';onChange();}
 const format=v=>new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',dateStyle:'medium',timeStyle:'short'}).format(new Date(v));
 const panel={clear,countOnOpenPage(day){
  if(disposed||busy||!view||view.expiresAt<=clock())return null;
  return view.records.filter(row=>newYorkTaskDay(Date.parse(row.receivedAt))===day).length;
 },renderWidget(widget,{blocked=false}={}){
 if(disposed)return '';
 if(blocked)return '<p role="status">Another action is in progress. Finish or cancel it before opening saved email.</p>';
 if(widget.filter!=='all')return '<p role="status">Saved email has no verified area categories. Choose All areas to view its metadata.</p>';
 const controls='<a class="btn" href="#private-saved-mail-panel">Saved email controls</a>';
 if(busy)return '<p role="status">Loading saved copies…</p>'+controls;
 if(!view)return '<p role="status">'+e(error||'Saved email has not been opened. Use saved email controls to explicitly view existing copies.')+'</p>'+controls;
 try{verifySavedMailView(view,{now:clock(),offset:view.offset});}catch{return '<p role="status">This saved email page is unavailable or expired. Check saved email controls.</p>'+controls;}
 const rows=view.records.slice(0,widget.limit??6);let html='<p class="tiny muted">Saved Gmail metadata only. Gmail is not checked. This is a limited saved page, not your inbox total or suggested priorities. No message text or attachments.</p>';
 html+='<p>Showing '+rows.length+' of '+view.records.length+' copies on saved page '+(view.offset/5+1)+'.</p>';
 html+=rows.length?'<ul class="item-list">'+rows.map((r,index)=>'<li class="item"><div class="item-main"><strong>'+e(r.subject||'No subject')+'</strong><small>'+e(r.sender||'Sender unavailable')+'</small><small>Received '+e(format(r.receivedAt))+' · Copy saved '+e(format(r.savedAt))+'</small></div>'+(allowTaskDraft?'<button type="button" class="btn btn-small" data-private-mail-task="'+generation+':'+index+'" aria-label="Create task draft from '+e(r.subject||'saved email')+'">Create task draft</button>':'')+'</li>').join('')+'</ul>':'<p>No saved copies on this page.</p>';
 if(view.hasMore||view.browseLimitReached||view.offset>0||rows.length<view.records.length)html+='<p class="tiny muted">Additional saved copies may be outside this widget. Use the original saved email controls to browse.</p>';
 return html+controls;
 },render({blocked=false,allowBillDraft=false,allowReceiptDraft=false,allowApplicationDraft=false}={}){if(disposed)return '';return '<h2>Saved email</h2>'+(allowTaskDraft&&!blocked?'<details><summary>Paste email excerpt</summary><form id="private-pasted-mail-form"><p>Paste only the text you want to include in a draft. Review and approve before saving.</p><label>Subject <input name="mail-subject" maxlength="140"></label><label>Plain-text excerpt <textarea name="mail-excerpt" maxlength="750"></textarea></label><label>Load a plain-text excerpt file <input name="mail-excerpt-file" type="file" accept=".txt,.eml,text/plain,message/rfc822"></label><p data-mail-file-status role="status"></p><button class="btn" type="submit">Prepare task draft</button>'+(allowDeliveryDraft?'<button class="btn" type="submit" value="delivery">Prepare Home delivery draft</button>':'')+(allowAppointmentDraft?'<button class="btn" type="submit" value="appointment">Prepare Calendar appointment draft</button>':'')+(allowBillDraft?'<button class="btn" type="submit" value="bill">Prepare bill draft</button>':'')+(allowReceiptDraft?'<button class="btn" type="submit" value="receipt">Prepare receipt expense draft</button>':'')+(allowApplicationDraft?'<button class="btn" type="submit" value="application">Prepare job application draft</button>':'')+'</form></details>':'')+'<p class="tiny muted">Five saved Gmail copies per page. Pages follow save order; each page is shown by received date. These may be old: Gmail is not checked. Subjects, senders and dates only; no message text or attachments. Times use New York time.</p><button type="button" class="btn" id="private-mail-load" '+(busy||blocked?'disabled':'')+'>View saved email</button> <button type="button" class="btn" id="private-mail-hide" '+(!view&&!busy?'disabled':'')+'>Hide saved email</button><p role="status" tabindex="-1" id="private-mail-status">'+e(busy?'Loading saved copies…':error|| (view?(view.records.length?'Showing saved copies '+(view.offset+1)+'–'+(view.offset+view.records.length)+'.':'No saved copies on this page.'): 'Saved email has not been opened.'))+'</p>'+(view?(view.records.length?'<ul class="item-list">'+view.records.map((r,index)=>'<li class="item'+(allowTaskDraft?' private-mail-task-item':'')+'"><div class="item-main"><strong>'+e(r.subject||'No subject')+'</strong><small>'+e(r.sender||'Sender unavailable')+'</small><small>Received '+e(format(r.receivedAt))+' · Copy saved '+e(format(r.savedAt))+'</small></div>'+(allowTaskDraft?'<button type="button" class="btn btn-small" data-private-mail-task="'+generation+':'+index+'" aria-label="Create task draft from '+e(r.subject||'saved email')+'" '+(busy||blocked?'disabled':'')+'>Create task draft</button>':'')+'</li>').join('')+'</ul>':'<p>No saved Gmail copies are available on this page.</p>')+'<nav class="widget-toolbar" aria-label="Saved email pages"><button type="button" class="btn" id="private-mail-previous" '+(busy||blocked||view.offset===0?'disabled':'')+'>Previous saved copies</button><button type="button" class="btn" id="private-mail-next" '+(busy||blocked||!view.hasMore?'disabled':'')+'>Next saved copies</button></nav><p class="tiny muted">Each page checks current saved copies; changes may move copies between pages.</p>'+(view.browseLimitReached?'<p class="warning">More copies exist. Browsing is limited to the first 500 saved copies.</p>':''):'');},async load(offset=0){if(disposed||busy||!Number.isInteger(offset)||offset<0||offset>495||offset%5)return;clearTimeout(timer);controller?.abort();controller=new AbortController();const n=++generation;view=null;busy=true;error='';onChange();try{const result=await client.readSavedMail({signal:controller.signal,offset});if(disposed||n!==generation)return;verifySavedMailView(result,{now:clock(),offset});view=result;timer=setTimeout(()=>{if(disposed||n!==generation)return;view=null;error='This temporary preview expired. Choose View saved email to check saved copies again.';onChange();},Math.max(1,result.expiresAt-clock()));timer.unref?.();}catch{if(disposed||n!==generation)return;view=null;error='Saved email could not be verified. Nothing was refreshed or changed.';}finally{if(!disposed&&n===generation){busy=false;onChange();}}},taskDraft(token){if(!allowTaskDraft||disposed||busy||!view||typeof token!=='string'||!/^\d+:[0-4]$/.test(token))throw Error('Open a fresh saved email page before preparing a task.');const [n,index]=token.split(':').map(Number);if(n!==generation)throw Error('This saved email page changed. Choose the current copy.');return savedMailTaskDraft(view,index,{now:clock()});},page(delta){if(disposed||busy||!view||view.expiresAt<=clock()||![-1,1].includes(delta)||delta===1&&!view.hasMore||delta===-1&&view.offset===0)return;return panel.load(view.offset+delta*5);},dispose(){clear();disposed=true;}};return panel;
}
