import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes,randomUUID} from 'node:crypto';
import {supportsOrdinaryWorkspaceRestore} from '../server/private-workspace-restore-contract.mjs';
import {sealPrivateWorkspace,inspectPrivateWorkspace} from '../server/private-workspace-backup.mjs';
import {PROJECT_TEMPLATE_TYPE,PROJECT_TEMPLATE_ORIGIN} from '../src/private-project-template-model.mjs';
import {actor,createIsolatedDevelopmentDatabase,identities} from './fixtures/isolated-development-database.mjs';
import {privateWorkspaceFixture} from './support/private-workspace-fixture.mjs';

test('named project templates persist independently and create a separately reviewed project',async t=>{
 const fixture=privateWorkspaceFixture(t,{allowProjects:true});
 const first=fixture.tab(),second=fixture.tab();
 await first.login();
 await second.login();
 const name='Fictional launch checklist';
 const fields={name,title:'Fictional launch',description:'\nFirst step',section:'Work',separateRecurring:false};
 assert.deepEqual((await first.client.listProjectTemplates()).templates,[]);
 await assert.rejects(first.client.reviewProjectTemplate({...fields,projectToken:'a'.repeat(43)}));
 const review=await first.client.reviewProjectTemplate(fields);
 assert.deepEqual(review.fields,fields);
 assert.deepEqual((await second.client.listProjectTemplates()).templates,[]);
 await assert.rejects(second.client.saveProjectTemplate(review.reviewId));
 assert.deepEqual(await first.client.saveProjectTemplate(review.reviewId),{saved:true});
 await assert.rejects(first.client.saveProjectTemplate(review.reviewId));
 const {templates:[selection]}=await second.client.listProjectTemplates();
 assert.equal(selection.name,name);
 await assert.rejects(first.client.readProjectTemplate(selection.selectionToken));
 const selected=await second.client.readProjectTemplate(selection.selectionToken);
 assert.deepEqual(selected.fields,fields);
 const draft={title:selected.fields.title,description:selected.fields.description,section:selected.fields.section,separateRecurring:selected.fields.separateRecurring};
 const filters={query:'',section:'all',status:'all',offset:0};
 const before=await second.client.projectsList(filters);
 const projectReview=await second.client.projectsReview({action:'create',fields:{...draft,status:'Planned'}});
 assert.equal((await first.client.projectsList(filters)).matchCount,before.matchCount);
 await second.client.projectsSave(projectReview.reviewId);
 const created=(await first.client.projectsList(filters)).projects.find(row=>row.title===draft.title);
 assert.equal(created.status,'Planned');
 assert.deepEqual((await second.client.readProjectTemplate(selection.selectionToken)).fields,fields);
});

test('workspace archive preserves the independent template and refuses injected project links',()=>{
 const ownerId=randomUUID(),stamp='2026-11-21T12:00:00.000Z',key=randomBytes(32);
 const source={id:randomUUID(),owner_id:ownerId,household_id:null,visibility:'private',section:'Work',
  item_type:PROJECT_TEMPLATE_TYPE,origin:PROJECT_TEMPLATE_ORIGIN,version:1,deleted_at:null,created_at:stamp,updated_at:stamp,
  payload:{fictional:true,schemaVersion:1,name:'Fictional template',title:'Project title',
   description:'\nPreserved details',section:'Work',separateRecurring:false}};
 try{
  const projectRef='fictional123';
  const sealed=sealPrivateWorkspace({projectRef,ownerId,rows:[source],key,now:Date.parse(stamp),snapshotId:randomUUID()});
  const {records:[record]}=inspectPrivateWorkspace(sealed.bytes,{projectRef,ownerId,key});
  assert.deepEqual(record,source);
  assert.equal(supportsOrdinaryWorkspaceRestore(record),true);
  assert.equal(supportsOrdinaryWorkspaceRestore({...record,payload:{...record.payload,noteIds:[randomUUID()]}}),false);
 }finally{key.fill(0);}
});

test('a refused project template selection cannot return an earlier pending original',async t=>{
 const {createPrivateProjectTemplates}=await import('../server/private-project-templates.mjs');
 const ownerId=randomUUID(),id=randomUUID();
 const original={id,owner_id:ownerId,household_id:null,visibility:'private',section:'Work',
  item_type:PROJECT_TEMPLATE_TYPE,origin:PROJECT_TEMPLATE_ORIGIN,version:1,deleted_at:null,
  payload:{fictional:true,schemaVersion:1,name:'Fictional template',title:'Fictional project',
   description:'Fictional protected details',section:'Work',separateRecurring:false}};
 let finish,reads=0;
 const service=createPrivateProjectTemplates({now:Date.now,api:{
  listProjectTemplates:async()=>[original],
  getProjectTemplate:async()=>{
   if(++reads===1)return new Promise(resolve=>{finish=resolve;});
   return [{...original,visibility:'household',household_id:randomUUID()}];
  },
 }});
 t.after(()=>service.dispose());
 const actor={ownerId,accessToken:'fictional session'};
 const {templates:[selection]}=await service.list('session',actor,Date.now()+60000);
 const pending=service.read('session',actor,selection.selectionToken);
 await assert.rejects(service.read('session',actor,selection.selectionToken),/unavailable/);
 finish([original]);
 await assert.rejects(pending,/changed/);
 await assert.rejects(service.read('session',actor,selection.selectionToken),/Select a displayed template/);
 assert.equal(reads,2);
});

test('PostgreSQL keeps named templates private even from a Household member with area access',async t=>{
 const db=await createIsolatedDevelopmentDatabase();
 t.after(()=>db.close());
 const {a,b,sa,sb}=identities,id=randomUUID();
 const payload={fictional:true,schemaVersion:1,name:'Fictional Home template',title:'Fictional project',
  description:'Reusable Home details',section:'Home',separateRecurring:true};
 const insert=(key,owner)=>db.query(
  "insert into public.cc_records(id,owner_id,household_id,visibility,section,item_type,origin,payload) values($1,$2,null,'private','Home',$3,$4,$5) returning version",
  [key,owner,PROJECT_TEMPLATE_TYPE,PROJECT_TEMPLATE_ORIGIN,JSON.stringify(payload)]);
 await actor(db,a,sa);
 assert.equal((await insert(id,a)).rows[0].version,1);
 const read=()=>db.query('select payload from public.cc_records where id=$1',[id]);
 assert.deepEqual((await read()).rows,[{payload}]);
 await actor(db,b,sb);
 assert.deepEqual((await read()).rows,[]);
 await assert.rejects(insert(randomUUID(),a),{code:'42501'});
 await actor(db,a,sa);
 assert.deepEqual((await read()).rows,[{payload}]);
});
