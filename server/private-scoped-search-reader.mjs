import {randomBytes} from 'node:crypto';

const uuid=value=>typeof value==='string'&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value);
const types=['task','note','event','project'];
const sections=['Home','Personal Life','Work','School','Calendar'];

function validRow(row,{detail=false}={}){
 return Boolean(row&&(Object.keys(row).sort().join(',')==='record_id,record_type,section,title'||
  detail&&Object.keys(row).sort().join(',')==='detail_text,record_id,record_type,section,title'&&
    (row.detail_text===null||typeof row.detail_text==='string'&&[...row.detail_text].length<=10000))&&
  uuid(row.record_id)&&types.includes(row.record_type)&&sections.includes(row.section)&&
  typeof row.title==='string'&&row.title.trim()&&[...row.title].length<=200);
}

export function createPrivateScopedSearchReader({searchTitles,openSource,now=Date.now}){
 if(typeof searchTitles!=='function'||typeof openSource!=='function')throw Error('Current scoped search and source readers required.');
 const selections=new Map();

 function clear(context){selections.delete(context);}
 function assertActor(actor){
  if(!uuid(actor?.ownerId)||!uuid(actor.sessionId)||!actor.accessToken)throw Error('Active profile required.');
 }

 async function search(context,actor,{householdId=null,query},expiresAt){
  assertActor(actor);
  clear(context);
  if(householdId!==null&&!uuid(householdId)||typeof query!=='string'||!query.trim()||
     [...query.trim()].length>100||!Number.isFinite(expiresAt)||expiresAt<=now())throw Error('Invalid scoped search.');
  // Retain only live contexts, including while authorization requests are pending.
  for(const [id,state] of selections)if(state.deadline<=now())clear(id);
  const state={ownerId:actor.ownerId,sessionId:actor.sessionId,householdId,
   deadline:Math.min(expiresAt,now()+300000),actions:new Map()};
  selections.set(context,state);
  try{
   const rows=await searchTitles(actor,{householdId,query:query.trim()});
   if(selections.get(context)!==state||state.deadline<=now()||!Array.isArray(rows)||rows.length>50||
      !rows.every(validRow)||new Set(rows.map(row=>row.record_id)).size!==rows.length)throw Error('Scoped search unavailable.');
   return rows.map(({record_id,record_type,section,title})=>{
    const token=randomBytes(32).toString('base64url');
    state.actions.set(token,{id:record_id,type:record_type,section});
    return {token,type:record_type,section,title};
   });
  }catch{
   if(selections.get(context)===state)clear(context);
   throw Error('Scoped search unavailable.');
  }
 }

 async function open(context,actor,token){
  assertActor(actor);
  const state=selections.get(context);
  const selected=state?.actions.get(token);
  const current=()=>selections.get(context)===state&&state.deadline>now()&&state.actions.get(token)===selected;
  if(!selected||!current()||state.ownerId!==actor.ownerId||state.sessionId!==actor.sessionId)throw Error('Source unavailable.');
  let rows;
  try{rows=await openSource(actor,{householdId:state.householdId,recordId:selected.id});}
  catch{
   state.actions.delete(token);
   throw Error('Source unavailable.');
  }
  const row=Array.isArray(rows)&&rows.length===1?rows[0]:null;
  if(!current()||!validRow(row,{detail:true})||row.record_id!==selected.id||row.record_type!==selected.type||
     row.section!==selected.section){
   state.actions.delete(token);
   throw Error('Source unavailable.');
  }
  return {type:row.record_type,section:row.section,title:row.title,
   ...(typeof row.detail_text==='string'?{detailText:row.detail_text}:{})};
 }

 return {search,open,clear,dispose:()=>selections.clear()};
}
