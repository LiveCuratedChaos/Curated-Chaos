import {randomBytes,randomUUID} from 'node:crypto';
import {PROJECT_TEMPLATE_TYPE,PROJECT_TEMPLATE_ORIGIN,projectTemplateFields,projectTemplateRecord} from '../src/private-project-template-model.mjs';
import {stableStringify} from './stable-json.mjs';

const token=()=>randomBytes(32).toString('base64url');
export function createPrivateProjectTemplates({api,now}){
 const views=new Map();
 function clear(id){clearTimeout(views.get(id)?.timer);views.delete(id);}
 function current(view){return views.get(view.id)===view&&view.expiresAt>now();}
 function selected(id,actor){
  const view=views.get(id);
  if(!view||!current(view)||view.owner!==actor.ownerId)throw Error('Open project templates again.');
  return view;
 }
 async function get(actor,id){
  const rows=await api.getProjectTemplate(actor.accessToken,actor.ownerId,id);
  if(!Array.isArray(rows)||rows.length!==1||rows[0]?.id!==id)throw Error('Project template unavailable.');
  return {row:rows[0],fields:projectTemplateRecord(rows[0],actor.ownerId)};
 }
 return {
  clear,
  dispose(){for(const id of views.keys())clear(id);},
  async list(id,actor,expiresAt){
   clear(id);
   const view={id,owner:actor.ownerId,expiresAt:Math.min(expiresAt,now()+300000),actions:new Map()};
   view.timer=setTimeout(()=>clear(id),Math.max(1,view.expiresAt-now()));
   view.timer.unref?.();
   views.set(id,view);
   const rows=await api.listProjectTemplates(actor.accessToken,actor.ownerId);
   if(!current(view)||!Array.isArray(rows)||rows.length>500||new Set(rows.map(row=>row?.id)).size!==rows.length)throw Error('Project templates unavailable.');
   const templates=rows.map(row=>{
    const fields=projectTemplateRecord(row,actor.ownerId),selectionToken=token();
    view.actions.set(selectionToken,{row,fields});
    return {name:fields.name,selectionToken};
   }).sort((a,b)=>a.name.localeCompare(b.name));
   return {templates,expiresAt:view.expiresAt};
  },
  async read(id,actor,key){
   const view=selected(id,actor),expected=view.actions.get(key);
   if(!expected)throw Error('Select a displayed template.');
   try{
    const {row,fields}=await get(actor,expected.row.id);
    if(!current(view)||view.actions.get(key)!==expected||row.version!==expected.row.version||
       stableStringify(fields)!==stableStringify(expected.fields))throw Error('Project template changed.');
    return {fields,expiresAt:view.expiresAt};
   }catch(error){
    view.actions.delete(key);
    throw error;
   }
  },
  prepare(id,actor,values){
   const view=selected(id,actor),fields=projectTemplateFields(values),reviewId=token();
   view.review={view,fields,reviewId};
   return {fields,reviewId,expiresAt:view.expiresAt};
  },
  claim(id,actor,reviewId){
   const view=selected(id,actor),review=view.review;
   if(!review||review.reviewId!==reviewId)throw Error('Approve the displayed review.');
   clear(id);
   return review;
  },
  async save({view,fields},actor){
   if(view.owner!==actor.ownerId||view.expiresAt<=now())throw Error('Project template review expired.');
   const row={id:randomUUID(),owner_id:actor.ownerId,household_id:null,visibility:'private',section:fields.section,
    item_type:PROJECT_TEMPLATE_TYPE,origin:PROJECT_TEMPLATE_ORIGIN,payload:{fictional:true,schemaVersion:1,...fields}};
   const acknowledgement=await api.addProjectTemplate(actor.accessToken,row);
   if(!Array.isArray(acknowledgement)||acknowledgement.length!==1||acknowledgement[0]?.id!==row.id||
    acknowledgement[0]?.version!==1||stableStringify(projectTemplateRecord(acknowledgement[0],actor.ownerId))!==stableStringify(fields))throw Error('Project template save could not be confirmed.');
   const saved=await get(actor,row.id);
   if(saved.row.version!==1||stableStringify(saved.fields)!==stableStringify(fields))throw Error('Project template reread could not be confirmed.');
   return {saved:true};
  }
 };
}
