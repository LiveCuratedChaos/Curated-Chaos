import test from 'node:test';import assert from 'node:assert/strict';
import {generateBriefNarrative} from '../src/private-brief-narrative.mjs';
import {defaultBriefLayout} from '../src/private-brief-layout.mjs';
import {privateWorkspaceBrief} from '../server/private-workspace-brief.mjs';
const now=Date.parse('2026-11-17T12:00:00.000Z'),day='2026-11-17';
function fixture(){
 const dueTasks=Array.from({length:3},(_,i)=>({title:'Due title '+i,day:'2026-11-16',section:'Work'})),upcomingTasks=Array.from({length:2},(_,i)=>({title:'Upcoming title '+i,day:'2026-11-18',section:'School'})),undatedTasks=[{title:'Undated title',day:'',section:'Home'}],completedTasks=Array.from({length:4},(_,i)=>({title:'Completed title '+i,day:'2026-11-14',section:'Work'})),eventsToday=[{title:'Saved appointment',time:'09:00'}],upcomingEvents=[{title:'Future event one',day:'2026-11-18',time:'09:00'},{title:'Future event two',day:'2026-12-01',time:'10:00'}],notes=[{title:'Saved note one'},{title:'Saved note two'}];
 const sections={dueTasks,upcomingTasks,undatedTasks,completedTasks,eventsToday,upcomingEvents,notes},counts=Object.fromEntries(Object.entries(sections).map(([id,rows])=>[id,rows.length])),supportedRecords=Object.values(counts).reduce((a,b)=>a+b,0);
 return{day,checkedAt:new Date(now).toISOString(),expiresAt:now+1800000,readOnly:true,providerRead:false,counts:{sourceRecords:supportedRecords+3,supportedRecords,omittedRecords:3,...counts},...sections};
}
const layout=(narrative={})=>({...defaultBriefLayout(),narrative:{...defaultBriefLayout().narrative,...narrative}});
const text=result=>result.paragraphs.join('\n');
function only(...ids){const value=layout({length:'detailed',detail:'titles'});for(const section of value.sections)section.display=ids.includes(section.id)?'expanded':'hidden';return value;}
function projects(){return{available:true,totalCount:7,openCount:6,completedCount:1,omittedOpenCount:1,checkedAt:new Date(now).toISOString(),expiresAt:now+5000,projects:Array.from({length:5},(_,i)=>({type:'project',title:'Open project '+i,section:'Work',projectStatus:'Planned',projectReadToken:String(i).padStart(43,'x')}))};}
test('narrative uses exact current counts and a bounded plain-text contract without invoking other sources',()=>{
 const brief=fixture(),value=generateBriefNarrative(brief,layout(),{now});assert.deepEqual(Object.keys(value).sort(),['available','checkedAt','expiresAt','paragraphs']);assert.equal(value.available,true);assert.equal(value.checkedAt,brief.checkedAt);assert.equal(value.expiresAt,now+300000);assert.ok(value.paragraphs.every(p=>typeof p==='string'));assert.match(text(value),/3 open tasks due on or before 2026-11-17/);assert.match(text(value),/1 saved workspace event overlaps 2026-11-17/);assert.match(text(value),/current supported records, not a historical snapshot/);assert.doesNotMatch(text(value),/Due title|Completed title|priority|overwhelm|caught up|on track/i);
});
test('hidden and collapsed sections never contribute their titles, counts or a truncation notice',()=>{
 const brief=fixture(),value=only('notes');value.sections.find(s=>s.id==='dueTasks').display='collapsed';brief.dueTasks[0].title='PRIVATE_HIDDEN_DUE';brief.completedTasks[0].title='PRIVATE_HIDDEN_COMPLETE';const result=generateBriefNarrative(brief,value,{now});assert.equal(result.available,true);assert.match(text(result),/2 saved notes/);assert.match(text(result),/Saved note one/);assert.doesNotMatch(text(result),/PRIVATE_HIDDEN|3 open tasks|4 tasks|Additional expanded|Undated title|Saved appointment/);
});
test('narrative length limits sections and title detail independently without changing full totals',()=>{
 const brief=fixture();for(const length of ['short','standard','detailed']){const value=layout({length,detail:'titles'}),result=generateBriefNarrative(brief,value,{now}),output=text(result),count={short:1,standard:2,detailed:3}[length];for(let i=0;i<count;i++)assert.match(output,new RegExp('Due title '+i));for(let i=count;i<3;i++)assert.doesNotMatch(output,new RegExp('Due title '+i));assert.match(output,/3 open tasks/);assert.equal(result.paragraphs.length,{short:4,standard:6,detailed:7}[length]);assert.equal(output.includes('Additional expanded sections are shown below.'),length!=='detailed');}
});
test('full match counts remain truthful when source title arrays are capped at twenty',()=>{
 const brief=fixture();brief.counts.sourceRecords+=70;brief.counts.supportedRecords+=70;brief.counts.dueTasks=73;brief.dueTasks=Array.from({length:20},(_,i)=>({title:'Bounded due title '+i,day:'2026-11-16',section:'Work'}));const result=generateBriefNarrative(brief,only('dueTasks'),{now});assert.equal(result.available,true);assert.match(text(result),/73 open tasks/);assert.match(text(result),/Bounded due title 2/);assert.doesNotMatch(text(result),/Bounded due title 3|20 open tasks/);
});
test('saved section order drives narrative order and overview detail omits all titles',()=>{
 const brief=fixture(),value=layout({length:'detailed'});value.sections.reverse();const result=generateBriefNarrative(brief,value,{now});assert.equal(result.available,true);assert.match(result.paragraphs[1],/2 saved notes/);assert.match(result.paragraphs.at(-1),/3 open tasks/);assert.doesNotMatch(text(result),/Saved note one|Due title|Shown titles/);
});
test('each tone changes presentation without inventing praise, advice, urgency or workload claims',()=>{
 const introductions=[];for(const tone of ['elegant-warm','professional','gentle']){const result=generateBriefNarrative(fixture(),layout({tone}),{now});assert.equal(result.available,true);introductions.push(result.paragraphs[0]);assert.match(text(result),/current.*saved|Current saved/);assert.doesNotMatch(text(result),/great work|well done|busy day|calm day|everything|prioriti|should|need to|historical activity/i);}assert.equal(new Set(introductions).size,3);
});
test('completed tasks reflect current state even when a different Brief date is selected',()=>{
 const brief=fixture();brief.selectedDate=true;brief.currentRecords=true;const result=generateBriefNarrative(brief,only('completedTasks'),{now});assert.equal(result.available,true);assert.match(text(result),/4 tasks are currently marked complete/);assert.match(text(result),/not a historical snapshot/);assert.doesNotMatch(text(result),/completed today|completed on|finished today|finished on/i);
});
test('disabled undated input is permitted only when its count and array are both absent',()=>{
 const brief=fixture();brief.counts.sourceRecords--;brief.counts.supportedRecords--;delete brief.counts.undatedTasks;delete brief.undatedTasks;const result=generateBriefNarrative(brief,layout({length:'detailed'}),{now});assert.equal(result.available,true);assert.doesNotMatch(text(result),/without a due date|Undated title/);for(const change of [b=>b.undatedTasks=[],b=>b.counts.undatedTasks=0]){const invalid=structuredClone(brief);change(invalid);assert.deepEqual(generateBriefNarrative(invalid,layout(),{now}),{available:false});}
});
test('projects require the existing exact verified overview and shorten expiry only when included',()=>{
 const brief={...fixture(),projectOverview:projects()},value=only('projects'),result=generateBriefNarrative(brief,value,{now});assert.equal(result.available,true);assert.equal(result.expiresAt,now+5000);assert.match(text(result),/7 projects are currently saved: 6 open and 1 marked complete/);assert.match(text(result),/Open project 2/);assert.doesNotMatch(text(result),/Open project 3|projectReadToken|xxxxxxxxxxx/);
 const limited=generateBriefNarrative(brief,layout({length:'short'}),{now});assert.equal(limited.expiresAt,now+300000);assert.doesNotMatch(text(limited),/7 projects|Open project/);
});
test('unavailable projects are not invented and hidden stale projects never enter the narrative',()=>{
 const brief={...fixture(),projectOverview:{available:false}},unavailable=generateBriefNarrative(brief,only('projects'),{now});assert.equal(unavailable.available,true);assert.doesNotMatch(text(unavailable),/0 projects|Open project/);brief.projectOverview={...projects(),expiresAt:now};assert.match(text(generateBriefNarrative(brief,only('projects'),{now})),/Saved project information is unavailable/);assert.equal(generateBriefNarrative(brief,only('notes'),{now}).available,true);brief.projectOverview={...projects(),openCount:1};assert.deepEqual(generateBriefNarrative(brief,only('projects'),{now}),{available:false});
});
test('raw IDs, capabilities, note bodies, financial/provider input and priority metadata are never copied',()=>{
 const brief=fixture();brief.dueTasks[0]={...brief.dueTasks[0],id:'PRIVATE_RECORD_ID',taskReadToken:'PRIVATE_CAPABILITY',priority:'Urgent',description:'PRIVATE_TASK_BODY'};brief.notes[0].body='PRIVATE_NOTE_BODY';brief.providerEmail={subject:'PRIVATE_EMAIL_SUBJECT',body:'PRIVATE_EMAIL_BODY'};brief.finance={balance:'PRIVATE_FINANCIAL_AMOUNT'};brief.appearance={private:'PRIVATE_PREFERENCE'};const result=generateBriefNarrative(brief,layout({length:'detailed',detail:'titles'}),{now});assert.equal(result.available,true);assert.doesNotMatch(JSON.stringify(result),/PRIVATE_|Urgent|providerEmail|taskReadToken|description|note.body/);
});
test('invalid or stale core metadata, impossible counts and malformed arrays return only unavailable',()=>{
 const changes=[b=>b.checkedAt=new Date(now+1).toISOString(),b=>b.checkedAt=new Date(now-300001).toISOString(),b=>b.checkedAt='not a timestamp',b=>b.expiresAt=now,b=>b.expiresAt='future',b=>b.day='2026-02-30',b=>b.providerRead=true,b=>b.readOnly=false,b=>b.currentRecords=false,b=>b.selectedDate=true,b=>b.counts.dueTasks=-1,b=>b.counts.notes=2001,b=>b.counts.notes='2',b=>b.counts.sourceRecords++,b=>b.counts.supportedRecords++,b=>b.counts.omittedRecords=-1,b=>b.dueTasks.pop(),b=>b.notes.push({title:'extra'}),b=>b.notes[0].title='',b=>b.upcomingTasks[0].day='2026-11-16',b=>b.dueTasks[0].day='2026-11-18',b=>b.undatedTasks[0].day=day,b=>b.upcomingEvents[0].day=day];for(const change of changes){const brief=fixture();change(brief);assert.deepEqual(generateBriefNarrative(brief,layout(),{now}),{available:false});}
 for(const nowValue of [NaN,Infinity,'now',false,null])assert.deepEqual(generateBriefNarrative(fixture(),layout(),{now:nowValue}),{available:false});for(const value of [null,[],{}])assert.deepEqual(generateBriefNarrative(value,layout(),{now}),{available:false});assert.deepEqual(generateBriefNarrative(fixture(),{...layout(),schemaVersion:99},{now}),{available:false});assert.deepEqual(generateBriefNarrative(fixture(),layout(),null),{available:false});
});
test('core expiry can shorten the five-minute window and reviewed task actions remain eligible input',()=>{
 const brief=fixture();brief.expiresAt=now+1000;brief.readOnly=false;brief.taskCompletionAvailable=true;const result=generateBriefNarrative(brief,layout(),{now});assert.equal(result.available,true);assert.equal(result.expiresAt,now+1000);assert.deepEqual(generateBriefNarrative(brief,layout(),{now:now+1000}),{available:false});
});
test('canonical core output is accepted without mutating records, settings or saved title text',()=>{
 const owner='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',row={id:'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',owner_id:owner,visibility:'private',household_id:null,deleted_at:null,item_type:'note',section:'Personal Life',payload:{fictional:true,title:'Literal <b> saved title',body:'PRIVATE_BODY'},created_at:new Date(now).toISOString()};const brief={...privateWorkspaceBrief({rows:[row],ownerId:owner,now}),expiresAt:now+300000},preferences=only('notes'),beforeBrief=structuredClone(brief),beforeSettings=structuredClone(preferences),result=generateBriefNarrative(brief,preferences,{now});assert.equal(result.available,true);assert.match(text(result),/1 saved note is included/);assert.match(text(result),/Literal <b> saved title/);assert.doesNotMatch(text(result),/PRIVATE_BODY|<p>|<section>/);assert.deepEqual(brief,beforeBrief);assert.deepEqual(preferences,beforeSettings);
});
test('past supported events do not invalidate or enter the current selected-day narrative',()=>{
 const owner='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',base={owner_id:owner,visibility:'private',household_id:null,deleted_at:null,created_at:new Date(now).toISOString()},rows=[{...base,id:'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',item_type:'event',section:'Calendar',payload:{fictional:true,title:'PRIVATE_PAST_EVENT_TITLE',day:'2026-11-01',time:'09:00'}},{...base,id:'cccccccc-cccc-4ccc-8ccc-cccccccccccc',item_type:'task',section:'Work',payload:{fictional:true,title:'Current saved task',day:'2026-11-17',done:false}}],brief={...privateWorkspaceBrief({rows,ownerId:owner,now}),expiresAt:now+300000};assert.equal(brief.counts.supportedRecords,2);assert.equal(brief.counts.eventsToday,0);assert.equal(brief.counts.upcomingEvents,0);const result=generateBriefNarrative(brief,layout({length:'detailed',detail:'titles'}),{now});assert.equal(result.available,true);assert.match(text(result),/1 open task due on or before/);assert.doesNotMatch(text(result),/PRIVATE_PAST_EVENT|historical activity|past event/i);
});
function school(){const p='p'.repeat(43);return{readOnly:true,providerRead:false,checkedAt:new Date(now).toISOString(),expiresAt:now+1000,viewId:'v'.repeat(43),programs:[{schoolReadToken:p,title:'Saved program',progressMetric:'classes',done:1,total:2,percentage:50,courseCount:2}],courses:[0,1].map((n)=>({schoolReadToken:String(n).padStart(43,'s'),title:'Saved course '+n,code:'D'+n,term:'Term 1',status:n===0?'Completed':'In Progress',credits:3,officialOrder:n+1,studyOrder:2-n,targetDate:'',programReadToken:p,programTitle:'Saved program',association:'linked'}))};}
test('expanded School narrative uses complete verified course counts and bounded titles without merging task totals',()=>{const brief={...fixture(),schoolOverview:school()},result=generateBriefNarrative(brief,only('school'),{now});assert.equal(result.available,true);assert.equal(result.expiresAt,now+1000);assert.match(text(result),/1 saved program and 2 saved courses/);assert.match(text(result),/1 course is currently marked complete/);assert.match(text(result),/0 not started, 1 in progress, and 0 submitted/);assert.match(text(result),/Saved course 0/);assert.doesNotMatch(JSON.stringify(result),/schoolReadToken|programReadToken|officialOrder|studyOrder|transcript|assessments|notes|3 open tasks/);});
test('hidden or collapsed School facts cannot affect source expiry or narrative content',()=>{for(const display of ['hidden','collapsed']){const preferences=layout({length:'detailed',detail:'titles'});preferences.sections.find(s=>s.id==='school').display=display;const result=generateBriefNarrative({...fixture(),schoolOverview:{private:'DO_NOT_READ'}},preferences,{now});assert.equal(result.available,true);assert.equal(result.expiresAt,now+300000);assert.doesNotMatch(text(result),/School|program|course|DO_NOT_READ/);}});
test('School unavailability is not presented as zero and malformed or forged progress fails closed',()=>{for(const schoolOverview of [null,{available:false}]){const result=generateBriefNarrative({...fixture(),schoolOverview},only('school'),{now});assert.equal(result.available,true);assert.doesNotMatch(text(result),/0 saved|0 course/);}for(const change of [s=>s.programs[0].done=2,s=>s.courses[0].notes='PRIVATE_BODY',s=>s.programs[0].percentage=100,s=>s.providerRead=true]){const source=school();change(source);assert.deepEqual(generateBriefNarrative({...fixture(),schoolOverview:source},only('school'),{now}),{available:false});}});
test('short narrative excludes later School facts and their expiry even when the School section is expanded',()=>{const preferences=layout({length:'short',detail:'titles'});preferences.sections.find(s=>s.id==='school').display='expanded';const result=generateBriefNarrative({...fixture(),schoolOverview:school()},preferences,{now});assert.equal(result.expiresAt,now+300000);assert.doesNotMatch(text(result),/Saved course|saved program|marked complete/);assert.match(text(result),/Additional expanded sections/);});

