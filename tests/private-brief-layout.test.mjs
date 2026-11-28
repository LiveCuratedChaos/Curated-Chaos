import test from 'node:test';import assert from 'node:assert/strict';
import {BRIEF_SECTIONS,defaultBriefLayout,validateBriefLayout} from '../src/private-brief-layout.mjs';
test('Brief layout defaults include every supported section and keep completed work collapsed',()=>{
 const first=defaultBriefLayout(),second=defaultBriefLayout();assert.equal(first.schemaVersion,8);assert.equal(first.sections.length,16);assert.deepEqual(first.sections.map(section=>section.id),BRIEF_SECTIONS.map(section=>section.id));assert.equal(first.sections.find(section=>section.id==='completedTasks').display,'collapsed');assert.ok(first.sections.filter(section=>!['completedTasks','school','bills','routines'].includes(section.id)).every(section=>section.display==='expanded'));first.sections.reverse();first.sections[0].display='hidden';assert.notDeepEqual(first,second);assert.deepEqual(defaultBriefLayout(),second);
});
test('all sections can be ordered, collapsed or hidden without dropping their identity',()=>{
 const value=defaultBriefLayout();value.sections.reverse();value.sections[0].display='hidden';value.sections[1].display='collapsed';const before=structuredClone(value),validated=validateBriefLayout(value);assert.deepEqual(validated,before);validated.sections[0].display='expanded';assert.deepEqual(value,before);
});
test('future schemas, unknown fields, duplicate or missing sections and invalid displays fail closed',()=>{
 for(const value of [null,[],{}, {...defaultBriefLayout(),schemaVersion:7},{...defaultBriefLayout(),extra:true},{...defaultBriefLayout(),sections:[]},{...defaultBriefLayout(),sections:{}}])assert.throws(()=>validateBriefLayout(value));
 for(const change of [v=>v.sections.pop(),v=>v.sections.push({id:'extra',display:'expanded'}),v=>v.sections[1]={...v.sections[0]},v=>v.sections[0].id='unknown',v=>v.sections[0].display='open',v=>v.sections[0].extra=true,v=>delete v.sections[0].display,v=>delete v.sections[0],v=>v.sections[0]=null]){const value=defaultBriefLayout();change(value);assert.throws(()=>validateBriefLayout(value));}
});
test('strict legacy layout is read as version three with legacy date defaults and no source mutation',()=>{
 const legacy={schemaVersion:1,sections:defaultBriefLayout().sections.slice(0,8).toReversed()},before=structuredClone(legacy),value=validateBriefLayout(legacy);assert.equal(value.schemaVersion,8);assert.deepEqual(value.dateView,{mode:'single',range:'rolling',weekStart:0});assert.deepEqual(value.sections,[...legacy.sections,{id:'school',display:'hidden'},{id:'bills',display:'hidden'},{id:'routines',display:'hidden'},...defaultBriefLayout().sections.slice(11)]);assert.deepEqual(legacy,before);value.dateView.mode='week';value.sections[0].display='hidden';assert.deepEqual(legacy,before);assert.throws(()=>validateBriefLayout({...legacy,dateView:{mode:'single',range:'rolling',weekStart:0}}));
});
test('current layout accepts each date mode and range with independent configured week starts',()=>{
 for(const mode of ['single','strip','week'])for(const range of ['rolling','calendar'])for(let weekStart=0;weekStart<7;weekStart++){const value={...defaultBriefLayout(),dateView:{mode,range,weekStart}};assert.deepEqual(validateBriefLayout(value),value);}
 const first=defaultBriefLayout();first.dateView.weekStart=6;assert.equal(defaultBriefLayout().dateView.weekStart,0);
});
test('current layout rejects incomplete, widened or coerced date presentation preferences',()=>{
 for(const dateView of [null,[],{}, {mode:'week',range:'calendar'}, {mode:'week',range:'calendar',weekStart:0,extra:true}, {mode:'month',range:'calendar',weekStart:0}, {mode:'week',range:'seven',weekStart:0}, {mode:'week',range:'calendar',weekStart:'0'}, {mode:'week',range:'calendar',weekStart:true}, {mode:'week',range:'calendar',weekStart:0.1}, {mode:'week',range:'calendar',weekStart:-1}, {mode:'week',range:'calendar',weekStart:7}])assert.throws(()=>validateBriefLayout({...defaultBriefLayout(),dateView}));
});
test('version two date preferences canonicalize to version three narrative defaults without mutation',()=>{
 const original={schemaVersion:2,sections:defaultBriefLayout().sections.slice(0,8),dateView:{mode:'week',range:'calendar',weekStart:1}},before=structuredClone(original),value=validateBriefLayout(original);assert.deepEqual(value,{...original,schemaVersion:8,refresh:defaultBriefLayout().refresh,sections:[...original.sections,{id:'school',display:'hidden'},{id:'bills',display:'hidden'},{id:'routines',display:'hidden'},...defaultBriefLayout().sections.slice(11)],narrative:{length:'standard',detail:'overview',tone:'elegant-warm'}});assert.deepEqual(original,before);value.narrative.length='short';assert.deepEqual(original,before);assert.throws(()=>validateBriefLayout({...original,narrative:defaultBriefLayout().narrative}));
});
test('version three accepts approved narrative preferences and rejects unknown or coerced settings',()=>{
 for(const length of ['short','standard','detailed'])for(const detail of ['overview','titles'])for(const tone of ['elegant-warm','professional','gentle']){const value={...defaultBriefLayout(),narrative:{length,detail,tone}};assert.deepEqual(validateBriefLayout(value),value);}
 for(const narrative of [undefined,null,[],{}, {length:'short',detail:'overview'}, {length:'short',detail:'overview',tone:'gentle',extra:true}, {length:'long',detail:'overview',tone:'gentle'}, {length:'short',detail:'full',tone:'gentle'}, {length:'short',detail:'overview',tone:'cheerful'}, {length:true,detail:'overview',tone:'gentle'}])assert.throws(()=>validateBriefLayout({...defaultBriefLayout(),narrative}));const value=defaultBriefLayout();value.narrative.length='short';assert.equal(defaultBriefLayout().narrative.length,'standard');
});
test('version three canonicalization appends hidden School while preserving every saved presentation setting',()=>{const source={narrative:defaultBriefLayout().narrative,dateView:defaultBriefLayout().dateView,schemaVersion:3,sections:defaultBriefLayout().sections.slice(0,8).toReversed()},before=structuredClone(source),result=validateBriefLayout(source);assert.equal(result.schemaVersion,8);assert.deepEqual(result.sections,[...source.sections,{id:'school',display:'hidden'},{id:'bills',display:'hidden'},{id:'routines',display:'hidden'},...defaultBriefLayout().sections.slice(11)]);assert.deepEqual(source,before);assert.equal(defaultBriefLayout().sections.find(s=>s.id==='school').display,'hidden');for(const sections of [result.sections.slice(0,8),[...result.sections.slice(0,8),{id:result.sections[0].id,display:'hidden'}]])assert.throws(()=>validateBriefLayout({...result,sections}));});

