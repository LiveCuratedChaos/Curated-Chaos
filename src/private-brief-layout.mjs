// Presentation preferences only. Hidden sections never change record access.
export const BRIEF_SECTIONS=Object.freeze([
 {id:'dueTasks',label:'Due tasks'},
 {id:'upcomingTasks',label:'Upcoming tasks'},
 {id:'undatedTasks',label:'Tasks without a due date'},
 {id:'completedTasks',label:'Completed tasks'},
 {id:'eventsToday',label:'Today’s events'},
 {id:'upcomingEvents',label:'Upcoming events'},
 {id:'notes',label:'Notes'},
 {id:'projects',label:'Projects'},
 {id:'school',label:'School'},
 {id:'bills',label:'Bills due'},
 {id:'routines',label:'Routines'},
 {id:'savedMail',label:'Saved email'},
 {id:'savedAccounts',label:'Saved financial accounts'},
 {id:'savedTransactions',label:'Saved financial transactions'},
 {id:'pendingApprovals',label:'Pending Approvals'},
 {id:'household',label:'Household Brief'}
].map(section=>Object.freeze(section)));
export const BRIEF_ADDITIONAL_SOURCES=Object.freeze(BRIEF_SECTIONS.slice(11));
const defaultRefresh=()=>({morning:true,recordChanges:true});
const defaultDateView=()=>({mode:'single',range:'rolling',weekStart:0});
const defaultNarrative=()=>({length:'standard',detail:'overview',tone:'elegant-warm'});
export function defaultBriefLayout(){return{schemaVersion:8,refresh:defaultRefresh(),sections:BRIEF_SECTIONS.map(({id})=>({id,display:['school','bills','routines'].includes(id)?'hidden':id==='completedTasks'?'collapsed':'expanded'})),dateView:defaultDateView(),narrative:defaultNarrative()};}
export function validateBriefLayout(value){
 const fail=()=>{throw Error('Supported Brief section layout required.');};
 if(!value||typeof value!=='object'||Array.isArray(value)||![1,2,3,4,5,6,7,8].includes(value.schemaVersion))fail();
 const version=value.schemaVersion,keys=Object.keys(value).sort().join(',');
 const refreshLayout=version===8||version===7&&keys==='dateView,narrative,refresh,schemaVersion,sections';
 const sourceLayout=version===8||version===7&&!refreshLayout;
 const expectedKeys=refreshLayout?'dateView,narrative,refresh,schemaVersion,sections':version===1?'schemaVersion,sections':version===2?'dateView,schemaVersion,sections':'dateView,narrative,schemaVersion,sections';
 const count=sourceLayout?16:version<4?8:version===4?9:version===5?10:11;
 if(keys!==expectedKeys||!Array.isArray(value.sections)||value.sections.length!==count)fail();
 const seen=new Set(),sections=[];
 for(const section of value.sections){
  if(!section||typeof section!=='object'||Array.isArray(section)||Object.keys(section).sort().join(',')!=='display,id'||!BRIEF_SECTIONS.slice(0,count).some(({id})=>id===section.id)||seen.has(section.id)||!['expanded','collapsed','hidden'].includes(section.display))fail();
  seen.add(section.id);sections.push({id:section.id,display:section.display});
 }
 if(value.schemaVersion<4)sections.push({id:'school',display:'hidden'});
 if(value.schemaVersion<5)sections.push({id:'bills',display:'hidden'});
 if(value.schemaVersion<6)sections.push({id:'routines',display:'hidden'});
 if(!sourceLayout)sections.push(...BRIEF_ADDITIONAL_SOURCES.map(({id})=>({id,display:'expanded'})));
 const dates=value.schemaVersion===1?defaultDateView():value.dateView;
 if(!dates||typeof dates!=='object'||Array.isArray(dates)||Object.keys(dates).sort().join(',')!=='mode,range,weekStart'||!['single','strip','week'].includes(dates.mode)||!['rolling','calendar'].includes(dates.range)||!Number.isInteger(dates.weekStart)||dates.weekStart<0||dates.weekStart>6)fail();
 const narrative=value.schemaVersion<3?defaultNarrative():value.narrative;
 if(!narrative||typeof narrative!=='object'||Array.isArray(narrative)||Object.keys(narrative).sort().join(',')!=='detail,length,tone'||!['short','standard','detailed'].includes(narrative.length)||!['overview','titles'].includes(narrative.detail)||!['elegant-warm','professional','gentle'].includes(narrative.tone))fail();
 const refresh=refreshLayout?value.refresh:defaultRefresh();
 if((!refresh||typeof refresh!=='object'||Object.keys(refresh).sort().join(',')!=='morning,recordChanges'||typeof refresh.morning!=='boolean'||typeof refresh.recordChanges!=='boolean'))fail();
 return{schemaVersion:8,refresh:{morning:refresh.morning,recordChanges:refresh.recordChanges},sections,dateView:{mode:dates.mode,range:dates.range,weekStart:dates.weekStart},narrative:{length:narrative.length,detail:narrative.detail,tone:narrative.tone}};
}
