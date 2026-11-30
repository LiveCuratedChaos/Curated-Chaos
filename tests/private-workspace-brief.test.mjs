import {validBriefRoutines} from '../src/dev-brief-model.mjs';
import {withRecordColors} from '../server/private-record-color.mjs';
import test from 'node:test';import assert from 'node:assert/strict';import {privateWorkspaceBrief} from '../server/private-workspace-brief.mjs';import {createDevApi} from '../src/dev-api.mjs';
import {privateWorkspaceSearch} from '../server/private-workspace-search.mjs';
const owner='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',other='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',now=Date.parse('2026-11-09T17:00:00Z'),row=(type,i=1)=>({id:'00000000-0000-4000-8000-'+String(i).padStart(12,'0'),owner_id:owner,household_id:null,visibility:'private',section:type==='note'?'Personal Life':type==='event'?'Calendar':'Home',item_type:type,deleted_at:null,created_at:'2026-11-09T12:00:00Z',payload:{fictional:true,title:'Fictional '+type,day:'2026-11-09',done:false,time:'10:30',body:'PRIVATE_BODY_NOT_FOR_BROWSER',accessToken:'PRIVATE_SECRET_NOT_FOR_BROWSER'}});
test('private brief groups saved records without exposing note bodies, credentials or raw identities',()=>{const overdue={...row('task'),payload:{...row('task').payload,day:'2026-11-08'}},upcoming={...row('task',2),payload:{...row('task',2).payload,day:'2026-11-10'}},result=privateWorkspaceBrief({rows:[overdue,upcoming,row('note',3),row('event',4)],ownerId:owner,now});assert.equal(result.counts.dueTasks,1);assert.equal(result.counts.upcomingTasks,1);assert.equal(result.counts.eventsToday,1);assert.equal(result.counts.notes,1);assert.equal(result.day,'2026-11-09');assert.equal(result.readOnly,true);assert.equal(result.providerRead,false);assert.doesNotMatch(JSON.stringify(result),/PRIVATE_BODY|PRIVATE_SECRET|owner_id|00000000|payload/);});
test('foreign owners, shared/deleted rows, unsupported types and duplicate identities reject the entire brief',()=>{const base=row('task');for(const patch of [{owner_id:other},{household_id:other,visibility:'household'},{deleted_at:'2026-11-09T12:00:00Z'},{item_type:'provider_email'}])assert.throws(()=>privateWorkspaceBrief({rows:[{...base,...patch}],ownerId:owner,now}),/scope/);assert.throws(()=>privateWorkspaceBrief({rows:[base,base],ownerId:owner,now}),/scope/);assert.throws(()=>privateWorkspaceBrief({rows:[],ownerId:'invalid',now}),/scope/);});
test('brief item caps are disclosed in counts and malformed/nonfictional records are counted as omitted',()=>{const rows=Array.from({length:23},(_,i)=>row('task',i+1));rows.push({...row('note',24),payload:{fictional:false,title:'Not supported here'}});const result=privateWorkspaceBrief({rows,ownerId:owner,now});assert.equal(result.dueTasks.length,20);assert.equal(result.counts.dueTasks,23);assert.equal(result.counts.omittedRecords,1);});
test('brief dates follow New York local day around UTC midnight and daylight-saving changes',()=>{const result=privateWorkspaceBrief({rows:[],ownerId:owner,now:Date.parse('2026-11-09T02:00:00Z')});assert.equal(result.day,'2026-11-08');assert.equal(result.timeZone,'America/New_York');});
test('private brief API requests only the six required JSON fields and retains types across keyset pages',async()=>{const calls=[],base=row('task'),project='devproject12345',raw=i=>({...base,id:'00000000-0000-4000-8000-'+String(i).padStart(12,'0'),brief_fictional:true,brief_title:'Fictional task',brief_day:'2026-11-09',brief_done:false,brief_time:null,payload:undefined});const api=createDevApi({supabaseUrl:'https://'+project+'.supabase.co',projectRef:project,publishableKey:'sb_publishable_fictional'},async(url,options)=>{calls.push({url:new URL(url),options});const data=calls.length===1?Array.from({length:100},(_,i)=>raw(i+1)):[raw(101)];return{ok:true,text:async()=>JSON.stringify(data)};});const records=await api.listPrivateBriefRecords('fictional-token',owner);assert.equal(records.length,101);assert.equal(records[0].payload.done,false);assert.equal(records[0].payload.fictional,true);assert.equal(records[0].payload.body,undefined);for(const call of calls){assert.equal(call.options.method,undefined);assert.equal(call.url.searchParams.get('owner_id'),'eq.'+owner);assert.equal(call.url.searchParams.get('deleted_at'),'is.null');assert.equal(call.url.searchParams.get('household_id'),'is.null');const selected=call.url.searchParams.get('select').split(',');assert.ok(selected.includes('brief_title:payload->title'));assert.ok(selected.includes('brief_done:payload->done'));assert.ok(selected.includes('brief_end_time:payload->end_time'));assert.ok(!selected.includes('payload'));assert.ok(!selected.some(field=>field.includes('body')));}assert.equal(calls[1].url.searchParams.get('id'),'gt.'+raw(100).id);});
test('private brief API rejects repeated identities and returns no misleading partial page list',async()=>{const project='devproject12345',api=createDevApi({supabaseUrl:'https://'+project+'.supabase.co',projectRef:project,publishableKey:'sb_publishable_fictional'},async()=>({ok:true,text:async()=>JSON.stringify([row('task'),row('task')])}));await assert.rejects(api.listPrivateBriefRecords('fictional-token',owner),/pagination/);await assert.rejects(api.listPrivateBriefRecords('fictional-token','invalid'),/Verified/);});

