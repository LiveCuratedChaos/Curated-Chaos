import test from 'node:test';
import assert from 'node:assert/strict';
import {createQuickAddVoice} from '../src/private-quick-add-voice.mjs';
function setup({secure=true,local=true,available,install}={}){
 const runs=[];let text='Existing',active=true,identity={};
 class Recognition{
  constructor(){this.abortCount=0;runs.push(this);}
  start(){this.started=this.processLocally;}
  abort(){this.abortCount++;}
 }
 if(local)Object.defineProperty(Recognition.prototype,'processLocally',{value:false,writable:true});
 if(available)Recognition.available=available;
 if(install)Recognition.install=install;
 const panel=createQuickAddVoice({Recognition,secure,source:()=>active?{identity,text:()=>text,limit:140,label:'title',apply:value=>{text=value;}}:null,onChange:()=>{}});
 const click=id=>panel.click({target:{closest:key=>key==='#quick-voice-'+id?{}:null}});
 return{panel,runs,click,get text(){return text;},switchDraft(){identity={};},signOut(){active=false;}};
}
test('dictation starts on explicit action, requires on-device mode, and inserts only confirmed editable text',()=>{
 const s=setup();assert.match(s.panel.render(),/Dictate title on this device/);assert.equal(s.runs.length,0);
 s.click('start');const engine=s.runs[0];assert.equal(engine.started,true);assert.equal(engine.interimResults,false);
 engine.onresult({results:[{isFinal:false,0:{transcript:'partial'}}]});assert.equal(s.text,'Existing');
 engine.onresult({results:[{isFinal:true,0:{transcript:'<milk>'}}]});assert.equal(engine.abortCount,1);assert.equal(engine.onresult,null);
 assert.match(s.panel.render(),/&lt;milk&gt;/);assert.equal(s.text,'Existing');
 s.panel.input({target:{name:'quick-voice-transcript',value:'two cartons'}});s.click('use');assert.equal(s.text,'Existing two cartons');assert.doesNotMatch(s.panel.render(),/two cartons/);
});
test('cancelling, changing editor, signing out and device recognition failure discard pending results',()=>{
 for(const reason of ['cancel','draft','logout','error']){
  const s=setup();s.click('start');const engine=s.runs[0],late=engine.onresult;
  if(reason==='cancel')s.click('discard');
  if(reason==='draft'){s.switchDraft();s.panel.render();}
  if(reason==='logout'){s.signOut();s.panel.render();}
  if(reason==='error')engine.onerror({error:'service-not-allowed'});
  late({results:[{isFinal:true,0:{transcript:'unexpected'}}]});assert.equal(s.text,'Existing');assert.equal(engine.abortCount,1);assert.doesNotMatch(s.panel.render(),/unexpected|Use this text/);assert.equal(s.runs.length,1);
 }
});
test('unsupported or insecure recognition cannot fall back to another service or request a microphone',()=>{
 for(const options of [{secure:false},{local:false}]){const s=setup(options);assert.equal(s.panel.render(),'');s.click('start');assert.equal(s.runs.length,0);}
});

test('a missing local language pack requires explicit install and a separate dictation action',async()=>{
 let ready=false,installs=0;
 const s=setup({
  available:async options=>{assert.deepEqual(options,{langs:['en-US'],processLocally:true});return ready?'available':'downloadable';},
  install:async options=>{assert.equal(options.processLocally,true);installs++;ready=true;return true;},
 });
 s.click('start');await Promise.resolve();
 assert.match(s.panel.render(),/Install on-device English/);assert.equal(s.runs.length,0);assert.equal(installs,0);
 s.click('install');await Promise.resolve();
 assert.match(s.panel.render(),/On-device English is ready/);assert.equal(s.runs.length,0);
 s.click('start');await Promise.resolve();
 assert.equal(s.runs[0].started,true);
 s.panel.reset();
});

test('a late availability check cannot start a microphone for a different draft',async()=>{
 let resolve;
 const s=setup({available:()=>new Promise(done=>{resolve=done;})});
 s.click('start');s.switchDraft();s.panel.render();resolve('available');await Promise.resolve();
 assert.equal(s.runs.length,0);
});

test('recognition errors distinguish microphone capture, local service and missing speech',()=>{
 for(const [code,message] of [
  ['audio-capture',/could not capture microphone audio/],
  ['service-not-allowed',/refused its on-device speech service/],
  ['language-not-supported',/could not use on-device English/],
  ['no-speech',/did not detect speech/],
 ]){
  const s=setup();
  s.click('start');
  const [engine]=s.runs;
  engine.onerror({error:code});
  assert.match(s.panel.render(),message);
  assert.match(s.panel.render(),/You can still type your entry/);
  assert.equal(engine.abortCount,1);
  assert.equal(s.text,'Existing');
 }
});
