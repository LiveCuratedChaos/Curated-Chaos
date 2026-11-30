import {validSavedSearchFilters} from './private-saved-search-panel.mjs';

const calendarKeys=['eventKind','eventSource','eventCategory'];
const filterDefaults={query:'',priority:'all',dateFrom:'',dateTo:'',dateStatus:'all'};
export function deviceSearchFilters(fields){
 if(fields?.query!==''||Object.keys(fields).some(key=>!['query','type','section','status','priority','dateFrom','dateTo','dateStatus',...calendarKeys].includes(key)))return null;
 if(calendarKeys.some(key=>Object.hasOwn(fields,key))&&fields.eventCategory!=='all')return null;
 const filters={...filterDefaults,...fields};
 return validSavedSearchFilters(filters)?filters:null;
}

// Device-local metadata only. Never persist search text, record content, IDs or read handles.
const prefix='cc.private-device-activity.v1.';
const types=['searches','views'];
const days=[1,7,30];
const dayMs=86400000;
const defaults=()=>({enabled:false,days:7,times:[]});

export function createPrivateDeviceActivity({storage,now=Date.now}={}){
 let sequence=0,views=[];
 function key(id){
  return typeof id==='string'&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)?prefix+id.toLowerCase():null;
 }
 function load(id){
  const name=key(id);
  if(!name||!storage)return null;
  try {
   const raw=storage.getItem(name);
   if(raw===null)return {searches:defaults(),views:defaults()};
   if(raw.length>16384)return null;
   const value=JSON.parse(raw);
   return Object.fromEntries(types.map(type=>{
    const entry=value?.[type];
    if(entry?.enabled!==true||!days.includes(entry.days)||!Array.isArray(entry.times))return [type,defaults()];
    const time=now();
    const times=entry.times.filter(stamp=>Number.isSafeInteger(stamp)&&stamp>=0&&stamp<=time&&stamp>time-entry.days*dayMs).slice(-50);
    const replays=type==='searches'&&Array.isArray(entry.replays)?entry.replays.flatMap(row=>{
     const filters=deviceSearchFilters(row?.filters);
     return filters&&times.includes(row.time)?[{time:row.time,filters}]:[];
    }).slice(-50):[];
    return [type,{enabled:true,days:entry.days,times,...(replays.length?{replays}:{})}];
   }));
  } catch {return null;}
 }
 function save(id,value){
  try {storage.setItem(key(id),JSON.stringify(value));return true;}catch{return false;}
 }
 function currentViews(id,entry){
  return views.filter(row=>row.owner===key(id)&&row.expiresAt>now()&&entry?.enabled&&entry.times.includes(row.time));
 }
 return {
  forgetViews(){views=[];},
  viewChoices(id){
   views=currentViews(id,load(id)?.views);
   return views.map(({choice,kind,time})=>({choice,kind,time}));
  },
  takeView(id,choice){
   views=currentViews(id,load(id)?.views);
   const row=views.find(item=>item.choice===choice);
   if(!row)return null;
   views=views.filter(item=>item!==row);
   return {kind:row.kind,token:row.token};
  },
  read(id){
   const value=load(id);
   if(value){
    try{
     const raw=storage.getItem(key(id));
     if(raw!==null&&raw!==JSON.stringify(value)&&!save(id,value))return null;
    }catch{return null;}
   }
   return value;
  },
  configure(id,type,{enabled,retentionDays}){
   const value=load(id);
   if(!value||!types.includes(type)||typeof enabled!=='boolean'||!days.includes(retentionDays))return false;
   const times=enabled?value[type].times.filter(stamp=>stamp>now()-retentionDays*dayMs):[];
   const replays=enabled?value[type].replays?.filter(row=>times.includes(row.time)):null;
   value[type]={enabled,days:retentionDays,times,...(replays?.length?{replays}:{})};
   if(type==='views')views=currentViews(id,value.views);
   return save(id,value);
  },
  clear(id,type){
   const value=load(id);
   if(!value||!types.includes(type))return false;
   value[type].times=[];
   delete value[type].replays;
   if(type==='views')views=[];
   return save(id,value);
  },
  record(id,type,fields){
   const value=load(id);
   if(!value||!types.includes(type)||!value[type].enabled)return false;
   const time=now();
   const entry=value[type];
   entry.times=[...entry.times,time].slice(-50);
   const filters=type==='searches'?deviceSearchFilters(fields):null;
   const replays=(entry.replays??[]).filter(row=>entry.times.includes(row.time));
   if(filters)replays.push({time,filters});
   if(replays.length)entry.replays=replays.slice(-50);
   else delete entry.replays;
   if(!save(id,value))return false;
   if(type==='views'&&['task','note'].includes(fields?.kind)&&/^[A-Za-z0-9_-]{43}$/.test(fields.token??'')&&
      Number.isFinite(fields.expiresAt)&&fields.expiresAt>time&&fields.expiresAt<=time+300000){
    views=currentViews(id,entry).filter(row=>row.token!==fields.token||row.kind!==fields.kind);
    views.push({...fields,owner:key(id),choice:String(++sequence),time});
    views=views.slice(-50);
   }
   return true;
  },
 };
}
