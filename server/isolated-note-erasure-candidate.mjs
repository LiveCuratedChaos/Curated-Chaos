// Server-only composition for an explicitly selected isolated development target.
import {createServer} from 'node:http';
import {createDurableWorkspaceSessions} from './durable-workspace-sessions.mjs';
import {createIsolatedAuthenticatorVerifier} from './isolated-authenticator-verifier.mjs';
import {createPrivateNoteErasureSession} from './private-note-erasure-session.mjs';
import {createPrivateSessionHttp} from './private-workspace-session-http.mjs';
import {makePrivateWorkspaceStatic} from './private-workspace-static.mjs';
import {createHttpsPrivateWorkspacePreview} from './https-private-workspace-preview.mjs';
import {createScopedSearchUnlockAdapter} from './private-scoped-search-unlock.mjs';
import {privateSessionHtml,privateSessionScript,privateSessionCss} from './private-workspace-session-ui.mjs';

const innerOrigin='http://127.0.0.1:5313';
const cookieName='cc_workspace_staging';

export function createIsolatedNoteErasureCandidate({
 origin,root,approvedProjectRef,authConfig,api,repository,sealer,keyVersion,query,scopedQuery=null,fetchImpl,now=Date.now,allowR12Loopback=false,allowR13Loopback=false,
}={}){
 if(typeof approvedProjectRef!=='string'||!approvedProjectRef||approvedProjectRef!==authConfig?.projectRef||
    typeof root!=='string'||!root||typeof query!=='function')throw Error('Explicit isolated Auth and database configuration required.');
 const verifyStepUp=createIsolatedAuthenticatorVerifier(authConfig,{fetchImpl,now});
 const sessions=createDurableWorkspaceSessions({api,repository,sealer,keyVersion,now});
 const noteErasure=createPrivateNoteErasureSession({sessions,verifyStepUp,now,
  async inventory(owner,record){
   const {rows}=await query('select * from cc_private.private_note_erasure_inventory($1,$2)',[owner,record]);
   if(rows.length!==1)return null;
   const row=rows[0];
   return {...row,retained_versions:Number(row.retained_versions)};
  },
  async erase({ownerId,sessionId,recordId,sourceState,retainedVersions,revisionDigest}){
   const {rows}=await query('select cc_private.erase_reviewed_fictional_note($1,$2,$3,$4,$5,$6) as erased',
    [ownerId,sessionId,recordId,sourceState,retainedVersions,revisionDigest]);
   return rows.length===1&&rows[0].erased===true;
  },
 });
 const unlock=scopedQuery===null?null:createScopedSearchUnlockAdapter({query:scopedQuery,verifyStepUp});
 const scopedSearch=unlock?{
  ...unlock,
  searchTitles:api.searchScopedTitles,openSource:api.openScopedSearchSource,
  households:api.scopedSearchHouseholds,lock:api.lockScopedSearch,unlockedSections:api.unlockedSearchSections,
 }:null;
 const router=createPrivateSessionHttp({origin:innerOrigin,api,now,cookieName,durableSessions:sessions,noteErasure,scopedSearch,allowSearch:Boolean(unlock),
  allowBriefRead:true,allowRecentlyDeleted:true,ui:privateSessionHtml({allowBriefRead:true}),script:privateSessionScript,css:privateSessionCss});
 const workspace=makePrivateWorkspaceStatic({root,origin:innerOrigin,allowRecentlyDeleted:true,allowNoteErasure:!unlock,allowScopedSearch:Boolean(unlock),allowScopedUnlock:Boolean(unlock)});
 const server=createServer(async(req,res)=>{
  try{
   if(!await router.handle(req,res)&&!await workspace(req,res))res.writeHead(404,{'Cache-Control':'no-store'}).end('Not found');
  }catch{res.destroy();}
 });
 return createHttpsPrivateWorkspacePreview({origin,now,allowR12Loopback,allowR13Loopback,allowNoteErasure:!unlock,allowScopedSearch:Boolean(unlock),application:{
  server,httpsBridge:{origin:innerOrigin,cookieName,sourcesEnabled:false,noteErasureEnabled:!unlock,scopedSearchEnabled:Boolean(unlock)},
  dispose:()=>router.dispose(),
 }});
}