test('selected-note API projects only note text and scope metadata with exact owner/private guards',async()=>{let called;const project='devproject12345',api=createDevApi({supabaseUrl:'https://'+project+'.supabase.co',projectRef:project,publishableKey:'sb_publishable_fictional'},async(url,options)=>{called={url:new URL(url),options};return{ok:true,text:async()=>JSON.stringify([{id:other,note_fictional:true,note_title:'Fictional',note_body:'Private text'}])};});const rows=await api.getPrivateNote('fictional-token',other,owner);assert.equal(rows[0].payload.body,'Private text');assert.equal(called.options.method,undefined);for(const [key,value]of Object.entries({id:'eq.'+other,owner_id:'eq.'+owner,household_id:'is.null',visibility:'eq.private',deleted_at:'is.null',item_type:'eq.note',section:'eq.Personal Life',limit:'2'}))assert.equal(called.url.searchParams.get(key),value);assert.ok(called.url.searchParams.get('select').includes('note_body:payload->body'));assert.ok(!called.url.searchParams.get('select').split(',').includes('payload'));await assert.rejects(api.getPrivateNote('fixture','invalid',owner));});

test('reviewed-note API uses owner/private/version guarded PATCH with payload-only updates',async()=>{const calls=[],project='devproject12345',api=createDevApi({supabaseUrl:'https://'+project+'.supabase.co',projectRef:project,publishableKey:'sb_publishable_fictional'},async(url,options)=>{calls.push({url:new URL(url),options});return{ok:true,text:async()=>JSON.stringify([])};});await api.getPrivateNoteForEdit('fixture-token',other,owner);await api.updatePrivateNote('fixture-token',{id:other,version:7},owner,{fictional:true,title:'Fictional',body:'Text',extension:'preserved'});const read=calls[0],write=calls[1];assert.equal(read.url.searchParams.get('select'),'*');assert.equal(read.url.searchParams.get('id'),'eq.'+other);assert.equal(write.options.method,'PATCH');assert.equal(write.url.searchParams.get('owner_id'),'eq.'+owner);assert.equal(write.url.searchParams.get('version'),'eq.7');assert.equal(write.url.searchParams.get('household_id'),'is.null');assert.equal(write.url.searchParams.get('visibility'),'eq.private');assert.equal(write.url.searchParams.get('deleted_at'),'is.null');assert.equal(write.url.searchParams.get('item_type'),'eq.note');assert.equal(write.url.searchParams.get('section'),'eq.Personal Life');assert.deepEqual(Object.keys(JSON.parse(write.options.body)),['payload']);await assert.rejects(async()=>api.updatePrivateNote('fixture',{id:other,version:0},owner,{}));});

test('task-edit API patches only payload/section behind owner/private/version guards',async()=>{let call;const project='devproject12345',api=createDevApi({supabaseUrl:'https://'+project+'.supabase.co',projectRef:project,publishableKey:'sb_publishable_fictional'},async(url,options)=>{call={url:new URL(url),options};return{ok:true,text:async()=>JSON.stringify([])};});await api.updatePrivateTask('fictional-token',{id:other,version:3},owner,{fictional:true,title:'Fictional',day:'2026-11-10',done:false,subtasks:[]},'Work');assert.equal(call.options.method,'PATCH');assert.deepEqual(Object.keys(JSON.parse(call.options.body)).sort(),['payload','section']);for(const [key,value]of Object.entries({id:'eq.'+other,owner_id:'eq.'+owner,version:'eq.3',visibility:'eq.private',household_id:'is.null',deleted_at:'is.null',item_type:'eq.task'}))assert.equal(call.url.searchParams.get(key),value);await assert.rejects(async()=>api.updatePrivateTask('fixture',{id:other,version:3},owner,{},'Finances'));});

