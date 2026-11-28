import test from 'node:test';
import assert from 'node:assert/strict';
import {createPrivateHouseholdBrief} from '../server/private-household-brief.mjs';

const actor={accessToken:'fictional-session'};
const selection={householdId:'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',day:'2026-11-28'};
test('Household Brief forwards only server-verified sections and keeps authorized zero counts',async()=>{
 const result={day:selection.day,dueTasks:0,completedTasks:0,events:0};
 const api={
  listHouseholdBriefChoices:async token=>{assert.equal(token,actor.accessToken);return [];},
  readHouseholdBriefDay:async(token,scope)=>{
   assert.equal(token,actor.accessToken);
   assert.deepEqual(scope,{...selection,visibleSections:['Home','Calendar']});
   return result;
  }
 };
 const reader=createPrivateHouseholdBrief({api,unlockedSections:async value=>{
  assert.equal(value,actor);
  return ['Calendar','Documents','Home'];
 }});
 assert.deepEqual(await reader.choices(actor),[]);
 assert.deepEqual(await reader.day(actor,selection),result);
});
test('Household Brief drops a response if a section relocks during the read',async()=>{
 let sections=['Home'];
 const reader=createPrivateHouseholdBrief({
  unlockedSections:async()=>sections,
  api:{listHouseholdBriefChoices:async()=>[],readHouseholdBriefDay:async()=>{
   sections=[];
   return {day:selection.day,dueTasks:1,completedTasks:0,events:0};
  }}
 });
 await assert.rejects(reader.day(actor,selection),/scope changed/);
});
test('Household Brief never reads counts when lock scope is unavailable',async()=>{
 const reader=createPrivateHouseholdBrief({
  unlockedSections:async()=>null,
  api:{listHouseholdBriefChoices:async()=>[],readHouseholdBriefDay:async()=>assert.fail('Unexpected read')}
 });
 await assert.rejects(reader.day(actor,selection),/scope unavailable/);
});
