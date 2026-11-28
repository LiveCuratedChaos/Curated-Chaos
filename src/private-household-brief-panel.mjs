import {escapeHtml as escape} from './core.mjs';

export function createHouseholdBriefPanel({client,context,onChange}){
 let choices=null,selected='',summary=null,pending=false,error='',generation=0;
 function clearCounts(){
  generation++;
  summary=null;pending=false;error='';
 }
 function reset(){
  clearCounts();
  choices=null;selected='';
 }
 async function load(householdId,refresh=false){
  const current=context();
  if(!current)return;
  const version=++generation;
  selected=householdId;summary=null;pending=true;error='';onChange();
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
   summary=result;
  }catch{
   if(version!==generation)return;
   choices=null;selected='';summary=null;error='Household access could not be verified.';
  }finally{
   if(version===generation){pending=false;onChange();}
  }
 }
 return {
  reset,clearCounts,
  open:()=>load('',true),
  select:id=>{if(id===''||choices?.some(choice=>choice.householdId===id))return load(id);},
  recheck:()=>{if(selected&&!pending)void load(selected,true);},
  render({blocked=false}={}){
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