test('version four preserves the saved School layout and appends an opt-in Bills section',()=>{
 const current=defaultBriefLayout(),old={narrative:current.narrative,dateView:current.dateView,schemaVersion:4,sections:current.sections.slice(0,9).toReversed()};
 old.sections.find(s=>s.id==='school').display='expanded';
 const before=structuredClone(old);
 const updated=validateBriefLayout(old);
 assert.deepEqual(old,before);
 assert.deepEqual(updated.sections,[...old.sections,{id:'bills',display:'hidden'},{id:'routines',display:'hidden'},...defaultBriefLayout().sections.slice(11)]);
 assert.throws(()=>validateBriefLayout({...old,sections:[...old.sections.slice(1),{id:'bills',display:'expanded'}]}));
});

test('both legacy version seven formats upgrade without losing saved preferences',()=>{
 const defaults=defaultBriefLayout();
 const refresh={morning:false,recordChanges:true};
 const mac={...defaults,schemaVersion:7,refresh,sections:defaults.sections.slice(0,11).reverse()};
 const macResult=validateBriefLayout(mac);
 assert.deepEqual(macResult.refresh,refresh);
 assert.deepEqual(macResult.sections.slice(0,11),mac.sections);
 assert.deepEqual(macResult.sections.slice(11),defaults.sections.slice(11));

 const {refresh:unusedRefresh,...layout}=defaults;
 const worker={...layout,schemaVersion:7,sections:layout.sections.toReversed()};
 worker.sections[0].display='hidden';
 const workerResult=validateBriefLayout(worker);
 assert.deepEqual(workerResult.sections,worker.sections);
 assert.deepEqual(workerResult.refresh,defaults.refresh);
 assert.deepEqual(validateBriefLayout(workerResult),workerResult);
 assert.throws(()=>validateBriefLayout({...worker,refresh}));
});
