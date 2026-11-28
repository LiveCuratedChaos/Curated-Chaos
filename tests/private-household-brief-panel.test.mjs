import test from 'node:test';
import assert from 'node:assert/strict';
import {createHouseholdBriefPanel} from '../src/private-household-brief-panel.mjs';

test('Household Brief follows the selected date and clears revoked membership counts',async()=>{
 let day='2026-11-28',allowed=true;
 const requests=[];
 const panel=createHouseholdBriefPanel({context:()=>({day}),onChange:()=>{},client:{
  householdBriefChoices:async()=>({choices:allowed?[{householdId:'fictional',name:'Fictional & Home'}]:[]}),
  householdBriefDay:async fields=>{
   requests.push(fields);
   return {summary:{day:fields.day,dueTasks:1,completedTasks:2,events:3}};
  }
 }});
 await panel.open();
 assert.match(panel.render(),/Fictional &amp; Home/);
 assert.deepEqual(requests,[]);
 await panel.select('fictional');
 assert.match(panel.render(),/2026-11-28 · 1 due tasks · 2 completed tasks · 3 events/);
 panel.clearCounts();
 day='2026-11-29';
 assert.doesNotMatch(panel.render(),/due tasks/);
 panel.recheck();
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(requests.at(-1).day,day);
 assert.match(panel.render(),/2026-11-29/);
 allowed=false;
 panel.recheck();
 assert.doesNotMatch(panel.render(),/due tasks/);
 await new Promise(resolve=>setImmediate(resolve));
 assert.match(panel.render(),/No Households are available/);
 assert.doesNotMatch(panel.render(),/Fictional &amp; Home|due tasks/);
});

test('Household Brief ignores a count response after losing the session',async()=>{
 let reply;
 const panel=createHouseholdBriefPanel({context:()=>({day:'2026-11-28'}),onChange:()=>{},client:{
  householdBriefChoices:async()=>({choices:[{householdId:'fictional',name:'Fictional Home'}]}),
  householdBriefDay:()=>new Promise(resolve=>{reply=resolve;})
 }});
 await panel.open();
 const reading=panel.select('fictional');
 panel.reset();
 reply({summary:{day:'2026-11-28',dueTasks:1,completedTasks:2,events:3}});
 await reading;
 assert.doesNotMatch(panel.render(),/Fictional Home|due tasks/);
});

test('summary expires independently and cannot reappear after relock clears an in-flight read',async()=>{
 const day='2026-11-28';
 let now=0,release;
 const panel=createHouseholdBriefPanel({clock:()=>now,context:()=>({day}),onChange:()=>{},client:{
  householdBriefChoices:async()=>({choices:[{householdId:'fictional',name:'Fictional Home'}]}),
  householdBriefDay:()=>new Promise(resolve=>{release=resolve;})
 }});
 const summary={day,dueTasks:1,completedTasks:2,events:3};
 await panel.open();
 const initial=panel.select('fictional');
 release({summary});
 await initial;
 assert.deepEqual(panel.currentSummary(),summary);
 now+=30000;
 assert.equal(panel.currentSummary(),null);
 assert.doesNotMatch(panel.render(),/due tasks/);
 const late=panel.select('fictional');
 panel.clearCounts();
 release({summary});
 await late;
 assert.equal(panel.currentSummary(),null);
 assert.doesNotMatch(panel.render(),/due tasks/);
});
