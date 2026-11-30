import test from 'node:test';import assert from 'node:assert/strict';import {privateSavedMail} from '../server/private-saved-mail.mjs';import {savedMailTaskDraft,pastedMailTaskDraft,localMailExcerpt,verifySavedMailView,createSavedMailPanel} from '../src/private-saved-mail-panel.mjs';import {createDevApi} from '../src/dev-api.mjs';
const owner='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',id='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',now=Date.parse('2026-11-12T18:00:00Z');
export const mailRow=()=>({id,owner_id:owner,household_id:null,visibility:'private',section:'Personal Life',item_type:'provider_email',origin:'google_readonly',deleted_at:null,created_at:'2026-11-07T18:00:00Z',provider:'gmail',fictional:false,subject:'Fictional <script> subject',sender:'Fictional sender <sender@example.test>',received_at:'2026-11-06T15:00:00Z'});
const view=()=>privateSavedMail([mailRow()],owner,{now});
test('saved mail model exposes only bounded metadata, keeps source IDs server-side and accepts no foreign scope',()=>{const v=view();assert.equal(verifySavedMailView(v,{now}),v);assert.deepEqual(Object.keys(v.records[0]).sort(),['receivedAt','savedAt','sender','subject']);assert.doesNotMatch(JSON.stringify(v),/owner_id|bbbbbbbb|connectionId/);for(const patch of [{owner_id:id},{household_id:id},{visibility:'household'},{fictional:true},{origin:'google_import_qa'},{item_type:'provider_event'},{deleted_at:'2026-11-01'},{body:'PRIVATE_BODY'},{received_at:'invalid'}])assert.throws(()=>privateSavedMail([{...mailRow(),...patch}],owner,{now}));assert.throws(()=>privateSavedMail([mailRow(),mailRow()],owner,{now}));assert.throws(()=>privateSavedMail(Array.from({length:7},()=>mailRow()),owner,{now}));});
test('saved mail API projection excludes message text, attachments, source tokens and unrelated record types',async()=>{let query;const api=createDevApi({supabaseUrl:'https://devproject12345.supabase.co',projectRef:'devproject12345',publishableKey:'sb_publishable_fictional_key'},async(input,options)=>{query=new URL(input);assert.equal(options.method,undefined);assert.equal(options.body,undefined);return{ok:true,text:async()=>JSON.stringify([mailRow()])};});await api.listSavedMailMetadata('fictional-token',owner);const select=query.searchParams.get('select');assert.equal(query.searchParams.get('item_type'),'eq.provider_email');assert.equal(query.searchParams.get('owner_id'),'eq.'+owner);assert.equal(query.searchParams.get('payload->>provider'),'eq.gmail');assert.equal(query.searchParams.get('payload->>fictional'),'eq.false');assert.equal(query.searchParams.get('limit'),'6');assert.equal(query.searchParams.get('order'),'created_at.desc,id.asc');assert.doesNotMatch(select,/body|attachment|connectionId|token|\*/i);assert.ok(!select.split(',').includes('payload'));assert.match(select,/subject:payload->content->>subject/);await assert.rejects(api.listSavedMailMetadata('fictional-token','invalid'));});
test('mail panel reads only on demand, escapes metadata, and hides without background refresh',async t=>{let reads=0;const panel=createSavedMailPanel({clock:()=>now,client:{readSavedMail:async()=>{reads++;return view();}}});t.after(()=>panel.dispose());assert.equal(reads,0);assert.doesNotMatch(panel.render(),/Fictional sender/);await panel.load();assert.equal(reads,1);assert.match(panel.render(),/&lt;script&gt;/);assert.match(panel.render(),/Gmail is not checked/);assert.doesNotMatch(panel.render(),/<script>|mailto:|href=|data-private-note/);panel.clear();assert.doesNotMatch(panel.render(),/Fictional sender/);assert.equal(reads,1);});
test('clearing a pending email read aborts it and suppresses a late private result',async t=>{let release,signal;const panel=createSavedMailPanel({clock:()=>now,client:{readSavedMail:options=>{signal=options.signal;return new Promise(r=>release=r);}}});t.after(()=>panel.dispose());const pending=panel.load();panel.clear();assert.equal(signal.aborted,true);release(view());await pending;assert.doesNotMatch(panel.render(),/Fictional sender/);});
test('mail expiry and malformed responses clear the view rather than leaving stale subjects',async t=>{let reads=0;const panel=createSavedMailPanel({clock:()=>now,client:{readSavedMail:async()=>{reads++;return{...view(),expiresAt:now+5};}}});t.after(()=>panel.dispose());await panel.load();await new Promise(r=>setTimeout(r,15));assert.doesNotMatch(panel.render(),/Fictional sender/);assert.match(panel.render(),/expired/);assert.equal(reads,1);const bad=createSavedMailPanel({clock:()=>now,client:{readSavedMail:async()=>({...view(),records:[{...view().records[0],body:'PRIVATE_BODY'}]})}});t.after(()=>bad.dispose());await bad.load();assert.doesNotMatch(bad.render(),/PRIVATE_BODY|Fictional sender/);assert.match(bad.render(),/could not be verified/);});
test('saved-mail entry remains default-off and explicit launch scope is required',async()=>{const {readFile}=await import('node:fs/promises'),{resolve}=await import('node:path'),{validatePrivatePreviewArguments,makePrivateSessionPreview}=await import('../tools/private-session-preview-server.mjs'),{makePrivateWorkspaceStatic}=await import('../server/private-workspace-static.mjs');assert.throws(()=>makePrivateSessionPreview({fixtures:true,allowSavedMailRead:true}));assert.throws(()=>validatePrivatePreviewArguments(['--fixtures-only','--allow-private-saved-mail-read']));const source=await readFile('tools/Open-Private-Workspace.command','utf8'),block=source.slice(source.indexOf('"$cc_node" tools/'),source.indexOf('cc_result=$?')),flags=[...block.matchAll(/--[a-z0-9-]+(?:=[a-z0-9]+)?/g)].map(m=>m[0]).filter(v=>!['--enable-private-calendar-on-open','--calendar-reader','--allow-private-saved-mail-read'].includes(v));assert.equal(validatePrivatePreviewArguments(flags).allowSavedMailRead,undefined);assert.equal(validatePrivatePreviewArguments([...flags,'--allow-private-saved-mail-read']).allowSavedMailRead,true);async function config(on){const serve=makePrivateWorkspaceStatic({root:resolve('.'),origin:'http://127.0.0.1:5312',allowSavedMailRead:on}),res={writeHead(){return this;},end(b){this.body=b;}};await serve({url:'/dev-config.json',method:'GET',headers:{host:'127.0.0.1:5312'}},res);return JSON.parse(res.body);}assert.equal((await config(false)).privateSavedMail,undefined);assert.equal((await config(true)).privateSavedMail,true);});

