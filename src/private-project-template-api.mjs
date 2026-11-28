import {PROJECT_TEMPLATE_TYPE,PROJECT_TEMPLATE_ORIGIN,projectTemplateRecord} from './private-project-template-model.mjs';

export function createPrivateProjectTemplateApi(request){
 function path(ownerId){
  if(typeof ownerId!=='string'||!/^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i.test(ownerId))throw Error('Verified project template owner required.');
  return '/rest/v1/cc_records?select=*&owner_id=eq.'+ownerId+'&visibility=eq.private&household_id=is.null&deleted_at=is.null&item_type=eq.'+PROJECT_TEMPLATE_TYPE+'&origin=eq.'+PROJECT_TEMPLATE_ORIGIN;
 }
 return {
  listProjectTemplates:(token,owner)=>request(path(owner)+'&order=id.asc&limit=501',{},token),
  getProjectTemplate(token,owner,id){
   if(typeof id!=='string'||!/^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i.test(id))throw Error('Verified project template identity required.');
   return request(path(owner)+'&id=eq.'+id+'&limit=2',{},token);
  },
  addProjectTemplate(token,row){
   projectTemplateRecord({...row,version:1,deleted_at:null},row.owner_id);
   return request('/rest/v1/cc_records',{method:'POST',headers:{Prefer:'return=representation'},body:JSON.stringify(row)},token);
  }
 };
}