test('expanded routines contribute a verified count and keep unrelated summary facts available',()=>{
 const brief=fixture();
 const preferences=only('routines','notes');
 assert.match(text(generateBriefNarrative(brief,preferences,{now})),/2 saved notes/);
 brief.routines={count:2,completed:1,rows:[{title:'Fictional routine',section:'Home',done:true},{title:'Fictional second routine',section:'Home',done:false}]};
 const result=generateBriefNarrative(brief,preferences,{now});
 assert.match(text(result),/2 saved routines scheduled for 2026-11-17: 1 due and 1 complete/);
 assert.match(text(result),/2 saved notes/);
 assert.doesNotMatch(text(result),/Fictional routine/);
 assert.doesNotMatch(text(generateBriefNarrative(brief,only('notes'),{now})),/routines/);
 const withExtraField=structuredClone(brief);
 withExtraField.routines.rows[0].description='Details outside the routine summary';
 assert.deepEqual(generateBriefNarrative(withExtraField,preferences,{now}),{available:false});
 brief.routines.completed=0;
 assert.deepEqual(generateBriefNarrative(brief,preferences,{now}),{available:false});
});

test('explicit source outages appear alongside verified facts and respect section visibility',()=>{
 const brief={...fixture(),projectOverview:{available:false},schoolOverview:{available:false}};
 const output=text(generateBriefNarrative(brief,only('eventsToday','projects','school'),{now}));
 assert.match(output,/1 saved workspace event overlaps 2026-11-17/);
 assert.match(output,/Saved project information is unavailable/);
 assert.match(output,/Saved School information is unavailable/);
 assert.doesNotMatch(output,/0 projects|0 courses/);
 assert.doesNotMatch(text(generateBriefNarrative(brief,only('eventsToday'),{now})),/unavailable/);
 assert.doesNotMatch(text(generateBriefNarrative(fixture(),only('projects','school'),{now})),/unavailable/);
});

