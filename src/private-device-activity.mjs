// Device-local metadata only. Never persist search text, record content, IDs or read handles.
const prefix='cc.private-device-activity.v1.';
const types=['searches','views'];
const days=[1,7,30];
const dayMs=86400000;
const defaults=()=>({enabled:false,days:7,times:[]});

export function createPrivateDeviceActivity({storage,now=Date.now}={}){
 function key(id){
  return typeof id==='string'&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)?prefix+id.toLowerCase():null;
 }
 function load(id){
  const name=key(id);
  if(!name||!storage)return null;
  try {
   const raw=storage.getItem(name);
   if(raw===null)return {searches:defaults(),views:defaults()};
   if(raw.length>8192)return null;
   const value=JSON.parse(raw);
   return Object.fromEntries(types.map(type=>{
    const entry=value?.[type];
    if(entry?.enabled!==true||!days.includes(entry.days)||!Array.isArray(entry.times))return [type,defaults()];
    const time=now();
    const times=entry.times.filter(stamp=>Number.isSafeInteger(stamp)&&stamp<=time&&stamp>time-entry.days*dayMs).slice(-50);
    return [type,{enabled:true,days:entry.days,times}];
   }));
  } catch {return null;}
 }
 function save(id,value){
  try {storage.setItem(key(id),JSON.stringify(value));return true;}catch{return false;}
 }
 return {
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
   value[type]={enabled,days:retentionDays,times};
   return save(id,value);
  },
  clear(id,type){
   const value=load(id);
   if(!value||!types.includes(type))return false;
   value[type].times=[];
   return save(id,value);
  },
  record(id,type){
   const value=load(id);
   if(!value||!types.includes(type)||!value[type].enabled)return false;
   value[type].times=[...value[type].times,now()].slice(-50);
   return save(id,value);
  },
 };
}
