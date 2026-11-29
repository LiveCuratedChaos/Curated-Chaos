import test from 'node:test';import assert from 'node:assert/strict';
import {curationDevice,curationWidgetSource,renderPrivateCuration,widgetSearchSection} from '../src/private-curation-canvas.mjs';
import {defaultWidgetLayouts} from '../src/private-widget-layout.mjs';import {escapeHtml} from '../src/core.mjs';
function source(){return{counts:{dueTasks:2,upcomingTasks:1,undatedTasks:1,eventsToday:1,upcomingEvents:0,notes:1},dueTasks:[{title:'Exact <Work>',section:'Work'},{title:'Exact Home',section:'Home'}],upcomingTasks:[{title:'Later Work',section:'Work'}],undatedTasks:[{title:'No date Work',section:'Work'}],eventsToday:[{title:'Saved event',section:'Calendar'}],upcomingEvents:[],notes:[{title:'Saved note',section:'Personal Life'}]};}
const renderList=(rows,total)=>'<p>'+rows.length+' of '+total+'</p>'+rows.map(row=>'<strong>'+escapeHtml(row.title)+'</strong>').join('');
test('Curation uses original independent screen instances filters limits widths and hidden settings without normalizing saved values',()=>{
 const layouts=defaultWidgetLayouts(),task=layouts.desktop.find(w=>w.type==='tasks');task.title='Work <only>';task.filter='Work';task.limit=2;layouts.desktop=[task,{...task,id:'independent-home',filter:'Home',title:'Home only',width:'full'},{...task,id:'hidden-copy',title:'Hidden title',hidden:true}];layouts.phone=[];const before=structuredClone(layouts),html=renderPrivateCuration({layouts,data:source(),expiresAt:100,now:1,renderList,links:{tasks:true}});assert.match(html,/Work &lt;only&gt;/);assert.match(html,/Exact &lt;Work&gt;/);assert.match(html,/Later Work/);assert.doesNotMatch(html,/No date Work|Hidden title/);assert.match(html,/Home only/);assert.match(html,/cc-widget-full/);assert.equal((html.match(/data-private-curation-widget=/g)||[]).length,2);assert.equal((html.match(/Browse all tasks/g)||[]).length,2);assert.deepEqual(layouts,before);assert.match(renderPrivateCuration({layouts,device:'phone',data:source(),expiresAt:100,now:1,renderList}),/No widgets are visible/);assert.deepEqual([curationDevice(390),curationDevice(679),curationDevice(680),curationDevice(1019),curationDevice(1020) ],['phone','phone','tablet','tablet','desktop']);
});
test('capped filtered sources never claim there are no matching personal records and missing section authority refuses disclosure',()=>{
 const data=source(),widget={id:'work-widget',type:'tasks',width:'half',hidden:false,filter:'School',limit:4};data.counts.dueTasks=200;const result=curationWidgetSource(widget,data);assert.equal(result.filteredPreview,true);assert.equal(result.rows.length,0);const layouts=defaultWidgetLayouts();layouts.desktop=[widget];const html=renderPrivateCuration({layouts,data,expiresAt:100,now:1,renderList});assert.match(html,/No matching titles in this loaded preview/);assert.doesNotMatch(html,/No matching saved items/);delete data.notes[0].section;const notes={...widget,type:'notes',filter:'Personal Life'};assert.deepEqual(curationWidgetSource(notes,data),{available:false,filterUnavailable:true});layouts.desktop=[notes];const limited=renderPrivateCuration({layouts,data,expiresAt:100,now:1,renderList});assert.doesNotMatch(limited,/Saved note/);assert.match(limited,/area filter cannot be verified/);
});
test('unavailable sources expiry and malformed saved layouts cannot become fabricated empty data or legacy routes',()=>{
 const layouts=defaultWidgetLayouts(),data=source(),html=renderPrivateCuration({layouts,data,expiresAt:100,now:1,renderList});assert.match(html,/widget source is unavailable/);assert.doesNotMatch(html,/dev-life|dev-agenda|dev-workspace|dev-api/);assert.doesNotMatch(renderPrivateCuration({layouts,data,expiresAt:1,now:1,renderList}),/Exact|Saved note|Saved event/);const future=structuredClone(layouts);future.desktop[0].future='Keep unsupported';assert.throws(()=>renderPrivateCuration({layouts:future,data,expiresAt:100,now:1,renderList}));data.counts.dueTasks=0;assert.throws(()=>renderPrivateCuration({layouts,data,expiresAt:100,now:1,renderList}));
});