test('upcoming events exclude today/past, sort by date and time, and expose only title/date/time',()=>{const event=(id,day,time)=>({...row('event',id),payload:{...row('event',id).payload,title:'Fictional future '+id,day,time}}),result=privateWorkspaceBrief({rows:[event(1,'2026-11-11','09:00'),event(2,'2026-11-10','15:00'),event(3,'2026-11-10','08:00'),event(4,'2026-11-09','12:00'),event(5,'2026-11-08','12:00')],ownerId:owner,now});assert.equal(result.counts.upcomingEvents,3);assert.equal(result.counts.eventsToday,1);assert.deepEqual(result.upcomingEvents.map(event=>event.title),['Fictional future 3','Fictional future 2','Fictional future 1']);for(const item of result.upcomingEvents)assert.deepEqual(Object.keys(item).sort(),['day','time','title']);assert.doesNotMatch(JSON.stringify(result.upcomingEvents),/PRIVATE_BODY|PRIVATE_SECRET|owner_id|payload|00000000/);});
test('upcoming event cap preserves full count and changes grouping at New York midnight',()=>{const rows=Array.from({length:23},(_,i)=>({...row('event',i+1),payload:{...row('event',i+1).payload,day:'2026-11-09'}}));const before=privateWorkspaceBrief({rows,ownerId:owner,now:Date.parse('2026-11-09T04:59:59Z')}),after=privateWorkspaceBrief({rows,ownerId:owner,now:Date.parse('2026-11-09T05:00:00Z')});assert.equal(before.counts.upcomingEvents,23);assert.equal(before.upcomingEvents.length,20);assert.equal(before.counts.eventsToday,0);assert.equal(after.counts.upcomingEvents,0);assert.deepEqual(after.upcomingEvents,[]);assert.equal(after.counts.eventsToday,23);});

test('completed task section is newest task date first, capped with full count and never receives write handles',()=>{let actions=0;const rows=Array.from({length:23},(_,i)=>({...row('task',i+1),version:1,payload:{...row('task',i+1).payload,done:true,day:i===0?'2026-11-10':'2026-11-09'}}));const result=privateWorkspaceBrief({rows,ownerId:owner,now,taskAction:()=>{actions++;return{editToken:'never'};}});assert.equal(result.counts.completedTasks,23);assert.equal(result.completedTasks.length,20);assert.equal(result.completedTasks[0].day,'2026-11-10');assert.equal(result.counts.dueTasks,0);assert.equal(result.counts.upcomingTasks,0);assert.equal(actions,0);for(const task of result.completedTasks)assert.deepEqual(Object.keys(task).sort(),['day','section','title']);assert.doesNotMatch(JSON.stringify(result.completedTasks),/PRIVATE_BODY|PRIVATE_SECRET|owner_id|payload|editToken|completionToken/);});

test('reopening API changes only payload with exact owner/private/version guard and requires a completed snapshot',async()=>{let call;const project='devproject12345',api=createDevApi({supabaseUrl:'https://'+project+'.supabase.co',projectRef:project,publishableKey:'sb_publishable_fictional'},async(url,options)=>{call={url:new URL(url),options};return{ok:true,text:async()=>JSON.stringify([])};});await api.reopenPrivateTask('fictional-token',{id:other,version:4,payload:{done:true}},owner,{fictional:true,title:'Fictional',done:false});assert.equal(call.options.method,'PATCH');assert.deepEqual(Object.keys(JSON.parse(call.options.body)),['payload']);for(const [key,value]of Object.entries({id:'eq.'+other,owner_id:'eq.'+owner,version:'eq.4',visibility:'eq.private',household_id:'is.null',deleted_at:'is.null',item_type:'eq.task'}))assert.equal(call.url.searchParams.get(key),value);assert.throws(()=>api.reopenPrivateTask('fixture',{id:other,version:4,payload:{done:false}},owner,{done:false}));assert.throws(()=>api.reopenPrivateTask('fixture',{id:other,version:4,payload:{done:true}},owner,{done:true}));});

test('created-event reread is scoped to exact owner, Calendar section, private undeleted event and bounded identity',async()=>{let called;const project='devproject12345',api=createDevApi({supabaseUrl:'https://'+project+'.supabase.co',projectRef:project,publishableKey:'sb_publishable_fictional'},async(url,options)=>{called={url:new URL(url),options};return{ok:true,text:async()=>JSON.stringify([])};});await api.getPrivateEvent('fictional-token',other,owner);for(const[key,value]of Object.entries({id:'eq.'+other,owner_id:'eq.'+owner,visibility:'eq.private',household_id:'is.null',deleted_at:'is.null',item_type:'eq.event',section:'eq.Calendar',limit:'2'}))assert.equal(called.url.searchParams.get(key),value);assert.equal(called.options.method,undefined);await assert.rejects(api.getPrivateEvent('fixture','invalid',owner));});

test('event edit API patches payload only behind exact owner/private/Calendar/version guards',async()=>{let called;const project='devproject12345',api=createDevApi({supabaseUrl:'https://'+project+'.supabase.co',projectRef:project,publishableKey:'sb_publishable_fictional'},async(url,options)=>{called={url:new URL(url),options};return{ok:true,text:async()=>JSON.stringify([])};});await api.updatePrivateEvent('fictional',{id:other,version:3},owner,{title:'Fictional',day:'2026-11-09',time:'10:00'});assert.equal(called.options.method,'PATCH');assert.deepEqual(Object.keys(JSON.parse(called.options.body)),['payload']);for(const[key,value]of Object.entries({id:'eq.'+other,owner_id:'eq.'+owner,version:'eq.3',visibility:'eq.private',household_id:'is.null',deleted_at:'is.null',item_type:'eq.event',section:'eq.Calendar'}))assert.equal(called.url.searchParams.get(key),value);});

