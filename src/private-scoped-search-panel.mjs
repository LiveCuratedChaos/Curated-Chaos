import {escapeHtml as e} from './core.mjs';

const sections=['Home','Personal Life','Work','School','Calendar','Documents'];

export function createScopedSearchPanel({client,canUse,onChange,onLock=()=>{},allowUnlock=false}){
 let selectedHousehold=null,searchText='';
 let generation=0,choices=null,results=null,source=null,busy=false,locking=false,error='',notice='';
 function reset(){generation++;selectedHousehold=null;searchText='';choices=results=source=null;busy=locking=false;error=notice='';}
 async function run(work,apply){
  if(busy||!canUse())return;
  const current=++generation;
  busy=true;error=notice='';source=null;onChange();
  try{
   const value=await work();
   if(current===generation&&canUse())apply(value);
  }catch{
   if(current===generation){results=null;error='Search or record access is unavailable.';}
  }finally{
   if(current===generation){busy=false;onChange();}
  }
 }
 const row=value=>value&&typeof value.title==='string'&&typeof value.section==='string'&&
  ['task','note','event','project'].includes(value.type);
 return {
  reset,
  input(event){
   if(event.target.name!=='scoped-household')return false;
   selectedHousehold=event.target.value||null;
   searchText=event.target.form?.elements?.['scoped-query']?.value??searchText;
   results=source=null;
   onChange();
   return true;
  },
  submit(event){
   if(event.target.id==='private-scoped-unlock-form'){
    event.preventDefault();
    if(!allowUnlock||busy||!canUse())return true;
    const {section,code}=event.target.elements;
    const selected=section.value,value=code.value;
    code.value='';
    if(!sections.includes(selected)||!/^\d{6}$/.test(value))return true;
    results=null;
    void run(()=>client.unlockScopedSearch(selected,value),response=>{
     if(response?.unlocked!==true)throw Error();
     notice='Search unlocked for '+selected+'.';
    });
    return true;
   }
   if(event.target.id!=='private-scoped-search-form')return false;
   event.preventDefault();
   if(!choices||busy||!canUse())return true;
   const fields=new FormData(event.target),householdId=fields.get('scoped-household')||null;
   const query=String(fields.get('scoped-query')??'').trim();
   if(!query||query.length>100||householdId&&!choices.some(choice=>choice.id===householdId))return true;
   selectedHousehold=householdId;searchText=query;results=null;
   void run(()=>client.scopedTitleSearch({householdId,query}),value=>{
    if(!Array.isArray(value?.results)||value.results.length>50||
       !value.results.every(item=>row(item)&&/^[A-Za-z0-9_-]{43}$/.test(item.token)))throw Error();
    results=value.results;
   });
   return true;
  },
  click(event){
   const target=event.target;
   if(target.closest('#private-scoped-search-lock')){
    if(locking||!canUse())return true;
    reset();
    onLock();
    locking=true;
    void run(async()=>{
     const current=generation;
     try{return await client.lockScopedSearch();}
     finally{if(current===generation)locking=false;}
    },value=>{
     if(value?.locked!==true)throw Error();
    });
    return true;
   }
   if(target.closest('#private-scoped-search-start')){
    void run(()=>client.scopedHouseholds(),value=>{
     if(!Array.isArray(value?.choices)||!value.choices.every(choice=>typeof choice.id==='string'&&typeof choice.name==='string'))throw Error();
     choices=value.choices;
    });
    return true;
   }
   const button=target.closest('[data-scoped-result]');
   if(!button)return false;
   const token=button.dataset.scopedResult;
   if(results?.some(item=>item.token===token))void run(()=>client.openScopedSearchResult(token),value=>{
    if(!row(value?.source))throw Error();
    source=value.source;
   });
   return true;
  },
  render(){
   if(!canUse())return '';
   const disabled=busy?' disabled':'';
   return '<section class="panel" aria-label="Profile and Household search">'+
    (choices===null?'<button type="button" class="btn" id="private-scoped-search-start"'+disabled+'>Search profile or Household</button>':
     '<form id="private-scoped-search-form"><label class="field-label">Search scope<select name="scoped-household"'+disabled+'>'+
     '<option value="">Active profile</option>'+choices.map(choice=>'<option value="'+e(choice.id)+'"'+
      (choice.id===selectedHousehold?' selected':'')+'>'+e(choice.name)+'</option>').join('')+
     '</select></label><label class="field-label">Title<input name="scoped-query" value="'+e(searchText)+
     '" maxlength="100" required'+disabled+'></label><button class="btn"'+disabled+'>Search selected scope</button></form>')+
    (allowUnlock?'<form id="private-scoped-unlock-form"><label class="field-label">Section to unlock'+
     '<select name="section"'+disabled+'>'+sections.map(section=>'<option>'+e(section)+'</option>').join('')+
     '</select></label><label class="field-label">Authenticator code<input name="code" type="password" inputmode="numeric"'+
     ' autocomplete="one-time-code" maxlength="6" pattern="[0-9]{6}" required'+disabled+
     '></label><button class="btn"'+disabled+'>Unlock search section</button></form>':'')+
    '<button type="button" class="btn" id="private-scoped-search-lock"'+(locking?' disabled':'')+'>Lock scoped search</button>'+
    (busy?'<p role="status">Checking access…</p>':'')+
    (notice?'<p role="status">'+e(notice)+'</p>':'')+
    (error?'<p role="alert">'+e(error)+'</p>':'')+
    (results?results.length?'<ul>'+results.map(item=>'<li><button type="button" class="btn" data-scoped-result="'+
     e(item.token)+'"'+disabled+'>'+e(item.title)+'</button> · '+e(item.section)+'</li>').join('')+'</ul>':'<p>No matching records.</p>':'')+
    (source?'<section aria-label="Verified original record"><h3>'+e(source.title)+'</h3><p>'+e(source.type)+' · '+e(source.section)+'</p>'+
     (typeof source.detailText==='string'?'<pre class="private-note-body">'+e(source.detailText)+'</pre>':'')+'</section>':'')+
    '</section>';
  }
 };
}