test('expired optional sources retire independently while the selected day remains readable',()=>{
 const brief={...fixture(),projectOverview:projects(),schoolOverview:{...school(),expiresAt:now+10000}};
 brief.routines={count:1,completed:0,rows:[{title:brief.dueTasks[0].title,section:brief.dueTasks[0].section,done:false}]};
 const preferences=only('dueTasks','eventsToday','notes','projects','school','routines');
 const initial=generateBriefNarrative(brief,preferences,{now});
 assert.equal(initial.expiresAt,now+5000);
 const next=generateBriefNarrative(brief,preferences,{now:now+5000});
 assert.equal(next.expiresAt,now+10000);
 assert.match(text(next),/Saved project information is unavailable/);
 assert.doesNotMatch(text(next),/Open project/);
 assert.match(text(next),/saved program/);
 const last=generateBriefNarrative(brief,preferences,{now:now+10000});
 assert.equal(last.expiresAt,now+300000);
 assert.match(text(last),/Saved School information is unavailable/);
 assert.match(text(last),/2 saved notes/);
 assert.doesNotMatch(text(last),/Saved course/);
 for(const result of [initial,next,last]){
  const summary=text(result);
  assert.match(summary,/3 open tasks due/);
  assert.match(summary,/1 saved routine scheduled/);
  assert.match(summary,/1 saved workspace event overlaps/);
  assert.equal(summary.split('“'+brief.dueTasks[0].title+'”').length-1,1);
 }
});