test('event durations are minimized and invalid end values are labeled without leaking raw data',()=>{for(const end of [undefined,null,'','11:30','10:30','09:30','25:00',7,'PRIVATE_INVALID_END']){const event=row('event'),payload={...event.payload,end_time:end},result=privateWorkspaceBrief({rows:[{...event,payload}],ownerId:owner,now}),view=result.eventsToday[0];assert.equal(view.time,'10:30');if(end==='11:30'){assert.equal(view.endTime,'11:30');assert.equal(view.endTimeUnavailable,undefined);}else if(end==null||end===''){assert.equal(view.endTime,undefined);assert.equal(view.endTimeUnavailable,undefined);}else{assert.equal(view.endTime,undefined);assert.equal(view.endTimeUnavailable,true);}assert.doesNotMatch(JSON.stringify(view),/PRIVATE_|payload|owner_id/);}});
test('minimal record projection maps end time only for event rows, never as an extra task field',async()=>{const project='devproject12345',api=createDevApi({supabaseUrl:'https://'+project+'.supabase.co',projectRef:project,publishableKey:'sb_publishable_fictional'},async()=>({ok:true,text:async()=>JSON.stringify(['event','task'].map((type,index)=>({...row(type,index+1),payload:undefined,brief_fictional:true,brief_title:'Fictional',brief_day:'2026-11-09',brief_done:false,brief_time:'09:30',brief_end_time:index===0?'10:30':'PRIVATE_NON_EVENT_END'})))}));const records=await api.listPrivateBriefRecords('fictional',owner);assert.equal(records[0].payload.end_time,'10:30');assert.equal(Object.hasOwn(records[1].payload,'end_time'),false);assert.doesNotMatch(JSON.stringify(records),/PRIVATE_NON_EVENT_END/);});

test('all-day schedule metadata is date-based, sanitized and opt-in at the API boundary',async()=>{let requested;const rows=['event','note','task'].map((type,i)=>({...row(type,i+1),brief_fictional:true,brief_title:'Fictional '+type,brief_day:'2026-11-09',brief_time:'00:00',brief_done:false,brief_all_day:true}));const fetcher=async url=>{requested=new URL(url);return{ok:true,text:async()=>JSON.stringify(rows)};};const config={supabaseUrl:'https://devproject123.supabase.co',projectRef:'devproject123',publishableKey:'sb_publishable_fixture'},api=createDevApi(config,fetcher,{includeAllDay:true}),projected=await api.listPrivateBriefRecords('fixture',owner);assert.match(requested.searchParams.get('select'),/brief_all_day:payload->all_day/);assert.equal(projected[0].payload.all_day,true);assert.equal(projected[1].payload.all_day,undefined);assert.equal(projected[2].payload.all_day,undefined);const brief=privateWorkspaceBrief({rows:[projected[0]],ownerId:owner,now});assert.equal(brief.eventsToday[0].allDay,true);assert.equal(brief.eventsToday[0].time,'00:00');assert.equal(brief.day,'2026-11-09');const off=createDevApi(config,fetcher);await off.listPrivateBriefRecords('fixture',owner);assert.doesNotMatch(requested.searchParams.get('select'),/brief_all_day/);});

test('ongoing timed/all-day spans appear today with original start date; midnight-finished events do not',()=>{const event=(i,patch)=>({...row('event',i),payload:{...row('event',i).payload,day:'2026-11-08',time:'23:00',end_day:'2026-11-09',end_time:'01:00',...patch}});const result=privateWorkspaceBrief({rows:[event(1,{}),event(2,{end_time:'00:00'}),event(3,{time:'00:00',all_day:true,end_time:'',end_day:'2026-11-10'})],ownerId:owner,now});assert.equal(result.counts.eventsToday,2);assert.equal(result.eventsToday[0].day,'2026-11-08');assert.equal(result.eventsToday.find(item=>!item.allDay).endDay,'2026-11-09');assert.equal(result.eventsToday.find(item=>!item.allDay).endTime,'01:00');assert.ok(result.eventsToday.some(item=>item.allDay&&item.endDay==='2026-11-10'));assert.doesNotMatch(JSON.stringify(result),/PRIVATE_BODY|PRIVATE_SECRET/);});
test('event end-date projection is opt-in, event-only and invalid date text is never displayed',async()=>{let requested;const rows=['event','note','task'].map((type,i)=>({...row(type,i+1),brief_fictional:true,brief_title:'Fictional '+type,brief_day:'2026-11-09',brief_time:'09:30',brief_done:false,brief_end_day:'PRIVATE_INVALID_DATE'}));const fetcher=async url=>{requested=new URL(url);return{ok:true,text:async()=>JSON.stringify(rows)};},config={supabaseUrl:'https://devproject123.supabase.co',projectRef:'devproject123',publishableKey:'sb_publishable_fixture'},api=createDevApi(config,fetcher,{includeEventEndDay:true}),projected=await api.listPrivateBriefRecords('fixture',owner);assert.match(requested.searchParams.get('select'),/brief_end_day:payload->end_day/);assert.equal(projected[1].payload.end_day,undefined);assert.equal(projected[2].payload.end_day,undefined);const result=privateWorkspaceBrief({rows:[projected[0]],ownerId:owner,now});assert.equal(result.eventsToday[0].endDateUnavailable,true);assert.doesNotMatch(JSON.stringify(result),/PRIVATE_INVALID_DATE/);await createDevApi(config,fetcher).listPrivateBriefRecords('fixture',owner);assert.doesNotMatch(requested.searchParams.get('select'),/brief_end_day/);});

