import {projectTemplateFields} from './private-project-template-model.mjs';
import {CATEGORY_COLOR_TOKENS} from './private-category-colors.mjs';
import {createWorkNotePanel,workNoteEntry} from './private-work-note-panel.mjs';
import {applicationMailControls,careerMailFields,verifyApplicationMail,verifyApplicationMailReview} from './private-application-mail-panel.mjs';
import {createCareerPipelinePanel} from './private-career-pipeline-panel.mjs';
import {renderReceiptPicker,verifyReceiptPicker} from './private-receipt-picker.mjs';
import {downloadCheckedDocument} from './private-document-panel.mjs';
import {projectHistoricalDraft} from './private-project-history-draft.mjs';
import {createPrivateCommonProjectPanel} from './private-common-project-panel.mjs';
import {createPrivateProjectHierarchyPanel} from './private-project-hierarchy-panel.mjs';
import {createPrivateProjectTaskPanel} from './private-project-task-panel.mjs';
import {escapeHtml as e} from './core.mjs';import {projectFields,PROJECT_AREAS,PROJECT_STATUSES} from './private-project-model.mjs';
const careerDraft=(kind,title)=>({kind,employer:'',role:title,stage:kind==='application'?'Interested':'',targetCompensation:'',skills:[],certifications:[]});
const token=v=>typeof v==='string'&&/^[A-Za-z0-9_-]{43}$/.test(v);
export function createPrivateProjectPanel({client,allowFavorites=false,clock=Date.now,onColor=null,rowColor=null,allowLinks=false,allowCareerPipeline=false,allowApplicationMail=false,allowProjectNotes=false,allowDocuments=false,download=undefined,hideClosed=false,allowHierarchy=false,allowRecovery=false,allowSchoolReferences=false,allowCommonEditing=false,allowCommonTaskLinks=false,allowSchoolIdentity=false,allowSchoolAcademic=false,allowSchoolStructure=false,allowSchoolRecovery=false,allowTaskEdit=false,allowTaskDescriptionEdit=false,allowTaskPriority=false,allowTaskChecklistEdit=false,allowUndatedTasks=false,onEditManual=()=>{},onReviewRemoval=()=>{},onSaved=()=>{},canUse=()=>true,onChange=()=>{}}){let pendingWrite=null,draftExpiresAt=0;let generation=0,busy=false,opened=false,list=null,draft=null,review=null,locked=false,error='',notice='',disposed=false,filters={query:'',section:'all',status:'all'};
 let fromPipeline=false,pipeline=null,mailTimer;
 let historyBase=null,historyVersion=null,historyTimer=null;
 function clearHistoricalComparison(){clearTimeout(historyTimer);historyTimer=null;historyBase=null;historyVersion=null;}
 let hierarchyPanel=null;const changed=focus=>onChange(canUse()?focus:undefined),taskPanel=allowLinks?createPrivateProjectTaskPanel({client,clock,allowTaskEdit,allowTaskDescriptionEdit,allowTaskPriority,allowTaskChecklistEdit,allowUndatedTasks,onEditManual,allowSchoolEdit:allowCommonEditing,allowSchoolIdentity,allowSchoolAcademic,allowSchoolStructure,allowSchoolRecovery,canUse:()=>!pendingWrite&&!busy&&!draft&&!review&&!hierarchyPanel?.blocked()&&canUse(),onChange:changed}):null,blocked=()=>Boolean(pipeline?.blocked()||commonPanel?.blocked()||pendingWrite||busy||draft||review||taskPanel?.blocked()||hierarchyPanel?.blocked());
 hierarchyPanel=allowHierarchy?createPrivateProjectHierarchyPanel({client,clock,canUse:()=>!disposed&&!pendingWrite&&!busy&&!draft&&!review&&!taskPanel?.blocked()&&canUse(),onChange:changed}):null;
 let commonMode=false;const commonPanel=allowSchoolReferences?createPrivateCommonProjectPanel({client,clock,allowTaskEdit,allowTaskDescriptionEdit,allowTaskPriority,allowTaskChecklistEdit,allowUndatedTasks,onEditManual,allowEditing:allowCommonEditing,allowCommonTaskLinks,allowIdentityAdoption:allowSchoolIdentity,allowAcademicEditing:allowSchoolAcademic,allowAcademicStructure:allowSchoolStructure,allowAcademicRecovery:allowSchoolRecovery,onEditProject:value=>enterOriginalView(value),canUse:()=>!disposed&&!pendingWrite&&!busy&&!draft&&!review&&!taskPanel?.blocked()&&!hierarchyPanel?.blocked()&&canUse(),onChange:changed,onBack:()=>{commonMode=false;void load();}}):null;
 pipeline=allowCareerPipeline?createCareerPipelinePanel({client,clock,rowColor,onChange:changed,canUse:()=>!disposed&&!pendingWrite&&!busy&&!draft&&!review&&canUse(),
  onCreate:(expiry,kind)=>{fromPipeline=true;startDraft(expiry,kind);},
  onEdit:value=>{fromPipeline=true;enterOriginalView(value);}}):null;
 const notes=allowProjectNotes?createWorkNotePanel({client,clock,onChange:changed,canUse:()=>!disposed&&!pendingWrite&&!busy&&!review&&!locked&&canUse(),
  project:()=>draft?.section==='Work'&&draft.projectToken&&draft.noteBaseline===noteDraftSignature(draft)?{token:draft.projectToken,title:draft.title,expiry:draftExpiresAt}:null,
  onSaved:value=>{enterOriginalView(value);void Promise.resolve().then(()=>onSaved()).catch(()=>{});}}):null;
 function noteDraftSignature(value){
  const {title,description,section,status,career,separateRecurring=true}=value;
  return JSON.stringify([title,description,section,status,career,separateRecurring]);
 }
 function enableProjectNotes(){if(notes&&draft.section==='Work'&&draft.projectToken)draft.noteBaseline=noteDraftSignature(draft);}
 function startDraft(expiry,careerKind,section='Personal Life',expanded=null,title=''){
  clearHistoricalComparison();opened=true;draftExpiresAt=expiry;draft={title,description:'',section:careerKind?'Work':section,status:'Planned',separateRecurring:true,homeAsset:null};
  if(typeof expanded==='boolean')draft.quickExpanded=expanded;
  if(careerKind)draft.career=careerDraft(careerKind,'');
  review=null;locked=false;error='';notice='';changed('#private-project-title');
 }
 function enterOriginalView(value,historical=null){
  const {projectToken,expiresAt,...raw}=value??{};if(!token(projectToken)||!Number.isFinite(expiresAt)||expiresAt<=clock()||expiresAt>clock()+300000)throw Error('Current project editor could not be verified.');
  const fields=projectFields(raw);if(fields.title!==raw.title)throw Error('Current project editor could not be verified.');const past=historical?projectHistoricalDraft(historical,{now:clock()}):null;
  clearHistoricalComparison();generation++;commonPanel?.reset();commonMode=false;opened=true;list=null;draftExpiresAt=Math.min(expiresAt,historical?.expiresAt??Infinity);draft={separateRecurring:true,...fields,...past,projectToken,...(fields.homeAsset?{homeAsset:fields.homeAsset}:{})};review=null;locked=false;busy=false;error='';notice='';
  if(!historical)enableProjectNotes();
  if(allowApplicationMail&&fromPipeline&&fields.career?.kind==='application')draft.mailBase=careerMailFields(fields);
  if(historical){historyBase={separateRecurring:true,...fields};historyVersion=historical.version;notice='Earlier project metadata is proposed. Current progress settings and relationships stay in the starting draft.';const proposed=draft;historyTimer=setTimeout(()=>{if(draft!==proposed)return;historyBase=null;review=null;locked=true;error='Current project comparison expired. Keep the draft and fetch current projects before reviewing again.';changed('#private-project-error');},Math.max(1,draftExpiresAt-clock()));historyTimer.unref?.();}
  changed('#private-project-title');
 }
 async function useHistorical({projectReadToken,historical}={}){
  if(disposed||pendingWrite||blocked()||!canUse())return false;let past;try{past=projectHistoricalDraft(historical,{now:clock()});if(!token(projectReadToken)||!past)throw Error();}catch{opened=true;error='Earlier project metadata could not be verified. Nothing was copied.';changed('#private-project-error');return false;}
  const n=++generation;opened=true;busy=true;error='';changed();try{const value=await client.projectHistoryManage({projectReadToken});if(n!==generation||disposed||!canUse())return false;enterOriginalView(value,historical);return true;}catch{if(n===generation)error='Current project editor could not be verified. Nothing was copied.';return false;}finally{if(n===generation&&!disposed){busy=false;changed('#private-project-error');}}
 }
 async function manageCurrent({projectReadToken}={}, {current=()=>true}={}){
  if(disposed||pendingWrite||blocked()||!canUse()||!token(projectReadToken)||!current())return false;const n=++generation;opened=true;busy=true;error='';changed();try{const value=await client.manageSearchProject({projectReadToken});if(n!==generation||disposed||!canUse()||!current())return false;enterOriginalView(value);return true;}catch{if(n===generation&&current())error='Current project editor could not be verified. Fetch the current project before editing.';return false;}finally{if(n===generation&&!disposed){busy=false;if(!current())opened=false;changed('#private-project-error');}}
 }
 let templateList=null,templateReview=null;
 const hasTemplates=typeof client.listProjectTemplates==='function';
 async function projectTemplate(action,value){
  if(!hasTemplates||disposed||pendingWrite||busy||locked||review||!canUse())return;
  const n=++generation;
  const active=()=>n===generation&&!disposed&&canUse();
  busy=true;error='';notice='';changed();
  try{
   if(action==='list'){
    const result=await client.listProjectTemplates();
    if(!active())return;
    if(!Array.isArray(result.templates)||result.templates.length>500||
     result.templates.some(row=>!token(row.selectionToken)||typeof row.name!=='string')||
     !Number.isFinite(result.expiresAt)||result.expiresAt<=clock())throw Error();
    templateList=result;
   }else if(action==='use'){
    const selected=templateList?.templates.find(row=>row.selectionToken===value);
    if(!selected||templateList.expiresAt<=clock())throw Error();
    const result=await client.readProjectTemplate(value);
    if(!active())return;
    const {name,...fields}=projectTemplateFields(result.fields);
    if(name!==selected.name||result.expiresAt!==templateList.expiresAt||result.expiresAt<=clock())throw Error();
    templateList=null;
    draftExpiresAt=Math.min(result.expiresAt,list.expiresAt);
    draft={...fields,status:'Planned',homeAsset:null};
    notice='Template applied to a new project draft.';
   }else if(action==='review'){
    if(!draft||draftExpiresAt<=clock())throw Error();
    const {title,description,section,separateRecurring}=draft;
    const fields=projectTemplateFields({name:value,title,description,section,separateRecurring});
    await client.listProjectTemplates();
    if(!active())return;
    const result=await client.reviewProjectTemplate(fields);
    if(!active())return;
    const verified=projectTemplateFields(result.fields);
    if(!token(result.reviewId)||!Number.isFinite(result.expiresAt)||result.expiresAt<=clock()||
     Object.keys(fields).some(key=>fields[key]!==verified[key]))throw Error();
    templateReview={...result,fields:verified};
   }else if(action==='save'){
    const selected=templateReview;
    templateReview=null;
    if(!selected||selected.expiresAt<=clock())throw Error();
    const result=await client.saveProjectTemplate(selected.reviewId);
    if(!active())return;
    if(result?.saved!==true)throw Error();
    notice='Project template saved.';
   }
  }catch{
   if(active())error=action==='save'?'Template save could not be confirmed. Check Project templates before retrying.':'Project template unavailable. Check the name and project fields, then try again.';
  }finally{
   if(active()){busy=false;changed(action==='use'&&draft?'#private-project-title':undefined);}
  }
 }
 function reset(){templateList=templateReview=null;notes?.reset();clearMail();pipeline?.reset();fromPipeline=false;clearHistoricalComparison();commonMode=false;commonPanel?.reset();draftExpiresAt=0;hierarchyPanel?.reset();filters={query:'',section:'all',status:'all'};taskPanel?.reset();generation++;busy=false;opened=false;list=null;draft=null;review=null;locked=false;error='';notice='';}
 function validateList(value,requested){if(!value||value.query!==requested.query.trim()||value.section!==requested.section||value.status!==requested.status||!Array.isArray(value.projects)||value.projects.length>50||!Number.isInteger(value.matchCount)||value.matchCount<0||value.matchCount>2000||value.limit!==50||!Number.isInteger(value.offset)||value.offset<0||value.offset>1950||value.offset%50||value.offset!==requested.offset||value.projects.length!==Math.min(50,Math.max(0,value.matchCount-value.offset))||!token(value.viewId)||!Number.isFinite(value.expiresAt)||value.expiresAt<=clock()||value.expiresAt>clock()+300000||new Set(value.projects.map(p=>p?.projectToken)).size!==value.projects.length||allowRecovery&&new Set(value.projects.map(p=>p?.recordToken)).size!==value.projects.length||value.projects.some(p=>!p||(Object.hasOwn(p,'displayColor')&&!CATEGORY_COLOR_TOKENS.includes(p.displayColor))||Object.keys(p).filter(k=>k!=='displayColor').sort().join(',')!==(allowRecovery?'projectToken,recordToken,section,status,title':'projectToken,section,status,title')||!token(p.projectToken)||allowRecovery&&!token(p.recordToken)||!PROJECT_AREAS.includes(p.section)||!PROJECT_STATUSES.includes(p.status)||typeof p.title!=='string'||!p.title.trim()||p.title.length>140))throw Error('Projects could not be verified.');return value;}
 async function load(offset=0){if(disposed||pendingWrite||busy||!canUse())return;if(offset&&list&&(list.query!==filters.query.trim()||list.section!==filters.section||list.status!==filters.status))offset=0;clearHistoricalComparison();const requested={...filters,offset},n=++generation;busy=true;opened=true;draft=null;list=null;review=null;error='';notice='';changed();try{const result=validateList(await client.projectsList({offset,...requested}),requested);if(n!==generation||disposed||!canUse())return;list=result;return true;}catch(err){if(n===generation){list=null;error=err.message;}}finally{if(n===generation){busy=false;changed('#private-projects-title');}}return false;}
 async function read(projectToken,asTemplate=false){if(disposed||pendingWrite||busy||!canUse()||!list||list.expiresAt<=clock()||!list.projects.some(p=>p.projectToken===projectToken))return;clearHistoricalComparison();const selected=list.projects.find(p=>p.projectToken===projectToken),n=++generation;busy=true;error='';changed();try{const value=await client.projectsRead(projectToken);if(n!==generation||disposed||!canUse())return;if(Object.keys(value).some(k=>!['title','description','status','section','separateRecurring','career','homeAsset','projectToken','expiresAt'].includes(k))||value.projectToken!==projectToken||!Number.isFinite(value.expiresAt)||value.expiresAt<=clock()||value.expiresAt>list.expiresAt||value.expiresAt>clock()+300000)throw Error('Project view expired.');const fields=projectFields(Object.fromEntries(['title','description','status','section','separateRecurring','career','homeAsset'].filter(k=>k!=='separateRecurring'&&k!=='career'&&k!=='homeAsset'||Object.hasOwn(value,k)).map(k=>[k,value[k]])));if(fields.title!==selected.title||fields.status!==selected.status||fields.section!==selected.section)throw Error('Selected project changed. Fetch projects again.');if(asTemplate){
    draftExpiresAt=value.expiresAt;
    draft={title:fields.title,description:fields.description,section:fields.section,status:'Planned',separateRecurring:fields.separateRecurring??true,homeAsset:null};
    review=null;locked=false;notice='Template applied to a new draft. Review to create the project.';
    return;
   }
   draftExpiresAt=value.expiresAt;draft={separateRecurring:true,...fields,projectToken,...(fields.homeAsset?{homeAsset:fields.homeAsset}:{})};enableProjectNotes();review=null;locked=false;}catch(err){if(n===generation)error=err.message;}finally{if(n===generation){busy=false;changed('#private-project-title');}}}
 function clearMail(){clearTimeout(mailTimer);if(draft)delete draft.mailPage;}
 function expireMail(expiry){
  clearTimeout(mailTimer);const current=draft;
  mailTimer=setTimeout(()=>{if(current!==draft||disposed)return;clearMail();if(review?.stageSource)review=null;
   error='Saved email review expired. Reopen the application to check again.';changed();},Math.max(1,expiry-clock()));mailTimer.unref?.();
 }
 async function mailAction(action){
  if(!allowApplicationMail||!draft?.mailBase||busy||review||locked||pendingWrite||!canUse())return;
  if(action==='close'){clearMail();changed();return;}
  if(draftExpiresAt<=clock()){clearMail();error='Reopen the current application.';changed();return;}
  try{if(JSON.stringify(careerMailFields(draft))!==JSON.stringify(draft.mailBase))throw Error();}
  catch{clearMail();error='Save or discard your edits before checking email for this application.';changed();return;}
  const page=draft.mailPage;
  const selected=action.startsWith('review-')?page?.choices.find(c=>c.choice===action.slice(7)):null;
  const offset=action==='open'?0:action==='next'&&page?.hasMore?page.offset+5:action==='previous'&&page?.offset?page.offset-5:null;
  if(!selected&&offset===null)return;
  const n=++generation;busy=true;clearMail();error='';changed();
  try{
   const result=selected?await client.reviewApplicationMail(draft.projectToken,selected.choice):await client.applicationMailOptions(draft.projectToken,offset);
   if(n!==generation||disposed||!canUse())return;
   if(selected)review=verifyApplicationMailReview(result,draft.mailBase,selected,clock(),draftExpiresAt);
   else draft.mailPage=verifyApplicationMail(result,offset,clock(),draftExpiresAt);
   expireMail(result.expiresAt);
  }catch{if(n===generation)error='Could not verify the saved email and application. Check for current suggestions again.';}
  finally{if(n===generation){busy=false;changed(review?'#private-project-review-title':undefined);}}
 }
 function receiptButton(action,label,disabled=false){
  return '<button class="btn" type="button" data-maintenance-receipt="'+e(action)+'" '+(disabled?'disabled':'')+'>'+e(label)+'</button>';
 }
 async function receiptAction(action){
  if(!allowDocuments||!draft?.homeAsset||busy||review||locked||pendingWrite||!canUse())return;
  const current=draft,picker=draft.receiptPicker;
  if(action==='receipt-close'){delete draft.receiptPicker;changed();return;}
  if(action==='remove-selection'){delete draft.receiptSelection;changed();return;}
  if(action.startsWith('receipt-choose-')||action==='receipt-unlink'){
   const entry=action==='receipt-unlink'&&picker?.attachedName?{choice:null,name:null}:picker?.files.find(row=>row.choice===action.slice('receipt-choose-'.length));
   if(entry){draft.receiptSelection=entry;delete draft.receiptPicker;changed();}
   return;
  }
  const n=++generation;busy=true;error='';changed();
  const active=()=>n===generation&&draft===current&&!disposed&&canUse()&&draftExpiresAt>clock();
  try{
   if(action==='receipt-download'){
    const result=await client.maintenanceReceiptDownload(draft.projectToken);
    if(!active())return;
    if(!picker?.attachedName||result?.fields?.name!==picker.attachedName)throw Error();
    downloadCheckedDocument(result,null,download);
   }else{
    const offset=action==='receipt-next'?picker.offset+25:action==='receipt-prev'?picker.offset-25:0;
    const result=await client.maintenanceReceipts(draft.projectToken??null,offset);
    if(!active())return;
    draft.receiptPicker=verifyReceiptPicker(result,offset,draftExpiresAt);delete draft.receiptSelection;
   }
  }catch{if(n===generation)error='Could not verify the receipt. Reopen the picker to check the current file.';}
  finally{if(n===generation){busy=false;changed();}}
 }
 async function prepare(){if(disposed||pendingWrite||!canUse()||!draft||busy||locked||templateReview)return;if(draftExpiresAt<=clock()){locked=true;error='Project draft view expired. Copy your draft and fetch projects before reviewing again.';changed('#private-project-error');return;}const n=++generation;busy=true;error='';changed();try{const fields=projectFields(Object.fromEntries(['title','description','section','status','separateRecurring',...(draft.career?['career']:[]),...(draft.homeAsset?['homeAsset']:[])].map(k=>[k,draft[k]]))),result=await client.projectsReview({action:draft.projectToken?'edit':'create',fields,...(draft.projectToken?{projectToken:draft.projectToken}:{}),...(draft.receiptSelection?{receiptChoice:draft.receiptSelection.choice}:{})});if(n!==generation||disposed||!canUse())return;if(result.noChanges===true){notice='No project fields changed.';return;}const actual=projectFields(Object.fromEntries(['title','description','section','status','separateRecurring',...(result.career?['career']:[]),...(result.homeAsset?['homeAsset']:[])].map(k=>[k,result[k]])));if(draft.receiptSelection){
    const selected=draft.receiptSelection,prior=fields.homeAsset?.receiptFile,link=actual.homeAsset?.receiptFile;
    if(result.receiptName!==selected.name||!actual.homeAsset||Boolean(link)!==Boolean(selected.choice)||link&&prior&&link.linkId!==prior.linkId)throw Error('Receipt review does not match the selection.');
    if(link)fields.homeAsset.receiptFile=link;else delete fields.homeAsset.receiptFile;
   }else if(Object.hasOwn(result,'receiptName'))throw Error('Unexpected receipt change.');
   if(!token(result.reviewId)||!Number.isFinite(result.expiresAt)||result.expiresAt<=clock()||result.expiresAt>clock()+300000||result.expiresAt>draftExpiresAt||JSON.stringify(actual)!==JSON.stringify(fields)||result.action!==(draft.projectToken?'edit':'create'))throw Error('Project review could not be verified.');review=result;}catch(err){if(n===generation)error=err.message;}finally{if(n===generation){busy=false;changed(review?'#private-project-review-title':'#private-project-error');}}}
 async function save(){if(disposed||pendingWrite||!canUse()||busy)return;if(!review||locked||review.expiresAt<=clock()||draftExpiresAt<=clock()){review=null;locked=true;error='Project review expired. Keep your draft and fetch latest.';changed('#private-project-error');return;}clearMail();const id=review.reviewId,n=++generation,marker={};pendingWrite=marker;review=null;busy=true;locked=true;error='';changed();try{const result=await client.projectsSave(id);if(n!==generation||disposed)return;if(!canUse()){error='Project save response arrived after access changed. Fetch projects before another review.';return;}if(result.saved!==true)throw Error('Project save was not confirmed.');pendingWrite=null;draft=null;draftExpiresAt=0;locked=false;busy=false;if(fromPipeline){
  fromPipeline=false;opened=false;await pipeline.refresh(true);void Promise.resolve().then(()=>onSaved()).catch(()=>{});return;
 }const beforeLoad=generation,loaded=await load();if(disposed||generation!==beforeLoad+1||!canUse())return;notice=loaded?'Project saved. Current filters still apply; tasks were not changed.':'Project save was acknowledged, but current projects could not be checked. Fetch projects before another change.';changed(loaded?'#private-projects-title':'#private-project-error');void Promise.resolve().then(()=>onSaved()).catch(()=>{});}catch{if(n===generation){error='The project save could not be confirmed and may have saved. Copy your draft, then fetch latest before trying again.';busy=false;changed('#private-project-error');}}finally{if(pendingWrite===marker){pendingWrite=null;if(n===generation)busy=false;if(!disposed)changed();}}}
 async function discard(){templateReview=null;if(disposed||pendingWrite||!canUse()||busy)return;const n=++generation;busy=true;review=null;changed();try{await client.projectsCancel();}catch{}if(n!==generation||disposed)return;busy=false;if(!canUse()){changed();return;}draft=null;draftExpiresAt=0;locked=false;if(fromPipeline){fromPipeline=false;opened=false;await pipeline.refresh();}else await load();}
 function render(){if(disposed||!canUse())return '';if(notes?.opened())return notes.render();if(pipeline?.active()&&!draft)return pipeline.render();if(hideClosed&&!opened)return pipeline?.render()??'';if(commonMode)return commonPanel?.render()||'';const disabled=Boolean(pendingWrite)||busy||hierarchyPanel?.blocked()||taskPanel?.blocked()||!canUse()&&!blocked();let html='<section class="panel" aria-labelledby="private-projects-title"><h2 id="private-projects-title">Private projects</h2><p class="tiny muted">Organize larger pieces of work. Project changes do not change tasks or share records.</p>';if(allowSchoolReferences&&!draft&&!review)html+='<button class="btn" type="button" id="private-project-common-open" '+(disabled?'disabled':'')+'>Browse programs and projects</button>';if(!opened)return html+(pipeline?.render()??'')+'<button type="button" class="btn" id="private-projects-open" '+(disabled?'disabled':'')+'>View projects</button></section>';
 if(error)html+='<p role="alert" id="private-project-error">'+e(error)+'</p>';if(notice)html+='<p role="status">'+e(notice)+'</p>';if(busy)html+='<p role="status">Checking project…</p>';
 if(!draft&&list&&hasTemplates){
  html+='<button class="btn" type="button" id="private-project-templates" '+(disabled?'disabled':'')+'>Project templates</button>';
  if(templateList&&templateList.expiresAt>clock())html+='<section aria-label="Saved project templates">'+
   (templateList.templates.length?'<ul>'+templateList.templates.map(row=>'<li><button class="btn" type="button" data-use-named-template="'+
    e(row.selectionToken)+'" '+(disabled?'disabled':'')+'>'+e(row.name)+'</button></li>').join('')+'</ul>':'<p>No saved project templates.</p>')+'</section>';
 }
 if(!draft)html+='<form id="private-project-filters"><label class="field-label" for="private-project-query">Find project titles</label><input id="private-project-query" name="project-filter-query" maxlength="100" value="'+e(filters.query)+'" '+(disabled?'disabled':'')+'><label class="field-label" for="private-project-area-filter">Project area filter</label><select id="private-project-area-filter" name="project-filter-section" '+(disabled?'disabled':'')+'>'+['all',...PROJECT_AREAS].map(v=>'<option value="'+e(v)+'" '+(filters.section===v?'selected':'')+'>'+e(v==='all'?'All areas':v)+'</option>').join('')+'</select><label class="field-label" for="private-project-status-filter">Project status filter</label><select id="private-project-status-filter" name="project-filter-status" '+(disabled?'disabled':'')+'>'+['all',...PROJECT_STATUSES].map(v=>'<option value="'+e(v)+'" '+(filters.status===v?'selected':'')+'>'+e(v==='all'?'All statuses':v)+'</option>').join('')+'</select><button class="btn" '+(disabled?'disabled':'')+'>Apply project filters</button><button type="button" class="btn" id="private-project-clear-filters" '+(disabled?'disabled':'')+'>Clear project filters</button></form>';
 if(draft?.section==='Work')html+='<p>Use personal career information here. Keep employer-confidential records and restricted work documents in your employer’s approved systems.</p>';
 if(draft){if(historyVersion)html+='<p role="status">This project draft started from saved version '+historyVersion+'. Review the metadata before approval.</p>';if(historyBase&&draftExpiresAt>clock())html+='<section aria-label="Current saved project before correction"><h3>Current saved project before correction</h3><h4>'+e(historyBase.title)+'</h4><p>'+e(historyBase.section)+' - '+e(historyBase.status)+'</p><pre class="private-note-body" tabindex="0" aria-label="Current project details before correction">'+e(historyBase.description)+'</pre><p>Recurring task progress: '+(historyBase.separateRecurring?'separate':'included')+'</p></section>';const off=Boolean(pendingWrite)||busy||locked||Boolean(review||templateReview);html+='<form id="private-project-editor"><label class="field-label" for="private-project-title">Project title</label><input id="private-project-title" name="project-title" required maxlength="140" value="'+e(draft.title)+'" '+(off?'disabled':'')+'><label class="field-label" for="private-project-area">Project area</label><select id="private-project-area" name="project-section" '+(off?'disabled':'')+'>'+PROJECT_AREAS.map(v=>'<option '+(v===draft.section?'selected':'')+'>'+e(v)+'</option>').join('')+'</select>'+(Object.hasOwn(draft,'quickExpanded')?'<details id="private-project-quick-fields" '+(draft.quickExpanded?'open':'')+'><summary>More details</summary>':'')+'<label class="field-label" for="private-project-description">Project details</label><textarea id="private-project-description" name="project-description" maxlength="10000" '+(off?'disabled':'')+'>\n'+e(draft.description)+'</textarea><label class="field-label" for="private-project-status">Project status</label><select id="private-project-status" name="project-status" '+(off?'disabled':'')+'>'+PROJECT_STATUSES.map(v=>'<option '+(v===draft.status?'selected':'')+'>'+e(v)+'</option>').join('')+'</select><label class="field-label" for="private-project-recurring-progress">Repeating chores in progress</label><select id="private-project-recurring-progress" name="project-separateRecurring" '+(off?'disabled':'')+'><option value="separate" '+(draft.separateRecurring?'selected':'')+'>Show separately; keep linked</option><option value="include" '+(!draft.separateRecurring?'selected':'')+'>Include in completion percentage</option></select><p class="tiny muted">This changes progress counts only. Tasks stay linked and project status stays under your control. Stopped repeats count as regular tasks.</p><label class="field-label" for="private-project-home-asset-kind">Home asset profile (optional)</label><select id="private-project-home-asset-kind" name="project-home-asset-kind" '+(off||draft.section!=='Home'?'disabled':'')+'><option value="" '+(!draft.homeAsset?'selected':'')+'>No asset profile</option><option value="possession" '+(draft.homeAsset?.kind==='possession'?'selected':'')+'>Possession</option><option value="vehicle" '+(draft.homeAsset?.kind==='vehicle'?'selected':'')+'>Vehicle</option></select><fieldset '+(!draft.homeAsset?'hidden disabled':'')+'><legend>Private Home asset profile</legend><label class="field-label">Make<input name="project-home-asset-make" maxlength="80" value="'+e(draft.homeAsset?.make||'')+'" '+(off||!draft.homeAsset?'disabled':'')+'></label><label class="field-label">Model<input name="project-home-asset-model" maxlength="100" value="'+e(draft.homeAsset?.model||'')+'" '+(off||!draft.homeAsset?'disabled':'')+'></label><label class="field-label">Year<input name="project-home-asset-year" maxlength="4" value="'+e(draft.homeAsset?.year||'')+'" '+(off||!draft.homeAsset?'disabled':'')+'></label><label class="field-label">Usage unit<select name="project-home-asset-usageUnit" '+(off||!draft.homeAsset?'disabled':'')+'><option value="miles" '+(draft.homeAsset?.usageUnit==='miles'?'selected':'')+'>Miles</option><option value="hours" '+(draft.homeAsset?.usageUnit==='hours'?'selected':'')+'>Hours</option><option value="cycles" '+(draft.homeAsset?.usageUnit==='cycles'?'selected':'')+'>Cycles</option></select></label><label class="field-label">Usage history, one entry per line: YYYY-MM-DD,reading,note<textarea name="project-home-asset-usage" maxlength="8000" '+(off||!draft.homeAsset?'disabled':'')+'>'+e((draft.homeAsset?.usageEntries||[]).map(x=>[x.day,x.value,x.note].join(',')).join('\n'))+'</textarea></label><label class="field-label">Warranty end date<input type="date" name="project-home-asset-warrantyEndDay" value="'+e(draft.homeAsset?.warrantyEndDay||'')+'" '+(off||!draft.homeAsset?'disabled':'')+'></label><label class="field-label">Receipt note/reference<textarea name="project-home-asset-receiptNote" maxlength="2000" '+(off||!draft.homeAsset?'disabled':'')+'>'+e(draft.homeAsset?.receiptNote||'')+'</textarea></label><p class="tiny muted">Usage readings are ordered and nondecreasing. Receipt files are handled by the approved document workflow; this field keeps a private note or reference.</p></fieldset><label class="field-label" for="private-project-career-kind">Career tracking (optional)</label><select id="private-project-career-kind" name="project-career-kind" '+(off?'disabled':'')+'><option value="" '+(!draft.career?'selected':'')+'>No career details</option><option value="application" '+(draft.career?.kind==='application'?'selected':'')+'>Job application</option><option value="goal" '+(draft.career?.kind==='goal'?'selected':'')+'>Career goal</option></select><fieldset '+(!draft.career?'hidden disabled':'')+'><legend>Private career details</legend><label class="field-label">Employer<input name="project-career-employer" maxlength="120" value="'+e(draft.career?.employer||'')+'" '+(off?'disabled':'')+'></label><label class="field-label">Role or goal<input name="project-career-role" maxlength="120" value="'+e(draft.career?.role||'')+'" '+(off||!draft.career?'disabled':'')+' required></label><label class="field-label">Your application stage<input name="project-career-stage" maxlength="48" value="'+e(draft.career?.stage||'')+'" '+(off||!draft.career?'disabled':'')+'></label><label class="field-label">Target compensation (optional)<input name="project-career-targetCompensation" maxlength="80" value="'+e(draft.career?.targetCompensation||'')+'" '+(off||!draft.career?'disabled':'')+'></label><label class="field-label">Skills, separated by commas or lines<textarea name="project-career-skills" maxlength="2500" '+(off||!draft.career?'disabled':'')+'>'+e((draft.career?.skills||[]).join('\n'))+'</textarea></label><label class="field-label">Certifications, separated by commas or lines<textarea name="project-career-certifications" maxlength="2500" '+(off||!draft.career?'disabled':'')+'>'+e((draft.career?.certifications||[]).join('\n'))+'</textarea></label><p class="tiny muted">Application stages are owner-named. These details stay on this private Work project and follow its review and version history.</p></fieldset>'+(Object.hasOwn(draft,'quickExpanded')?'</details>':'')+'<button class="btn" '+(off?'disabled':'')+'>Review project</button><button type="button" class="btn" id="private-project-discard" '+(busy||pendingWrite?'disabled':'')+'>Discard draft and fetch projects</button></form>';
 if(draft.noteBaseline&&!review&&!locked&&draftExpiresAt>clock())html+=workNoteEntry();
 if(draft.mailBase&&!review&&!locked&&draftExpiresAt>clock())html+=applicationMailControls(draft.mailPage,busy);
 if(allowDocuments&&draft.homeAsset&&!review&&!locked){
  if(draft.receiptPicker)html+=renderReceiptPicker(draft.receiptPicker,receiptButton,'Back to maintenance profile');
  else html+=(draft.receiptSelection?'<p>Receipt change · '+e(draft.receiptSelection.name||'Remove the link and keep the file')+'</p>'+receiptButton('remove-selection','Discard receipt change'):'')+
   receiptButton('open',draft.homeAsset.receiptFile?'Manage maintenance receipt':'Choose maintenance receipt',busy);
 }
 if(draft&&hasTemplates&&!review&&!locked&&!busy&&!pendingWrite){
  if(templateReview)html+='<section aria-label="Review project template"><h3>Save project template?</h3><p>'+
   e(templateReview.fields.name)+' · '+e(templateReview.fields.title)+' · '+e(templateReview.fields.section)+'</p><pre class="private-note-body">'+
   e(templateReview.fields.description)+'</pre><p>Repeating chores: '+(templateReview.fields.separateRecurring?'show separately':'include in completion percentage')+'</p><button type="button" class="btn" id="private-project-template-save">Approve template save</button>'+
   '<button type="button" class="btn" id="private-project-template-cancel">Cancel template review</button></section>';
  else html+='<form id="private-project-template-form"><label for="private-project-template-name">Template name</label>'+
   '<input id="private-project-template-name" name="name" required maxlength="100"><button class="btn">Review saving as template</button></form>';
 }
 if(locked)html+='<label class="field-label" for="private-project-copy">Retained project draft</label><textarea id="private-project-copy" readonly>'+e('Title: '+draft.title+'\nArea: '+draft.section+'\nStatus: '+draft.status+'\nRepeating chores: '+(draft.separateRecurring?'separate from progress':'included in progress')+'\n\n'+draft.description)+'</textarea>';
 if(review)html+='<section aria-labelledby="private-project-review-title"><h3 id="private-project-review-title">'+(review.action==='create'?'Create this private project?':'Save these project changes?')+'</h3><p><strong>'+e(review.title)+'</strong> · '+e(review.section)+' · '+e(review.status)+'</p><div class="private-project-description">'+e(review.description)+'</div><p>'+(review.separateRecurring?'Repeating chores shown separately; all stay linked.':'All linked occurrences included in completion percentage.')+'</p>'+(review.homeAsset?'<section aria-label="Home asset profile review"><h4>'+e(review.homeAsset.kind==='vehicle'?'Vehicle':'Possession')+'</h4><p>'+e([review.homeAsset.year,review.homeAsset.make,review.homeAsset.model].filter(Boolean).join(' '))+'</p><p>Usage readings: '+review.homeAsset.usageEntries.length+' · Warranty end: '+e(review.homeAsset.warrantyEndDay||'Not set')+'</p><p>'+e(review.homeAsset.receiptNote||'No receipt note')+'</p></section>':'')+'<button type="button" class="btn btn-primary" id="private-project-save" '+(busy||pendingWrite?'disabled':'')+'>Approve project save</button><button type="button" class="btn" id="private-project-back" '+(busy||pendingWrite?'disabled':'')+'>Back to project draft</button></section>';
 if(review&&Object.hasOwn(review,'receiptName'))html+='<p>Maintenance receipt · '+e(review.receiptName||'Remove link and keep the library file')+'</p>';
 if(review?.stageSource){const source=review.stageSource;html+='<section><h4>Stage change from saved email</h4><p>'+e(source.before)+' → '+e(source.stage)+'</p><blockquote>'+e(source.subject)+'</blockquote><p>Received '+e(source.receivedAt.slice(0,10))+'</p></section>';}
 if(review?.career)html+='<section aria-label="Career details being saved"><h4>'+(review.career.kind==='application'?'Job application':'Career goal')+'</h4><p>'+e([review.career.employer,review.career.role,review.career.stage,review.career.targetCompensation].filter(Boolean).join(' · '))+'</p><p>Skills: '+e(review.career.skills.join(', ')||'None')+'</p><p>Certifications: '+e(review.career.certifications.join(', ')||'None')+'</p></section>';
 }else if(list){html+='<button type="button" class="btn" id="private-project-new" '+(disabled?'disabled':'')+'>Add a project</button><button type="button" class="btn" id="private-project-refresh" '+(disabled?'disabled':'')+'>Refresh projects</button><p>'+list.matchCount+' private project(s)</p><ul class="item-list">'+list.projects.map(p=>'<li class="item"'+(rowColor?' data-category-color="'+e(rowColor(p))+'"':'')+'><div class="item-main"><strong>'+e(p.title)+'</strong><small>'+e(p.section)+' · '+e(p.status)+'</small></div><button type="button" class="btn" data-private-project="'+p.projectToken+'" '+(disabled?'disabled':'')+'>Open project</button><button type="button" class="btn" data-private-project-template="'+p.projectToken+'" '+(disabled?'disabled':'')+'>Use as project template</button>'+(allowFavorites?'<button class="btn" type="button" data-kind="project" data-favorite-item-action="select" data-selection="'+e(p.projectToken)+'" '+(disabled?'disabled':'')+'>Manage project favorite<span class="sr-only">: '+e(p.title)+'</span></button>':'')+(onColor?'<button type="button" class="btn" data-project-color="'+e(p.projectToken)+'" '+(disabled?'disabled':'')+'>Change project color<span class="sr-only">: '+e(p.title)+'</span></button>':'')+(allowHierarchy?'<button type="button" class="btn" data-project-structure="'+p.projectToken+'" '+(disabled?'disabled':'')+'>Project structure</button>':'')+(allowRecovery?'<button type="button" class="btn" data-project-remove="'+p.recordToken+'" '+(disabled?'disabled':'')+'>Review project removal</button>':'')+(allowLinks?'<button type="button" class="btn" data-project-tasks="'+p.projectToken+'" '+(disabled?'disabled':'')+'>Project tasks</button>':'')+'</li>').join('')+'</ul>'+(list.matchCount>50?'<button type="button" class="btn" id="private-project-prev" '+(disabled||list.offset===0?'disabled':'')+'>Previous projects</button><button type="button" class="btn" id="private-project-next" '+(disabled||list.offset+50>=list.matchCount?'disabled':'')+'>Next projects</button>':'');}else if(!draft)html+='<button type="button" class="btn" id="private-project-refresh" '+(disabled?'disabled':'')+'>Fetch projects</button>';return html+(taskPanel?.render()||'')+(hierarchyPanel?.render()||'')+'</section>';}
 async function quickCreate(section,expanded=false){
  if(disposed||blocked()||!canUse()||!PROJECT_AREAS.includes(section))return;
  if(await load()&&list&&list.expiresAt>clock()&&!blocked()&&canUse())startDraft(list.expiresAt,null,section,expanded);
 }
 async function startEmailApplication(title){
  if(!allowCareerPipeline||disposed||blocked()||!canUse()||typeof title!=='string'||title.length>140)return;
  if(await load()&&list&&list.expiresAt>clock()&&!blocked()&&canUse())startDraft(list.expiresAt,'application','Work',null,title);
 }
 return{render,blocked,reset,useHistorical,manageCurrent,quickCreate,startEmailApplication,voiceTarget(){
  if(!draft||!Object.hasOwn(draft,'quickExpanded')||busy||locked||pendingWrite||review||disposed||!canUse())return null;
  const selected=draft;
  return{identity:selected,limit:140,label:'project title',text:()=>selected.title,apply:text=>{if(draft===selected)draft.title=text;}};
 },toggleQuickDetails(open){if(draft&&Object.hasOwn(draft,'quickExpanded'))draft.quickExpanded=Boolean(open);},offline(){templateList=templateReview=null;notes?.reset();clearMail();pipeline?.reset();fromPipeline=false;clearHistoricalComparison();commonMode=false;commonPanel?.offline();hierarchyPanel?.offline();taskPanel?.offline();generation++;busy=false;review=null;if(draft)locked=true;list=null;error='Offline. Project changes were not retried.';},input(event){if(disposed||pendingWrite||!canUse())return false;if(notes?.input(event)||pipeline?.input(event))return true;if(commonMode)return commonPanel?.input(event)||false;if(hierarchyPanel?.input(event))return true;if(taskPanel?.input(event))return true;if(event.target.name?.startsWith('project-filter-')){const key=event.target.name.slice(15);if(['query','section','status'].includes(key)&&!busy&&!draft&&!review&&!taskPanel?.blocked())filters[key]=event.target.value;return true;}if(event.target.name==='project-home-asset-kind'){if(draft&&!busy&&!locked&&!review){const kind=event.target.value;if(draft.homeAsset?.receiptFile){error='Remove the receipt link and save before changing the profile type.';changed();return true;}delete draft.receiptPicker;delete draft.receiptSelection;draft.homeAsset=kind?{kind,make:'',model:'',year:'',usageUnit:kind==='vehicle'?'miles':'hours',usageEntries:[],warrantyEndDay:'',receiptNote:''}:null;if(kind)draft.section='Home';changed('#private-project-home-asset-kind');}return true;}if(event.target.name==='project-home-asset-usage'){if(draft?.homeAsset&&!busy&&!locked&&!review){draft.homeAsset.usageEntries=event.target.value.split(/\r?\n/).filter(Boolean).map(line=>{const [day,value,...note]=line.split(',');return{day:(day||'').trim(),value:Number((value||'').trim()),note:note.join(',').trim()};});}return true;}const assetKey=event.target.name?.startsWith('project-home-asset-')?event.target.name.slice('project-home-asset-'.length):'';if(assetKey&&draft?.homeAsset&&!busy&&!locked&&!review){draft.homeAsset[assetKey]=event.target.value;return true;}if(event.target.name==='project-career-kind'){if(draft&&!busy&&!locked&&!review){const kind=event.target.value;draft.career=kind?careerDraft(kind,draft.title):null;if(kind)draft.section='Work';changed('#private-project-career-kind');}return true;}const careerKey=event.target.name?.startsWith('project-career-')?event.target.name.slice('project-career-'.length):'';if(careerKey){if(draft?.career&&!busy&&!locked&&!review){const value=event.target.value;if(['skills','certifications'].includes(careerKey))draft.career[careerKey]=value.split(/[\n,]/).map(item=>item.trim()).filter(Boolean);else draft.career[careerKey]=value;}return true;}const key={'project-title':'title','project-description':'description','project-section':'section','project-status':'status','project-separateRecurring':'separateRecurring'}[event.target.name];if(!key)return false;if(draft&&!busy&&!locked&&!review){if(key==='section'&&event.target.value!=='Home'&&draft.homeAsset?.receiptFile){error='Remove the receipt link and save before changing the project area.';changed();return true;}
 draft[key]=key==='separateRecurring'?event.target.value==='separate':event.target.value;if(key==='section'&&draft.section!=='Home'){draft.homeAsset=null;delete draft.receiptPicker;delete draft.receiptSelection;}}return true;},submit(event){
 if(event.target.id==='private-project-template-form'){
  event.preventDefault();
  void projectTemplate('review',event.target.elements.name.value);
  return true;
 }
if(disposed||pendingWrite||!canUse())return false;if(pipeline?.submit(event))return true;if(commonMode)return commonPanel?.submit(event)||false;if(hierarchyPanel?.submit(event))return true;if(taskPanel?.submit(event))return true;if(event.target.id==='private-project-filters'){event.preventDefault();void load();return true;}if(event.target.id!=='private-project-editor')return false;event.preventDefault();void prepare();return true;},click(event){
 if(event.target.closest('#private-project-templates')){void projectTemplate('list');return true;}
 const namedTemplate=event.target.closest('[data-use-named-template]');
 if(namedTemplate){void projectTemplate('use',namedTemplate.dataset.useNamedTemplate);return true;}
 if(event.target.closest('#private-project-template-save')){void projectTemplate('save');return true;}
 if(event.target.closest('#private-project-template-cancel')){templateReview=null;changed();return true;}
if(disposed||pendingWrite||busy||!canUse())return false;
 if(notes&&event.target.closest('[data-work-note]')?.dataset?.workNote==='open'&&draft?.noteBaseline!==noteDraftSignature(draft??{})){error='Save or discard your project edits before managing linked notes.';changed();return true;}
 if(notes?.click(event))return true;
 if(!draft&&!review&&pipeline?.click(event))return true;
 const mailEvent=event.target.closest('[data-application-mail]')?.dataset?.applicationMail;
 if(mailEvent){void mailAction(mailEvent);return true;}
 const receiptEvent=event.target.closest('[data-maintenance-receipt]')?.dataset?.maintenanceReceipt;
 if(receiptEvent){void receiptAction(receiptEvent);return true;}
 if(commonMode)return commonPanel?.click(event)||false;if(event.target.closest('#private-project-common-open')){if(commonPanel&&!blocked()){generation++;list=null;commonMode=true;void commonPanel.open();}return true;}if(hierarchyPanel?.click(event))return true;if(hierarchyPanel?.blocked())return false;const structure=event.target.closest('[data-project-structure]');if(structure){const p=list?.projects.find(p=>p.projectToken===structure.dataset.projectStructure);if(p&&!busy&&!draft&&!review&&!taskPanel?.blocked()&&canUse()&&list.expiresAt>clock())void hierarchyPanel?.open(p.projectToken,p.title);return true;}if(taskPanel?.click(event))return true;if(taskPanel?.blocked())return false;const target=event.target,color=target.closest('[data-project-color]');
 if(color){const p=list?.projects.find(p=>p.projectToken===color.dataset.projectColor);if(onColor&&p&&!busy&&!draft&&!review&&canUse()&&list.expiresAt>clock())onColor({kind:'project',token:p.projectToken,title:p.title,section:p.section});return true;}
 const remove=target.closest('[data-project-remove]');if(remove){if(allowRecovery&&!busy&&!draft&&!review&&canUse()&&list?.expiresAt>clock()&&list.projects.some(p=>p.recordToken===remove.dataset.projectRemove))onReviewRemoval(remove.dataset.projectRemove);return true;}const projectTasks=target.closest('[data-project-tasks]');if(projectTasks){const p=list?.projects.find(p=>p.projectToken===projectTasks.dataset.projectTasks);if(p&&!busy&&canUse())void taskPanel?.open(p.projectToken,p.title);return true;}for(const [selector,action]of [['#private-project-clear-filters',()=>{filters={query:'',section:'all',status:'all'};void load();}],['#private-projects-open',()=>load()],['#private-project-refresh',()=>load()],['#private-project-prev',()=>load(list.offset-50)],['#private-project-next',()=>load(list.offset+50)],['#private-project-save',save],['#private-project-discard',discard],['#private-project-back',()=>{if(!busy){clearMail();review=null;changed('#private-project-title');}}],['#private-project-new',()=>{if(!busy&&canUse()&&list&&list.expiresAt>clock())startDraft(list.expiresAt);}]])if(target.closest(selector)){void action();return true;}const template=target.closest('[data-private-project-template]');if(template){void read(template.dataset.privateProjectTemplate,true);return true;}const selected=target.closest('[data-private-project]');if(selected){void read(selected.dataset.privateProject);return true;}return false;},dispose(){notes?.reset();clearMail();commonPanel?.dispose();hierarchyPanel?.dispose();taskPanel?.dispose();reset();disposed=true;}};
}
