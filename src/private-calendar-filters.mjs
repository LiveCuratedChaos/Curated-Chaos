export const CALENDAR_SOURCE_LABELS=Object.freeze({
 all:'All sources',manual:'Manual calendar',saved:'Saved calendar',
 google:'Google Calendar',mac:'Mac Calendar',other:'Other saved calendar',
});
export const CALENDAR_EVENT_SOURCE_LABELS=Object.freeze(Object.values(CALENDAR_SOURCE_LABELS).slice(1));
export const validCalendarSource=value=>typeof value==='string'&&Object.hasOwn(CALENDAR_SOURCE_LABELS,value);
export function calendarSourceMatches(label,filter){
 if(filter==='all')return true;
 if(!validCalendarSource(filter))return false;
 if(filter==='saved')return [CALENDAR_SOURCE_LABELS.saved,CALENDAR_SOURCE_LABELS.google,CALENDAR_SOURCE_LABELS.mac].includes(label);
 return CALENDAR_SOURCE_LABELS[filter]===label;
}

const manualOrigins=new Set(['M1B_MANUAL_QA','PRIVATE_COOKIE_EVENT_CREATE']);
const text=value=>typeof value==='string'?value.trim():'';

// Calendar source labels are derived from trusted event provenance, never from source IDs.
export function calendarEventSource(row){
 if(!row||row.item_type!=='event')throw Error('Calendar source could not be verified.');
 if(manualOrigins.has(row.origin))return 'Manual calendar';
 if(['google_readonly','google_import_qa'].includes(row.origin))return CALENDAR_SOURCE_LABELS.google;
 if(row.origin==='mac_calendar_import')return CALENDAR_SOURCE_LABELS.mac;
 return 'Other saved calendar';
}

export function calendarEventCategory(row){
 const value=text(row?.payload?.calendarCategory);
 if(!value)return 'Uncategorized';
 if(value.length>48||/[\u0000-\u001f\u007f]/.test(value))throw Error('Calendar category could not be verified.');
 return value;
}

export function calendarFilterDimensions(row){return{source:calendarEventSource(row),category:calendarEventCategory(row),householdVisible:row?.visibility==='household'&&row?.household_id!==null&&typeof row?.household_id==='string'};}

export const CALENDAR_FILTER_KEYS=Object.freeze(['eventKind','eventSource','eventCategory']);
export function validCalendarShortcut(filters){
 const category=filters?.eventCategory;
 return filters?.type==='event'&&['Calendar','all'].includes(filters.section)&&
  ['all','timed','allDay'].includes(filters.eventKind)&&validCalendarSource(filters.eventSource)&&
  typeof category==='string'&&category.length>0&&category.length<=48&&category===category.trim()&&!/[\u0000-\u001f\u007f]/.test(category);
}

export function appliedCalendarFilters(values){
 const filters=Object.fromEntries(CALENDAR_FILTER_KEYS.map(key=>[key,Object.hasOwn(values,key)?values[key]:'all']));
 if(!validCalendarShortcut({...filters,type:'event',section:'Calendar'}))throw Error('Choose valid Calendar filters.');
 return Object.fromEntries(Object.entries(filters).filter(([,value])=>value!=='all'));
}

export function eventMatchesCalendarFilters(row,filters){
 const {eventKind='all',eventSource='all',eventCategory='all'}=filters;
 return (eventKind==='all'||(row.allDay===true)===(eventKind==='allDay'))
  &&calendarSourceMatches(row.eventSource,eventSource)
  &&(eventCategory==='all'||row.eventCategory===eventCategory);
}
