import {randomUUID} from 'node:crypto';
// Only fictional in-memory records. Never read local config, providers or keys.
import {createServer} from 'node:http';
import {makePrivateSessionPreview} from './private-session-preview-server.mjs';
const households=[
 {householdId:'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',name:'Fictional Birch Household',isOwner:true},
 {householdId:'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',name:'Fictional Maple Household',isOwner:false},
];
let householdLocked=false;
const fixtureHouseholdBrief={
 async unlockedSearchSections(){return householdLocked?[]:['Home'];},
 async listHouseholdBriefChoices(){return households;},
 async readHouseholdBriefDay(_token,{householdId,day,visibleSections}){
  const index=households.findIndex(choice=>choice.householdId===householdId);
  if(index<0)return null;
  return {day,dueTasks:visibleSections.includes('Home')?(index+1)*10+Number(day.slice(-2)):0,completedTasks:0,events:0};
 },
};
function makeFixtureBriefHistory() {
 const snapshots = new Map();
 return {
  store:{
   async insert(ownerId, snapshot) {
    const snapshotId = randomUUID();
    snapshots.set(snapshotId, {snapshotId, ownerId, ...snapshot});
    return snapshotId;
   },
   async list(ownerId, offset) {
    return [...snapshots.values()].filter(row=>row.ownerId===ownerId).reverse().slice(offset,offset+26);
   },
   async read(ownerId,snapshotId) {
    const row = snapshots.get(snapshotId);
    return row?.ownerId===ownerId ? row : null;
   }
  },
  canRead:()=>!householdLocked
 };
}
function makeApp(volume=0,taskVolume=0){return makePrivateSessionPreview({fixtures:true,fixtureBriefHistory:process.env.CC_TEST_BRIEF_HISTORY==='1'?makeFixtureBriefHistory():null,fixtureBrokerage:true,allowDocuments:true,previewPort:5316,serveWorkspace:true,allowBriefRead:true,allowHouseholdBrief:true,allowManualFinance:true,allowManualBudgets:true,allowManualBills:true,allowBriefLayout:true,allowWidgetLayouts:true,allowWidgetPages:true,allowWidgetLayoutHistory:true,allowCalendarPresentation:true,allowCalendarDayRead:true,allowSchoolRead:true,allowSchoolHistory:true,allowNoteHistory:true,allowTaskHistory:true,allowEventHistory:true,allowProjectHistory:true,allowSchoolEdit:true,allowSchoolIdentity:true,allowSchoolAcademic:true,allowSchoolRecords:true,allowSchoolStructure:true,allowSchoolRecovery:true,allowBriefDates:true,allowTaskWorkspace:true,allowProjects:true,allowProjectTaskLinks:true,allowProjectHierarchy:true,allowCommonTaskLinks:true,allowSavedSearches:true,allowSavedSearchHistory:true,allowNotesWorkspace:true,allowCalendarWorkspace:true,allowFavorites:true,allowOnboarding:true,allowQuickAddPreferences:true,allowHomeGroceries:true,allowHomeCleaning:true,allowHomeDeliveries:true,allowTaskCreate:true,allowTaskRead:true,allowTaskEdit:true,allowTaskCompletion:true,allowRecurringChores:true,allowTaskReopen:true,allowTaskDescriptions:true,allowTaskDescriptionEdit:true,allowTaskSubtasks:true,allowTaskChecklistEdit:true,allowTaskChecklistTitles:true,allowTaskChecklistStructure:true,allowNoteRead:true,allowNoteEdit:true,allowNoteCreate:true,allowLongNotes:true,allowEventCreate:true,allowEventEdit:true,allowEventDetails:true,allowAllDayEvents:true,allowEventRanges:true,allowSearch:true,allowSearchDates:true,allowTaskPriority:true,allowTaskPriorityLists:true,allowUndatedTasks:true,allowSmartTaskEntry:true,allowRecentlyDeleted:true,allowAppearance:true,allowAppearanceSave:true,allowAccessibleAppearance:true,allowCategoryColorPreferences:true,allowSavedFinanceRead:true,allowSavedTransactionsRead:true,allowSavedMailRead:true},{fixtureHouseholdBrief,fixtureCalendarVolume:volume,fixtureTaskVolume:taskVolume,configLoader:()=>{throw Error("Private config forbidden in browser fixtures");},apiFactory:()=>{throw Error("Real API forbidden in browser fixtures");}});}
let app=makeApp();
const server=createServer(async(req,res)=>{
 if(req.url==='/__test/household-lock'){
  if(req.method!=='POST'||req.headers.host!=='127.0.0.1:5316'||req.headers['x-cc-fictional-test']!=='household-lock-in-memory-only'||
     (req.headers.origin&&req.headers.origin!=='http://127.0.0.1:5316')){
   res.writeHead(403).end();return;
  }
  householdLocked=true;res.writeHead(204).end();return;
 }
 if(['/__test/reset','/__test/calendar-volume','/__test/task-volume'].includes(req.url)){const volume=req.url==='/__test/calendar-volume',tasks=req.url==='/__test/task-volume';if(req.method!=='POST'||req.headers.host!=='127.0.0.1:5316'||req.headers['x-cc-fictional-test']!==(volume?'calendar-volume-in-memory-only':tasks?'task-volume-in-memory-only':'reset-in-memory-only')||req.headers.origin&&req.headers.origin!=='http://127.0.0.1:5316'){res.writeHead(403).end();return;}await app.dispose();householdLocked=false;app=makeApp(volume?120:0,tasks?40:0);res.writeHead(204).end();return;}try{await app.server.listeners('request')[0](req,res);}catch{res.writeHead(500).end('Fictional fixture failed');}});
let closing=false;async function close(){if(closing)return;closing=true;server.close();await app.dispose();}
process.once('SIGINT',()=>void close());process.once('SIGTERM',()=>void close());server.once('error',()=>{console.error('Fictional browser fixture could not start.');void close();process.exitCode=1;});
server.listen(5316,'127.0.0.1',()=>console.log('Fictional browser tests only: http://127.0.0.1:5316/dev-dashboard.html'));
