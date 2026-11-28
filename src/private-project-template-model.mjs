import {projectFields} from './private-project-model.mjs';

export const PROJECT_TEMPLATE_TYPE='project_template';
export const PROJECT_TEMPLATE_ORIGIN='PRIVATE_COOKIE_PROJECT_TEMPLATE';

export function projectTemplateFields(value){
 if(!value||Object.keys(value).sort().join(',')!=='description,name,section,separateRecurring,title'||
 typeof value.name!=='string'||!value.name.trim()||value.name.trim().length>100||
 /[\u0000-\u001f\u007f]/.test(value.name)||typeof value.separateRecurring!=='boolean')throw Error('Enter a valid project template.');
 const {name,...fields}=value;
 const {status,...draft}=projectFields({...fields,status:'Planned'});
 return {name:name.trim(),...draft};
}

export function projectTemplateRecord(row,ownerId){
 if(!row||!ownerId||row.owner_id!==ownerId||row.household_id!==null||row.visibility!=='private'||
 row.item_type!==PROJECT_TEMPLATE_TYPE||row.origin!==PROJECT_TEMPLATE_ORIGIN||
 row.deleted_at!==null||!Number.isSafeInteger(row.version)||row.version<1||
 typeof row.id!=='string'||!/^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i.test(row.id)||row.payload?.fictional!==true||
 row.payload.schemaVersion!==1||row.payload.section!==row.section)throw Error('Project template unavailable.');
 const {fictional,schemaVersion,...fields}=row.payload;
 const verified=projectTemplateFields(fields);
 if(Object.keys(verified).some(key=>verified[key]!==fields[key]))throw Error('Project template is not canonical.');
 return verified;
}