test('complete private preview forwards saved-mail approval to its served browser configuration',async t=>{const {makePrivateSessionPreview}=await import('../tools/private-session-preview-server.mjs'),app=makePrivateSessionPreview({fixtures:true,serveWorkspace:true,allowBriefRead:true,allowSavedMailRead:true});t.after(()=>app.dispose());const res={writeHead(status){this.status=status;return this;},end(body){this.body=body;}};await app.server.listeners('request')[0]({url:'/dev-config.json',method:'GET',headers:{host:'127.0.0.1:5312'}},res);assert.equal(res.status,200);assert.equal(JSON.parse(res.body).privateSavedMail,true);});
const pageRows=()=>Array.from({length:9},(_,i)=>({...mailRow(),id:'bbbbbbbb-bbbb-4bbb-8bbb-'+String(i+1).padStart(12,'0'),subject:'Fictional saved copy '+(i+1),received_at:new Date(now-i*86400000).toISOString()}));
test('mail pages validate a lookahead row without leaking it and expose an honest browse cap',()=>{const rows=pageRows(),first=privateSavedMail(rows.slice(0,6),owner,{now});assert.equal(first.records.length,5);assert.equal(first.hasMore,true);assert.equal(first.offset,0);assert.doesNotMatch(JSON.stringify(first),/Fictional saved copy 6/);const next=privateSavedMail(rows.slice(5),owner,{now,offset:5});assert.equal(next.records.length,4);assert.equal(next.hasMore,false);verifySavedMailView(next,{now,offset:5});assert.throws(()=>verifySavedMailView(next,{now}));const capped=privateSavedMail(rows.slice(0,6),owner,{now,offset:495});assert.equal(capped.hasMore,false);assert.equal(capped.browseLimitReached,true);assert.throws(()=>privateSavedMail(rows.slice(0,6),owner,{now,offset:500}));assert.throws(()=>privateSavedMail([...rows.slice(0,5),{...rows[5],owner_id:id}],owner,{now}));});
test('manual email paging moves by five, respects boundaries and clears old subjects while awaiting a page',async t=>{const calls=[],rows=pageRows(),panel=createSavedMailPanel({clock:()=>now,client:{readSavedMail:async({offset})=>{calls.push(offset);return privateSavedMail(rows.slice(offset,offset+6),owner,{now,offset});}}});t.after(()=>panel.dispose());await panel.page(1);assert.deepEqual(calls,[]);await panel.load();assert.match(panel.render(),/Showing saved copies 1–5/);await panel.page(1);assert.match(panel.render(),/Showing saved copies 6–9/);await panel.page(1);assert.deepEqual(calls,[0,5]);await panel.page(-1);assert.deepEqual(calls,[0,5,0]);panel.clear();assert.doesNotMatch(panel.render(),/Fictional saved copy/);await panel.page(-1);assert.equal(calls.length,3);});
test('saved mail API bounds offsets before any request and uses one lookahead row per page',async()=>{let calls=0;const api=createDevApi({supabaseUrl:'https://devproject12345.supabase.co',projectRef:'devproject12345',publishableKey:'sb_publishable_fictional_key'},async input=>{calls++;const q=new URL(input).searchParams;assert.equal(q.get('offset'),'5');assert.equal(q.get('limit'),'6');return{ok:true,text:async()=>'[]'};});for(const offset of [-5,1,500,null,'5',Infinity])await assert.rejects(api.listSavedMailMetadata('fictional-token',owner,{offset}));assert.equal(calls,0);await api.listSavedMailMetadata('fictional-token',owner,{offset:5});assert.equal(calls,1);});

