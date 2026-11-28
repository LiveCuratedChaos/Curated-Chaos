import {escapeHtml as escape} from './core.mjs';

export function createHouseholdBriefPanel({client,context,onChange,clock=Date.now}){
 let choices=null,selected='',summary=null,pending=false,error='',generation=0,expiresAt=0,expiryTimer;
 const currentSummary=()=>summary&&summary.day===context()?.day&&expiresAt>clock()?summary:null;
 function clearSummary(){clearTimeout(expiryTimer);summary=null;expiresAt=0;}
 function clearCounts(){
  generation++;
  clearSummary();pending=false;error='';
 }
 function reset(){
  clearCounts();
  choices=null;selected='';
 }
 async function load(householdId,refresh=false){
  const current=context();
  if(!current)return;
  const version=++generation;
  selected=householdId;clearSummary();pending=true;error='';onChange();
  try{
   if(refresh){
    const result=await client.householdBriefChoices();
    if(version!==generation||context()?.day!==current.day)return;
    if(!Array.isArray(result.choices)||result.choices.some(choice=>
      typeof choice?.householdId!=='string'||typeof choice.name!=='string'))throw Error();
    choices=result.choices;
    if(!choices.some(choice=>choice.householdId===selected))selected='';
   }
   if(!selected)return;
   const {summary:result}=await client.householdBriefDay({householdId:selected,day:current.day});
   if(version!==generation||context()?.day!==current.day)return;
   if(!result||result.day!==current.day||
      !['dueTasks','completedTasks','events'].every(key=>Number.isSafeInteger(result[key])&&result[key]>=0))throw Error();
   summary=result;expiresAt=clock()+30000;
   expiryTimer=setTimeout(()=>{clearSummary();onChange();},30000);
   expiryTimer.unref?.();
  }catch{
   if(version!==generation)return;
   choices=null;selected='';summary=null;error='Household access could not be verified.';
  }finally{
   if(version===generation){pending=false;onChange();}
  }
 }
 return {
  reset,clearCounts,
  currentSummary,
  open:()=>load('',true),
  select:id=>{if(id===''||choices?.some(choice=>choice.householdId===id))return load(id);},
  recheck:()=>{if(selected&&!pending)void load(selected,true);},
  render({blocked=false}={}){
   const summary=currentSummary();
   const disabled=blocked?' disabled':'';
   return '<h2>Household Brief</h2>'+
    (choices?'<label>Household <select id="private-household-brief-choice"'+disabled+'><option value="">Choose a Household</option>'+
     choices.map(choice=>'<option value="'+escape(choice.householdId)+'"'+(choice.householdId===selected?' selected':'')+'>'+escape(choice.name)+'</option>').join('')+
     '</select></label>':'<button type="button" class="btn" id="private-household-brief-open"'+(blocked||pending?' disabled':'')+'>Choose a Household</button>')+
    (pending?'<p role="status">Checking Household access…</p>':error?'<p role="status">'+error+'</p>':
     choices?.length===0?'<p role="status">No Households are available.</p>':
     summary?'<p role="status">For '+escape(summary.day)+' · '+summary.dueTasks+' due tasks · '+summary.completedTasks+' completed tasks · '+summary.events+' events</p>':'');
  }
 };
}