test('selected Brief dates regroup current tasks/events without changing the real checked time',()=>{const task=row('task'),event=row('event',2),notes=row('note',3),past=privateWorkspaceBrief({rows:[task,event,notes],ownerId:owner,now,selectedDay:'2026-11-08'}),future=privateWorkspaceBrief({rows:[task,event,notes],ownerId:owner,now,selectedDay:'2026-11-10'});assert.equal(past.day,'2026-11-08');assert.equal(past.counts.dueTasks,0);assert.equal(past.counts.upcomingTasks,1);assert.equal(past.counts.upcomingEvents,1);assert.equal(past.selectedDate,true);assert.equal(past.currentRecords,true);assert.equal(future.counts.dueTasks,1);assert.equal(future.counts.eventsToday,0);assert.equal(past.checkedAt,new Date(now).toISOString());assert.equal(future.checkedAt,past.checkedAt);assert.equal(past.counts.notes,1);assert.doesNotMatch(JSON.stringify(past),/PRIVATE_BODY|PRIVATE_SECRET|owner_id/);});
test('date browsing includes spanning all-day events and excludes a timed midnight end date',()=>{const allDay={...row('event'),payload:{...row('event').payload,day:'2026-11-08',end_day:'2026-11-10',all_day:true,time:'00:00',end_time:''}},overnight={...row('event',2),payload:{...row('event',2).payload,day:'2026-11-08',end_day:'2026-11-10',time:'23:00',end_time:'00:00'}};const end=privateWorkspaceBrief({rows:[allDay,overnight],ownerId:owner,now,selectedDay:'2026-11-10'});assert.equal(end.counts.eventsToday,1);assert.equal(end.eventsToday[0].allDay,true);assert.equal(end.eventsToday[0].day,'2026-11-08');});
test('Brief date overrides reject impossible dates, unsupported years and coerced types',()=>{for(const selectedDay of ['2026-02-29','2026-04-31','1999-12-31','2101-01-01',null,0,['2026-11-09'],{}])assert.throws(()=>privateWorkspaceBrief({rows:[],ownerId:owner,now,selectedDay}));assert.equal(privateWorkspaceBrief({rows:[],ownerId:owner,now,selectedDay:'2028-02-29'}).day,'2028-02-29');});

test('task priority projection is selected-read only and requires an explicit API option',async()=>{const calls=[],config={supabaseUrl:'https://devproject123.supabase.co',projectRef:'devproject123',publishableKey:'sb_publishable_fixture'},fetcher=async(url)=>{calls.push(new URL(url));return{ok:true,text:async()=>JSON.stringify([{id:other,task_fictional:true,task_title:'Fictional task',task_priority:'High'}])};};const off=createDevApi(config,fetcher);const [before]=await off.getPrivateTaskDetails('fixture',other,owner);assert.equal(before.payload.priority,undefined);assert.doesNotMatch(calls[0].searchParams.get('select'),/priority/);const on=createDevApi(config,fetcher,{includeTaskPriority:true}),[after]=await on.getPrivateTaskDetails('fixture',other,owner);assert.equal(after.payload.priority,'High');assert.ok(calls[1].searchParams.get('select').includes('task_priority:payload->priority'));assert.ok(!calls[1].searchParams.get('select').split(',').includes('payload'));});

test('Brief task priority labels are opt-in, canonical and absent on events/notes',()=>{const rows=[{...row('task'),payload:{...row('task').payload,priority:'Urgent'}},{...row('task',2),payload:{...row('task',2).payload,priority:{secret:'Never expose priority object'}}},row('note',3),row('event',4)];const before=privateWorkspaceBrief({rows,ownerId:owner,now});assert.equal(before.dueTasks[0].priority,undefined);const after=privateWorkspaceBrief({rows,ownerId:owner,now,includePriority:true});assert.ok(after.dueTasks.some(row=>row.priority==='Urgent'));assert.ok(after.dueTasks.some(row=>row.priorityUnavailable===true));assert.equal(after.notes[0].priority,undefined);assert.equal(after.eventsToday[0].priority,undefined);assert.doesNotMatch(JSON.stringify(after),/Never expose|PRIVATE_BODY/);});
test('bulk priority API projection is opt-in and drops the field from note/event payloads',async()=>{let call;const project='devproject12345',config={supabaseUrl:'https://'+project+'.supabase.co',projectRef:project,publishableKey:'sb_publishable_fixture'},fetcher=async url=>{call=new URL(url);return{ok:true,text:async()=>JSON.stringify(['task','note','event'].map((type,i)=>({...row(type,i+1),payload:undefined,brief_fictional:true,brief_title:'Fictional '+type,brief_priority:'High'})))};};const off=createDevApi(config,fetcher);await off.listPrivateBriefRecords('fixture',owner);assert.doesNotMatch(call.searchParams.get('select'),/priority/);const on=createDevApi(config,fetcher,{includeTaskPriorityLists:true}),rows=await on.listPrivateBriefRecords('fixture',owner);assert.ok(call.searchParams.get('select').includes('brief_priority:payload->priority'));assert.ok(!call.searchParams.get('select').split(',').includes('payload'));assert.equal(rows[0].payload.priority,'High');assert.equal(rows[1].payload.priority,undefined);assert.equal(rows[2].payload.priority,undefined);});