test('individual note and project widgets show only their current original reader and recovery capabilities',()=>{const alias='0f9f1b7a-5d5d-4f89-a910-21e1aaf8dd61',projectAlias='1f9f1b7a-5d5d-4f89-a910-21e1aaf8dd61',noteToken='n'.repeat(43),recordToken='r'.repeat(43),projectReadToken='p'.repeat(43),layouts=defaultWidgetLayouts();layouts.desktop=[{...layouts.desktop.find(w=>w.type==='notes'),sourceAssociationId:alias},{id:'project-widget',type:'projects',width:'half',hidden:false,filter:'all',limit:6,sourceAssociationId:projectAlias}];const data={widgetSources:{[alias]:{type:'note',title:'Selected note',displayColor:'warning',section:'Personal Life',noteToken,recordToken,expiresAt:180},[projectAlias]:{type:'project',title:'Selected project',displayColor:'positive',section:'Work',status:'Active',projectReadToken,expiresAt:180}}};const html=renderPrivateCuration({layouts,data,expiresAt:200,now:100,renderList});assert.match(html,/data-category-color="warning"><strong>Selected note/);assert.match(html,/data-category-color="positive"><strong>Selected project/);assert.match(html,/data-private-note="n{43}"/);assert.match(html,/data-private-record-review="r{43}"/);assert.match(html,/Selected project/);assert.match(html,/data-private-search-project="p{43}"/);assert.doesNotMatch(html,/sourceAssociationId|record_id|dddddddd/);const stale=renderPrivateCuration({layouts,data:{widgetSources:{...data.widgetSources,[alias]:{...data.widgetSources[alias],expiresAt:90}}},expiresAt:200,now:100,renderList});assert.match(stale,/unavailable or expired/);});

test('private Curation navigation is explicit and points to the cookie canvas rather than the legacy workspace',async()=>{
 const {renderConnectedShell}=await import('../src/dev-cloud-shell.mjs');const off=renderConnectedShell('Body',{privateReadOnly:true}),on=renderConnectedShell('Body',{privateWorkspace:true,privateCurationWorkspace:true,active:'curation'});assert.doesNotMatch(off,/dev-curation/);assert.equal((on.match(/href="\/dev-curation.html"/g)||[]).length,2);assert.match(on,/THE CURATION/);assert.doesNotMatch(on,/dev-workspace|Development QA tools/);
});

test('compact Search respects enabled access, scoped pages and locked or expired widget layouts',()=>{
 const layouts=defaultWidgetLayouts();
 layouts.phone=[{id:'phone-search',type:'search',width:'full',hidden:false,filter:'Personal Life'}];
 const render=options=>renderPrivateCuration({layouts,device:'phone',data:source(),expiresAt:100,now:1,renderList,...options});
 assert.match(render({}),/Workspace search is unavailable/);
 assert.match(render({searchEnabled:true}),/data-private-widget-search="phone-search"/);
 const scoped=render({searchEnabled:true,scopedSearch:true});
 assert.match(scoped,/href="\/dev-dashboard\.html#workspace-search-personal-life"/);
 assert.equal(widgetSearchSection('#workspace-search-personal-life'),'Personal Life');
 assert.equal(widgetSearchSection('#workspace-search-private-title'),null);
 assert.doesNotMatch(render({searchEnabled:true,scopedSearch:true,searchBlocked:true}),/href=/);
 assert.match(render({searchEnabled:true,searchBlocked:true}),/data-private-widget-search="phone-search" disabled/);
 assert.doesNotMatch(render({searchEnabled:true,now:100}),/data-private-widget-search/);
 layouts.phone[0].hidden=true;
 assert.doesNotMatch(render({searchEnabled:true}),/data-private-widget-search/);
});

test('Curation widget accents follow saved domain colors without exposing item choices',()=>{
 const layouts=defaultWidgetLayouts();
 layouts.desktop=[
  {id:'study',type:'school',width:'half',hidden:false,filter:'all'},
  {id:'spending',type:'budget',width:'half',hidden:false,filter:'all'},
  {id:'cleaning',type:'cleaning',width:'half',hidden:false,filter:'Home'},
  {id:'filtered-work',type:'tasks',width:'half',hidden:false,filter:'Work'},
  {id:'everywhere',type:'tasks',width:'half',hidden:false,filter:'all'}
 ];
 const itemId='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
 const html=renderPrivateCuration({layouts,data:source(),expiresAt:100,now:1,renderList,
  categoryColors:{sections:{School:'positive',Finances:'warning',Home:'accent',Work:'positive'},items:{[itemId]:'warning'}}});
 for(const [id,color] of [['study','positive'],['spending','warning'],['cleaning','accent'],['filtered-work','positive'],['everywhere','inherit']]){
  assert.ok(html.includes('data-private-curation-widget="'+id+'" data-category-color="'+color+'"'));
 }
 assert.ok(!html.includes(itemId));
});
