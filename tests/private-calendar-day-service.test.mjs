import test from 'node:test';import assert from 'node:assert/strict';
import {createPrivateCalendarDay} from '../server/private-calendar-day.mjs';
import {createPrivateEventEdits} from '../server/private-event-edits.mjs';
import {verifyCalendarDay} from '../src/private-calendar-day.mjs';
const owner='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',other='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',day='2026-11-17',stamp='2026-11-17T12:00:00.000Z',id=n=>'11111111-1111-4111-8111-'+String(n).padStart(12,'0');
const event=(n,patch={})=>({id:id(n),owner_id:owner,household_id:null,visibility:'private',item_type:'event',section:'Calendar',version:1,deleted_at:null,created_at:stamp,payload:{fictional:true,title:'Fictional event '+String(n).padStart(3,'0'),day,time:'09:00',location:'Fictional private location',description:'PRIVATE_EVENT_DETAILS\n<script>literal</script>',extension:{preserve:true},...patch}});
function fixture(t,{rows=[event(1)],allowAllDay=true,allowRanges=true}={}){
 const s={rows,now:Date.parse(stamp),inventories:0,reads:0,writes:0},actor={ownerId:owner,accessToken:'fictional-only'},api={async listPrivateBriefRecords(){s.inventories++;return structuredClone(s.rows);},async getPrivateEvent(_token,key){s.reads++;return structuredClone(s.rows.filter(row=>row.id===key));},async updatePrivateEvent(){s.writes++;throw Error('Day read must never write');}},service=createPrivateCalendarDay({api,now:()=>s.now,allowAllDay,allowRanges});t.after(()=>service.dispose());const fields={day,query:'',offset:0},list=(values=fields,context='ctx',who=actor)=>service.list(context,who,s.now+1800000,values);return{s,api,actor,service,fields,list};
}
test('Calendar day reads one complete inventory and selected details only on explicit read',async t=>{
 const f=fixture(t),before=structuredClone(f.s.rows),view=await f.list();assert.equal(f.s.inventories,1);assert.equal(f.s.reads,0);assert.equal(f.s.writes,0);assert.equal(view.expiresAt,f.s.now+300000);assert.equal(verifyCalendarDay(view,f.fields,{now:f.s.now}),view);assert.doesNotMatch(JSON.stringify(view),/PRIVATE_EVENT_DETAILS|description|location|extension|owner_id|11111111|eventEditToken|recordToken/);const read=await f.service.read('ctx',f.actor,view.events[0].eventReadToken);assert.equal(read.title,view.events[0].title);assert.equal(read.description,f.s.rows[0].payload.description);assert.equal(read.location,f.s.rows[0].payload.location);assert.equal(read.readOnly,true);assert.equal(read.expiresAt,view.expiresAt);assert.equal(f.s.reads,1);assert.doesNotMatch(JSON.stringify(read),/11111111|owner_id|extension|eventEditToken|reviewId/);assert.deepEqual(f.s.rows,before);assert.equal(f.s.writes,0);for(const key of ['prepare','claim','authorize','save','begin'])assert.equal(f.service[key],undefined);
});
test('complete Calendar day pagination issues only current-page read capabilities',async t=>{
 const f=fixture(t,{rows:Array.from({length:120},(_,n)=>event(n+1))}),first=await f.list();assert.equal(first.matchCount,120);assert.equal(first.events.length,50);const old=first.events[0].eventReadToken,second=await f.list({...f.fields,offset:50});assert.equal(second.matchCount,120);assert.equal(second.events.length,50);assert.equal(f.service.currentView('ctx',first.viewId),false);assert.equal(f.service.isCurrentToken('ctx',old),false);await assert.rejects(f.service.read('ctx',f.actor,old));assert.equal(f.s.reads,0);const last=await f.list({...f.fields,offset:100});assert.equal(last.events.length,20);assert.equal(last.matchCount,120);assert.equal(new Set([...first.events,...second.events,...last.events].map(row=>row.title)).size,120);assert.equal(f.s.inventories,3);assert.equal(f.s.reads,0);assert.equal(f.s.writes,0);
});
test('selected-day lists preserve all-day and overnight overlaps while omitting midnight endings and unsupported ranges',async t=>{
 const f=fixture(t,{rows:[event(1,{title:'Overnight',day:'2026-11-16',time:'23:00',end_day:day,end_time:'01:00'}),event(2,{title:'Midnight ending',day:'2026-11-16',time:'23:00',end_day:day,end_time:'00:00'}),event(3,{title:'All-day',day:'2026-11-16',time:'00:00',all_day:true,end_day:day,end_time:''}),event(4,{title:'Unavailable range',end_day:'PRIVATE_INVALID_DATE'}),event(5,{day:'invalid'})]}),view=await f.list();assert.deepEqual(view.events.map(row=>row.title),['All-day','Overnight']);assert.equal(view.matchCount,2);assert.equal(view.dateRangeUnavailableRecords,1);assert.equal(view.omittedRecords,1);assert.doesNotMatch(JSON.stringify(view),/Midnight ending|PRIVATE_INVALID_DATE|Unavailable range/);const allDay=await f.service.read('ctx',f.actor,view.events[0].eventReadToken);assert.equal(allDay.all_day,true);assert.equal(allDay.end_day,day);assert.equal(f.s.writes,0);
});
test('Calendar day search and empty results preserve exact title-filter scope without writes',async t=>{
 const f=fixture(t,{rows:[event(1),event(2,{day:'2026-11-18'})]}),filtered=await f.list({day,query:'  EVENT 001  '});assert.equal(filtered.query,'EVENT 001');assert.equal(filtered.matchCount,1);const empty=await f.list({day,query:'no match'});assert.equal(empty.matchCount,0);assert.deepEqual(empty.events,[]);assert.equal(f.s.reads,0);assert.equal(f.s.writes,0);await assert.rejects(f.list({...f.fields,offset:50}));
});
test('stale, foreign, deleted or changed selected events cannot return details',async t=>{
 for(const mode of ['owner','version','title','day','time','section','deleted']){const f=fixture(t),view=await f.list(),row=f.s.rows[0];if(mode==='owner')row.owner_id=other;if(mode==='version')row.version++;if(mode==='title')row.payload.title='Changed';if(mode==='day')row.payload.day='2026-11-18';if(mode==='time')row.payload.time='10:00';if(mode==='section')row.section='Home';if(mode==='deleted')row.deleted_at=stamp;await assert.rejects(f.service.read('ctx',f.actor,view.events[0].eventReadToken));assert.equal(f.s.writes,0);}
 const f=fixture(t),view=await f.list();await assert.rejects(f.service.read('ctx',{...f.actor,ownerId:other},view.events[0].eventReadToken));await assert.rejects(f.service.read('ctx',f.actor,'unknown'));assert.equal(f.s.reads,0);
});
test('foreign, shared, deleted, duplicated or unavailable inventories fail without a partial day view',async t=>{
 for(const patch of [r=>r.owner_id=other,r=>r.household_id=other,r=>r.visibility='household',r=>r.deleted_at=stamp]){const f=fixture(t);patch(f.s.rows[0]);await assert.rejects(f.list());assert.equal(f.s.reads,0);assert.equal(f.s.writes,0);}
 const duplicate=fixture(t);duplicate.s.rows.push(structuredClone(duplicate.s.rows[0]));await assert.rejects(duplicate.list());const unavailable=fixture(t);unavailable.api.listPrivateBriefRecords=async()=>{throw Error('Fictional disconnected');};await assert.rejects(unavailable.list());assert.equal(unavailable.s.writes,0);
});
test('day capabilities never authorize edits or replace independent month read selections',async t=>{
 const f=fixture(t),month=createPrivateEventEdits({api:f.api,now:()=>f.s.now,allowDetails:true,allowAllDay:true,allowRanges:true});t.after(()=>month.dispose());const monthToken=month.begin('ctx',owner,f.s.now+300000,50)(f.s.rows[0]).eventEditToken,view=await f.list(),dayToken=view.events[0].eventReadToken;assert.equal(month.hasAction('ctx',monthToken),true);assert.equal(month.hasAction('ctx',dayToken),false);await assert.rejects(month.read('ctx',f.actor,dayToken));await assert.rejects(f.service.read('ctx',f.actor,monthToken));assert.equal(f.s.reads,0);await month.read('ctx',f.actor,monthToken);await f.service.read('ctx',f.actor,dayToken);f.service.clear('ctx');assert.equal(month.hasAction('ctx',monthToken),true);assert.equal(f.service.isCurrentToken('ctx',dayToken),false);assert.equal(f.s.writes,0);
});
test('late list responses cannot replace a newer selected-day context',async t=>{
 const f=fixture(t),release=[];f.api.listPrivateBriefRecords=()=>new Promise(resolve=>release.push(resolve));const first=f.list({day,query:'first'}),second=f.list({day,query:'second'});assert.equal(release.length,2);release[1]([event(2,{title:'Fictional second'})]);const latest=await second;release[0]([event(1,{title:'Fictional first'})]);await assert.rejects(first);assert.equal(f.service.currentView('ctx',latest.viewId),true);assert.equal(latest.events[0].title,'Fictional second');assert.equal(f.s.writes,0);
});
test('clear, expiry or disposal suppress pending day lists and private detail replies',async t=>{
 for(const action of ['clear','expire','dispose']){const f=fixture(t),view=await f.list();let release;f.api.getPrivateEvent=()=>new Promise(resolve=>release=()=>resolve(structuredClone(f.s.rows)));const pending=f.service.read('ctx',f.actor,view.events[0].eventReadToken);if(action==='clear')f.service.clear('ctx');if(action==='expire')f.s.now+=300000;if(action==='dispose')f.service.dispose();release();await assert.rejects(pending);assert.equal(f.s.writes,0);}
 const f=fixture(t);let release;f.api.listPrivateBriefRecords=()=>new Promise(resolve=>release=()=>resolve(structuredClone(f.s.rows)));const pending=f.list();f.service.clear('ctx');release();await assert.rejects(pending);assert.equal(f.s.reads,0);
});
test('invalid day requests and expired capabilities stop before inventory or detail reads',async t=>{
 const f=fixture(t);for(const values of [{day:'2026-02-30'},{day,query:'x'.repeat(101)},{day,offset:1},{day,owner_id:other}])await assert.rejects(f.list(values));assert.equal(f.s.inventories,0);const view=await f.list();f.s.now+=300000;assert.equal(f.service.currentView('ctx',view.viewId),false);assert.equal(f.service.isCurrentToken('ctx',view.events[0].eventReadToken),false);await assert.rejects(f.service.read('ctx',f.actor,view.events[0].eventReadToken));assert.equal(f.s.reads,0);for(const flags of [{allowAllDay:'yes'},{allowRanges:1}])assert.throws(()=>createPrivateCalendarDay({api:f.api,...flags}));
});