test('explicit widget source scope adds only original permitted section metadata without bodies or identities',()=>{
 const rows=[row('note',1),row('event',2)],off=privateWorkspaceBrief({rows,ownerId:owner,now}),on=privateWorkspaceBrief({rows,ownerId:owner,now,includeWidgetSections:true});assert.equal(off.notes[0].section,undefined);assert.equal(off.eventsToday[0].section,undefined);assert.equal(on.notes[0].section,'Personal Life');assert.equal(on.eventsToday[0].section,'Calendar');assert.doesNotMatch(JSON.stringify(on),/PRIVATE_BODY|PRIVATE_SECRET|owner_id|00000000|payload/);assert.throws(()=>privateWorkspaceBrief({rows,ownerId:owner,now,includeWidgetSections:'yes'}));
});

test('Home delivery status is projected only with its explicit private Brief scope',()=>{const source=row('task',99);source.payload={...source.payload,title:'Package arrival',day:'2026-11-24',homeDelivery:{status:'shipped',orderDay:'2026-11-20',expectedDay:'2026-11-24',returnByDay:'',carrier:'UPS',trackingReference:'123',refundNote:''}};const hidden=privateWorkspaceBrief({rows:[source],ownerId:owner,now,selectedDay:'2026-11-21'});assert.equal(hidden.dueTasks.length,0);const shown=privateWorkspaceBrief({rows:[source],ownerId:owner,now,selectedDay:'2026-11-21',includeHomeDeliveries:true});assert.equal(shown.upcomingTasks[0].homeDelivery.status,'shipped');assert.equal(shown.upcomingTasks[0].homeDelivery.carrier,'UPS');});

test('the selected date lists only saved scheduled occurrences with their original task actions',()=>{
 const occurrence=(id,title,day,done)=>{const task=row('task',id);return {...task,payload:{...task.payload,title,day,done,recurrence:{anchorDay:'2026-11-09',frequency:'daily',interval:1}}};};
 const incomplete=occurrence(7,'Fictional morning routine','2026-11-10',false);
 const complete=occurrence(8,'Fictional evening routine','2026-11-10',true);
 const rows=[incomplete,complete,occurrence(9,'Earlier routine','2026-11-09',false),row('task',10)];
 const args={rows,ownerId:owner,now,selectedDay:'2026-11-10'};
 assert.equal(privateWorkspaceBrief(args).routines,undefined);
 const result=privateWorkspaceBrief({...args,includeRoutines:true,taskReadAction:task=>({taskReadToken:task===complete?'b'.repeat(43):'a'.repeat(43)})});
 assert.deepEqual(result.routines,{count:2,completed:1,rows:[
  {title:incomplete.payload.title,section:'Home',done:false,taskReadToken:'a'.repeat(43)},
  {title:complete.payload.title,section:'Home',done:true,taskReadToken:'b'.repeat(43)}
 ]});
 assert.equal(privateWorkspaceBrief({...args,includeRoutines:true,selectedDay:'2026-11-11'}).routines.count,0);
 const colorAction=withRecordColors(null,{sections:{Home:'positive'},items:{[incomplete.id]:'inherit',[complete.id]:'warning'}});
 const {routines:colored}=privateWorkspaceBrief({...args,includeRoutines:true,colorAction,recordAction:()=>({recordToken:'x'.repeat(43)})});
 assert.deepEqual(colored.rows,[
  {title:incomplete.payload.title,section:'Home',done:false,displayColor:'inherit'},
  {title:complete.payload.title,section:'Home',done:true,displayColor:'warning'}
 ]);
 assert.equal(validBriefRoutines(colored,rows.length),true);
 const [first,second]=colored.rows;
 assert.equal(validBriefRoutines({...colored,rows:[{...first,displayColor:'invalid-color'},second]},rows.length),false);
});

test('live Brief transport requests recurrence metadata only with recurring chores enabled',async()=>{
 const project='devproject12345',config={supabaseUrl:'https://'+project+'.supabase.co',projectRef:project,publishableKey:'sb_publishable_fixture'};
 const recurrence={anchorDay:'2026-11-09',frequency:'daily',interval:1};
 let query;
 const fetcher=async url=>{
  query=new URL(url).searchParams;
  return {ok:true,text:async()=>JSON.stringify([row('task'),row('event',2)].map(record=>({
   ...record,payload:undefined,brief_fictional:true,brief_title:record.payload.title,
   brief_day:record.payload.day,brief_done:record.payload.done,brief_time:record.payload.time,brief_recurrence:recurrence
  })))};
 };
 const disabled=await createDevApi(config,fetcher).listPrivateBriefRecords('fixture',owner);
 assert.doesNotMatch(query.get('select'),/recurrence/);
 assert.equal(disabled[0].payload.recurrence,undefined);
 const enabled=await createDevApi(config,fetcher,{includeRecurringChores:true}).listPrivateBriefRecords('fixture',owner);
 assert.ok(query.get('select').split(',').includes('brief_recurrence:payload->recurrence'));
 assert.equal(query.get('owner_id'),'eq.'+owner);
 assert.deepEqual(enabled[0].payload.recurrence,recurrence);
 assert.equal(enabled[1].payload.recurrence,undefined);
});