test('saved-email task drafts use only displayed metadata, never infer deadlines, and preserve long subjects in description',()=>{const v=view(),before=structuredClone(v),draft=savedMailTaskDraft(v,0,{now});assert.equal(draft.title,v.records[0].subject);assert.equal(draft.day,'');assert.equal(draft.priority,'Normal');assert.equal(draft.section,'Personal Life');assert.match(draft.description,/Fictional sender/);assert.match(draft.description,/Copy saved:/);assert.deepEqual(v,before);assert.deepEqual(Object.keys(draft).sort(),['day','description','fromSavedMail','priority','section','subtaskText','title']);const long={...v,records:[{...v.records[0],subject:'x'.repeat(300),sender:'y'.repeat(500)}]},copy=savedMailTaskDraft(long,0,{now});assert.equal(copy.title,'Follow up on saved email');assert.ok(copy.description.includes('x'.repeat(300)));assert.ok(copy.description.includes('y'.repeat(500)));assert.ok(copy.description.length<=1000);assert.throws(()=>savedMailTaskDraft({...v,expiresAt:now},0,{now}));assert.throws(()=>savedMailTaskDraft(v,5,{now}));});
test('email task handles are local to one fresh page and never perform a read or save',async t=>{const panel=createSavedMailPanel({clock:()=>now,allowTaskDraft:true,client:{readSavedMail:async()=>view()}});t.after(()=>panel.dispose());await panel.load();const token=/data-private-mail-task="([^"]+)"/.exec(panel.render())[1],draft=panel.taskDraft(token);assert.equal(draft.fromSavedMail,true);panel.clear();assert.throws(()=>panel.taskDraft(token));await panel.load();assert.throws(()=>panel.taskDraft(token));const off=createSavedMailPanel({clock:()=>now,client:{readSavedMail:async()=>view()}});t.after(()=>off.dispose());await off.load();assert.doesNotMatch(off.render(),/data-private-mail-task/);assert.throws(()=>off.taskDraft(token));});

test('saved email task controls wrap below long metadata and disable during another draft',async t=>{const panel=createSavedMailPanel({clock:()=>now,allowTaskDraft:true,client:{readSavedMail:async()=>({...view(),records:[{...view().records[0],subject:'x'.repeat(300),sender:'y'.repeat(500)}]})}});t.after(()=>panel.dispose());await panel.load();assert.match(panel.render(),/class="item private-mail-task-item"/);assert.match(panel.render({blocked:true}),/data-private-mail-task="[^" ]+"[^>]+disabled/);assert.match(panel.render(),/aria-label="Create task draft from x/);});

test('email widget copies share only explicitly opened metadata and original draft tokens with independent limits',async t=>{
 let reads=0;const panel=createSavedMailPanel({clock:()=>now,allowTaskDraft:true,client:{readSavedMail:async()=>{reads++;return view();}}});t.after(()=>panel.dispose());const widget={filter:'all',limit:2};assert.match(panel.renderWidget(widget),/has not been opened/);assert.equal(reads,0);await panel.load();const first=panel.renderWidget(widget),second=panel.renderWidget({...widget,limit:4});assert.equal(reads,1);assert.match(first,/limited saved page, not your inbox total/);assert.match(first,/Fictional &lt;script&gt; subject/);assert.doesNotMatch(first,/id=|<script>|mailto:/);const token=first.match(/data-private-mail-task="([^"]+)"/)[1];assert.equal(second.match(/data-private-mail-task="([^"]+)"/)[1],token);assert.equal(panel.taskDraft(token).title,'Fictional <script> subject');assert.doesNotMatch(panel.renderWidget({...widget,filter:'Work'}),/Fictional|data-private-mail-task/);assert.doesNotMatch(panel.renderWidget(widget,{blocked:true}),/Fictional|data-private-mail-task/);panel.clear();assert.doesNotMatch(panel.renderWidget(widget),/Fictional|data-private-mail-task/);assert.throws(()=>panel.taskDraft(token));assert.equal(reads,1);
});