test('same-title and same-time events remain distinct original selections across calendar sources',async t=>{
 const manual={...event(1,{title:'Fictional meeting',location:'Manual location'}),origin:'PRIVATE_COOKIE_EVENT_CREATE'};
 const saved={...event(2,{title:'Fictional meeting',location:'Saved location'}),origin:'google_readonly'};
 const mac={...event(3,{title:'Fictional meeting',location:'Mac location'}),origin:'mac_calendar_import'};
 const f=fixture(t,{rows:[manual,saved,mac]});
 const both=await f.list({day,query:'Fictional meeting'});
 assert.equal(both.matchCount,3);
 assert.deepEqual(both.events.map(row=>row.eventSource).sort(),['Google Calendar','Mac Calendar','Manual calendar']);
 assert.equal(new Set(both.events.map(row=>row.eventReadToken)).size,3);
 const originalDetails=await Promise.all(both.events.map(row=>f.service.read('ctx',f.actor,row.eventReadToken)));
 assert.deepEqual(originalDetails.map(row=>row.location).sort(),['Mac location','Manual location','Saved location']);
 for(const [eventSource,location] of [['manual','Manual location'],['google','Saved location'],['mac','Mac location']]){
  const fields={day,query:'Fictional meeting',eventSource},view=await f.list(fields);
  assert.equal(verifyCalendarDay(view,fields,{now:f.s.now}).matchCount,1);
  assert.equal((await f.service.read('ctx',f.actor,view.events[0].eventReadToken)).location,location);
 }
 const savedFields={day,eventSource:'saved'};
 const savedView=await f.list(savedFields);
 assert.equal(verifyCalendarDay(savedView,savedFields,{now:f.s.now}).matchCount,2);
 assert.equal(f.s.writes,0);
});