test('completed occurrences cannot push an outstanding routine off the selected day',()=>{
 const day='2026-11-09';
 const rows=Array.from({length:21},(_,index)=>{
  const task=row('task',index+1),done=index<20;
  return {...task,payload:{...task.payload,done,title:done?'Earlier completed routine '+index:'Z outstanding routine',
   recurrence:{anchorDay:day,frequency:'daily',interval:1}}};
 });
 const {routines}=privateWorkspaceBrief({rows,ownerId:owner,now,includeRoutines:true});
 assert.equal(routines.count,21);
 assert.equal(routines.completed,20);
 assert.equal(routines.rows.length,20);
 assert.deepEqual(routines.rows[0],{title:'Z outstanding routine',section:'Home',done:false});
});

test('Daily Brief labels only saved Work Shift events and keeps their original selections',()=>{
 const shift=row('event');
 shift.payload.calendarCategory='Work Shift';
 const ordinary=row('event',2);
 ordinary.payload.title='Work Shift in title only';
 const next={...row('event',3),payload:{...shift.payload,day:'2026-11-10'}};
 const result=privateWorkspaceBrief({rows:[shift,ordinary,next],ownerId:owner,now,
  eventAction:record=>({eventEditToken:record===shift?'shift-selection':'other-selection'})});
 assert.equal(result.counts.eventsToday,2);
 assert.equal(result.counts.upcomingEvents,1);
 assert.equal(result.eventsToday[0].workShift,true);
 assert.equal(result.eventsToday[0].eventEditToken,'shift-selection');
 assert.equal(result.eventsToday[1].workShift,undefined);
 assert.equal(result.upcomingEvents[0].workShift,true);
 assert.doesNotMatch(JSON.stringify(result),/PRIVATE_BODY|PRIVATE_SECRET|calendarCategory/);
});

test('saved Work shifts reuse the original Calendar row and its selected action',()=>{
 const shift=row('event'),otherEvent=row('event',2),selected='s'.repeat(43);
 shift.payload.calendarCategory='Work Shift';
 otherEvent.payload.calendarCategory='Fictional private category';
 const brief=privateWorkspaceBrief({rows:[shift,otherEvent],ownerId:owner,now,
  eventAction:record=>record.id===shift.id?{eventReadToken:selected}:{}});
 assert.equal(brief.counts.eventsToday,2);
 assert.equal(brief.eventsToday.length,2);
 assert.deepEqual(brief.eventsToday[0],{title:shift.payload.title,workShift:true,time:'10:30',eventReadToken:selected});
 assert.equal(brief.eventsToday[1].workShift,undefined);
 assert.doesNotMatch(JSON.stringify(brief),/Fictional private category|PRIVATE_BODY/);
});

test('Calendar filters use the origin and category projected from stored event rows',async()=>{
 const project='devproject12345';
 const records=[row('event'),row('event',2),row('task',3),row('event',4)];
 const api=createDevApi({supabaseUrl:'https://'+project+'.supabase.co',projectRef:project,publishableKey:'sb_publishable_fictional'},async url=>{
  const select=new URL(url).searchParams.get('select').split(',');
  assert.ok(select.includes('brief_calendar_category:payload->calendarCategory'));
  assert.ok(select.includes('origin'));
  return {ok:true,text:async()=>JSON.stringify(records.map((record,index)=>({
   ...record,payload:undefined,origin:'PRIVATE_COOKIE_EVENT_CREATE',
   brief_fictional:true,brief_title:record.payload.title,brief_day:record.payload.day,
   brief_time:record.payload.time,brief_done:false,
   brief_calendar_category:['Work Shift','Appointments','Ignored','x'.repeat(49)][index]
  })))};
 });
 const rows=await api.listPrivateBriefRecords('fictional-token',owner);
 assert.deepEqual(rows.map(record=>record.payload.calendarCategory),['Work Shift','Appointments',undefined,undefined]);
 const result=privateWorkspaceSearch({rows,ownerId:owner,now,eventOrderByTime:true,
  values:{query:'',type:'event',section:'Calendar',status:'all',eventSource:'manual',eventCategory:'Appointments'}});
 assert.equal(result.matchCount,1);
 assert.equal(result.results[0].eventSource,'Manual calendar');
 assert.equal(result.results[0].eventCategory,'Appointments');
 assert.doesNotMatch(JSON.stringify(result),/PRIVATE_COOKIE_EVENT_CREATE/);
 assert.doesNotMatch(JSON.stringify(privateWorkspaceBrief({rows,ownerId:owner,now})),/Appointments|PRIVATE_COOKIE_EVENT_CREATE/);
});