test('email widget expiry loading and failures never retain metadata actions or fabricate an empty inbox',async t=>{
 t.mock.timers.enable({apis:['setTimeout']});let instant=now,release;const panel=createSavedMailPanel({clock:()=>instant,client:{readSavedMail:()=>new Promise(r=>release=r)}});t.after(()=>panel.dispose());const widget={filter:'all',limit:2},pending=panel.load();assert.match(panel.renderWidget(widget),/Loading saved copies/);release(view());await pending;assert.match(panel.renderWidget(widget),/Fictional/);instant+=300001;t.mock.timers.tick(300001);const expired=panel.renderWidget(widget);assert.match(expired,/expired/);assert.doesNotMatch(expired,/Fictional|No saved copies|data-private-mail-task/);
});

test('the Brief can count only the current opened saved email page by New York received date',async t=>{
 let clock=now;
 const fixture=view();
 fixture.records=[
  {subject:'First fictional copy',sender:'test@example.test',receivedAt:'2026-11-12T05:00:00Z',savedAt:'2026-11-12T06:00:00Z'},
  {subject:'Prior New York day',sender:'test@example.test',receivedAt:'2026-11-12T04:59:59Z',savedAt:'2026-11-12T06:00:00Z'},
 ];
 const panel=createSavedMailPanel({clock:()=>clock,client:{readSavedMail:async()=>fixture}});
 t.after(()=>panel.dispose());
 assert.equal(panel.countOnOpenPage('2026-11-12'),null);
 await panel.load();
 assert.equal(panel.countOnOpenPage('2026-11-12'),1);
 assert.equal(panel.countOnOpenPage('2026-11-11'),1);
 assert.equal(panel.countOnOpenPage('2026-11-10'),0);
 clock=fixture.expiresAt;
 assert.equal(panel.countOnOpenPage('2026-11-12'),null);
});

test('an explicit email task draft labels possible subject categories without assigning a date',()=>{
 const source=view();
 source.records[0].subject='Invoice and interview invitation';
 const draft=savedMailTaskDraft(source,0,{now});
 assert.equal(draft.day,'');
 assert.equal(draft.priority,'Normal');
 assert.match(draft.description,/Possible categories from subject: Bill, Application\. Confirm before saving\./);
 assert.equal(source.records[0].subject,'Invoice and interview invitation');
});

test('manual excerpts create bounded undated drafts with reviewable clues and literal text',()=>{
 const draft=pastedMailTaskDraft('Fictional notice','Invoice due. <script>fictional</script>');
 assert.equal(draft.day,'');
 assert.equal(draft.fromPastedMail,true);
 assert.match(draft.description,/<script>fictional<\/script>/);
 assert.match(draft.description,/Possible categories: Bill/);
 assert.throws(()=>pastedMailTaskDraft(' ',' '),/plain-text excerpt/);
 assert.throws(()=>pastedMailTaskDraft('Subject','x'.repeat(751)),/plain-text excerpt/);
});


test('local email import reads a folded plain-text subject and rejects unsupported mail structures',()=>{
 const parse=(headers,body='Fictional body')=>localMailExcerpt('fixture.eml',Buffer.from(headers+'\r\n\r\n'+body));
 assert.deepEqual(parse('Subject: Fictional\r\n follow-up\r\nContent-Type: text/plain; charset="UTF-8"','Fictional café\r\n'),
  {subject:'Fictional follow-up',excerpt:'Fictional café'});
 for(const headers of [
  'Content-Type: text/html',
  'Content-Type: multipart/alternative; boundary=example',
  'Content-Type: message/rfc822',
  'Content-Type: text/plain\r\nContent-Disposition: attachment',
  'Content-Type: text/plain\r\nContent-Transfer-Encoding: base64',
  'Content-Type: text/plain\r\nContent-Transfer-Encoding: quoted-printable',
  'Subject: Fictional first\r\nSubject: Fictional second',
  'Subject: =?utf-8?B?Zm9v?='
 ])assert.throws(()=>parse(headers),headers);
 assert.throws(()=>parse('Subject: Fictional','x'.repeat(751)));
 assert.throws(()=>localMailExcerpt('fixture.eml',Buffer.alloc(16385)));
});
