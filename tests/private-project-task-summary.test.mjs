import test from 'node:test';import assert from 'node:assert/strict';import {projectTaskSummary} from '../server/private-project-task-summary.mjs';import {verifyProjectTaskSummary,renderProjectTaskSummary} from '../src/private-project-task-summary.mjs';import {projectProgress} from '../src/project-progress.mjs';
const now=Date.parse('2026-11-19T16:00:00Z'),project={id:'project',payload:{title:'Same title',status:'Active'}},tasks=Array.from({length:53},(_,n)=>({reference:{kind:n%2?'task':'school-step',recordId:'private-'+n},title:'Original '+n,section:n%2?'Work':'School',completed:n%3===0,recurring:false,projectIds:['project']})),snapshot={manualStatus:'Active',tasks,progress:projectProgress(tasks)},options={project,now,expiresAt:now+200000};
test('read-only summary pages original tasks with complete independent progress and no capabilities',()=>{const first=projectTaskSummary(snapshot,options),last=projectTaskSummary(snapshot,{...options,offset:50});assert.equal(first.tasks.length,50);assert.equal(last.tasks.length,3);assert.deepEqual(first.progress,last.progress);assert.equal(first.matchCount,53);assert.doesNotMatch(JSON.stringify(first),/recordId|private-|taskToken|description/);first.tasks[0].title='changed view';assert.equal(snapshot.tasks[0].title,'Original 0');});
test('summary verification refuses forged counts, authority fields, scope, date and academic types',()=>{const valid=projectTaskSummary(snapshot,options),check={now,projectTitle:'Same title',manualStatus:'Active',expiresAt:options.expiresAt};for(const patch of [{matchCount:52},{readOnly:false},{manualStatus:'Completed'},{expiresAt:now},{expiresAt:options.expiresAt+1},{includeSubprojects:true},{projectToken:'secret'},{tasks:[...valid.tasks,{...valid.tasks[0]}]}])assert.throws(()=>verifyProjectTaskSummary({...valid,...patch},check));for(const patch of [{recordId:'secret'},{sourceKind:'note'},{recurring:true},{section:'Work'},{direct:false},{inheritedProjectCount:1}]){const v=structuredClone(valid);Object.assign(v.tasks[0],patch);assert.throws(()=>verifyProjectTaskSummary(v,check));}});
test('empty and subproject summaries keep manual status and never fabricate percentages',()=>{const empty=projectTaskSummary({...snapshot,tasks:[],progress:projectProgress([])},options);assert.equal(empty.progress.percentage,null);const child={...tasks[0],projectIds:['child']},v=projectTaskSummary({...snapshot,tasks:[child],progress:projectProgress([child])},{...options,includeSubprojects:true,hierarchyAvailable:true});assert.equal(v.manualStatus,'Active');assert.equal(v.tasks[0].direct,false);assert.equal(v.tasks[0].inheritedProjectCount,1);assert.throws(()=>projectTaskSummary(snapshot,{...options,offset:100}));});

test('summary preserves valid original title whitespace and multiline academic steps without normalizing source text',()=>{const academic={...tasks[0],title:' \nOriginal <academic> step\n '},manual={...tasks[1],title:' Original manual task '},v=projectTaskSummary({...snapshot,tasks:[academic,manual],progress:projectProgress([academic,manual])},options);assert.equal(v.tasks[0].title,academic.title);assert.equal(v.tasks[1].title,manual.title);});

test('the progress indicator counts the full original set on every page and omits empty progress',()=>{
 for(const offset of [0,50]){
  const summary=projectTaskSummary(snapshot,{...options,offset});
  assert.match(renderProjectTaskSummary(summary),/<progress [^>]*value="18" max="53"><\/progress>/);
 }
 const empty=projectTaskSummary({...snapshot,tasks:[],progress:projectProgress([])},options);
 assert.doesNotMatch(renderProjectTaskSummary(empty),/<progress /);
});

test('linked project summaries show overrides and inherited colors without original identifiers',async()=>{
 const {withRecordColors}=await import('../server/private-record-color.mjs');
 const id='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
 const entries=[tasks[0],{...tasks[1],reference:{kind:'task',recordId:id}}];
 const display=withRecordColors(null,{sections:{Work:'warning',School:'accent'},items:{[id]:'inherit'}},{includeSection:true});
 const result=projectTaskSummary({...snapshot,tasks:entries,progress:projectProgress(entries)},{...options,display});
 assert.deepEqual(result.tasks.map(row=>row.displayColor),['accent','inherit']);
 assert.doesNotMatch(JSON.stringify(result),new RegExp(id));
 assert.match(renderProjectTaskSummary(result),/data-category-color="accent"/);
 result.tasks[0].displayColor='unexpected';
 assert.throws(()=>verifyProjectTaskSummary(result,{...options,projectTitle:'Same title',manualStatus:'Active'}));
});