test('a saved Work shift keeps the combined Brief and sparse widget sources valid',async()=>{
 const {verifyCurationWidgetSources}=await import('../src/private-curation-sources.mjs');
 const shift=row('event');
 shift.payload.calendarCategory='Work Shift';
 const result=privateWorkspaceBrief({rows:[shift],ownerId:owner,now,
  selectedDay:shift.payload.day,includeWidgetSections:true,includeWidgetSources:true});
 assert.equal(result.eventsToday[0].workShift,true);
 assert.equal(result.widgetSources.schedule.all.rows[0].workShift,undefined);
 assert.doesNotThrow(()=>verifyCurationWidgetSources(result.widgetSources));
});

test('opening a past date shows current records and cannot reconstruct a preserved Brief', () => {
 const selectedDay = '2026-11-08';
 const original = row('task');
 original.payload.day = selectedDay;
 original.payload.title = 'Fictional original task';
 const view = records => privateWorkspaceBrief({rows:records, ownerId:owner, now, selectedDay});

 const before = view([original]);
 assert.equal(before.day, selectedDay);
 assert.equal(before.selectedDate, true);
 assert.equal(before.currentRecords, true);
 assert.equal(before.checkedAt, new Date(now).toISOString());
 assert.equal(before.dueTasks[0].title, 'Fictional original task');

 const current = structuredClone(original);
 current.payload.title = 'Fictional revised task';
 current.payload.done = true;
 const after = view([current]);
 assert.equal(after.day, selectedDay);
 assert.equal(after.currentRecords, true);
 assert.equal(after.dueTasks.length, 0);
 assert.equal(after.completedTasks[0].title, 'Fictional revised task');
});
test('Groceries uses the complete open Home grocery inventory and preserves original selections',async()=>{
 const {curationWidgetSource}=await import('../src/private-curation-canvas.mjs');
 const rows=Array.from({length:23},(_,i)=>row('task',i+1));
 for(const record of rows.slice(11))record.payload.homeGrocery={quantity:'2',favorite:false};
 rows.at(-1).payload.done=true;
 const originalToken='g'.repeat(43);
 const options={rows,ownerId:owner,now,includeWidgetSources:true,includeWidgetSections:true,
  taskReadAction:()=>({taskReadToken:originalToken})};
 const widget={type:'groceries',filter:'Home',limit:3};
 const view=curationWidgetSource(widget,privateWorkspaceBrief({...options,includeHomeGroceries:true}));
 assert.equal(view.total,11);
 assert.equal(view.rows.length,3);
 assert.ok(view.rows.every(item=>item.taskReadToken===originalToken&&item.homeGrocery.quantity==='2'));
 assert.deepEqual(curationWidgetSource(widget,privateWorkspaceBrief(options)),{available:false});
});

test('Cleaning and Deliveries use separate complete sources and keep original task controls',async()=>{
 const {curationWidgetSource}=await import('../src/private-curation-canvas.mjs');
 const cleaning=row('task',1);
 cleaning.payload.homeCleaning={room:'Fictional kitchen',assignee:'',rollover:true};
 const delivery=row('task',2);
 delivery.payload.homeDelivery={status:'shipped',orderDay:'2026-11-08',expectedDay:'2026-11-09',
  returnByDay:'',carrier:'',trackingReference:'',refundNote:''};
 const options={rows:[cleaning,delivery,row('task',3)],ownerId:owner,now,
  includeWidgetSources:true,includeWidgetSections:true,
  taskReadAction:record=>({taskReadToken:(record===cleaning?'c':'d').repeat(43)})};
 const data=privateWorkspaceBrief({...options,includeHomeCleaning:true,includeHomeDeliveries:true});
 const widget=type=>({type,filter:'Home',limit:3});
 const chores=curationWidgetSource(widget('cleaning'),data);
 const packages=curationWidgetSource(widget('deliveries'),data);
 assert.equal(chores.total,1);
 assert.equal(chores.rows[0].taskReadToken,'c'.repeat(43));
 assert.equal(packages.total,1);
 assert.equal(packages.rows[0].taskReadToken,'d'.repeat(43));
 assert.deepEqual(curationWidgetSource(widget('deliveries'),
  privateWorkspaceBrief({...options,includeHomeCleaning:true})),{available:false});
});

test('Routines widget shows only open saved Home occurrences and preserves original task selection',async()=>{
 const {curationWidgetSource}=await import('../src/private-curation-canvas.mjs');
 const schedule={anchorDay:'2026-11-09',frequency:'weekly',interval:1};
 const tasks=Array.from({length:5},(_,i)=>row('task',i+1));
 for(const record of tasks.slice(0,4))record.payload.recurrence=schedule;
 tasks[1].payload.day='2026-11-10';
 tasks[2].payload.done=true;
 tasks[3].section='Work';
 const token='r'.repeat(43);
 const options={rows:tasks,ownerId:owner,now,includeWidgetSources:true,
  includeWidgetSections:true,taskReadAction:()=>({taskReadToken:token})};
 const widget={type:'routines',filter:'Home',limit:3};
 const result=curationWidgetSource(widget,privateWorkspaceBrief({...options,includeRoutines:true}));
 assert.equal(result.total,1);
 assert.equal(result.rows[0].taskReadToken,token);
 assert.equal(result.rows[0].day,'2026-11-09');
 assert.deepEqual(curationWidgetSource(widget,privateWorkspaceBrief(options)),{available:false});
});