test('short summaries keep source outage notices without displacing verified facts',()=>{
 const brief={...fixture(),projectOverview:{...projects(),expiresAt:now},schoolOverview:{available:false}};
 const preferences=only('dueTasks','eventsToday','projects','school');
 preferences.narrative.length='short';
 const result=generateBriefNarrative(brief,preferences,{now});
 assert.equal(result.available,true);
 assert.equal(result.expiresAt,now+300000);
 assert.match(text(result),/3 open tasks due/);
 assert.match(text(result),/1 saved workspace event overlaps/);
 assert.match(text(result),/Saved project information is unavailable/);
 assert.match(text(result),/Saved School information is unavailable/);
 assert.doesNotMatch(text(result),/Open project/);
});

test('only an expanded Bills section contributes a current selected-date count',()=>{
 const brief=fixture(),bills={day,total:11,expiresAt:now+5000};
 const preferences=only('bills','notes');
 const summary=generateBriefNarrative(brief,preferences,{now,bills});
 assert.match(text(summary),/11 saved bills due on 2026-11-17/);
 assert.equal(summary.expiresAt,bills.expiresAt);
 for(const options of [{now},{now:now+5000,bills},{now,bills:{...bills,day:'2026-11-18'}}]){
  const result=generateBriefNarrative(brief,preferences,options);
  assert.match(text(result),/2 saved notes/);
  assert.doesNotMatch(text(result),/bills due/);
 }
 assert.doesNotMatch(text(generateBriefNarrative(brief,only('notes'),{now,bills})),/bills due/);
});
