import test from 'node:test';
import assert from 'node:assert/strict';
import {createPrivateBriefHistory} from '../server/private-brief-history.mjs';
import {defaultBriefLayout} from '../src/private-brief-layout.mjs';

test('private Brief history preserves captured counts and filters them again when reopened', async () => {
 const owner = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
 const other = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
 const now = Date.parse('2026-11-28T18:00:00Z');
 const layout = defaultBriefLayout();
 layout.sections.find(section => section.id === 'notes').display = 'hidden';
 const allowed = new Set(['dueTasks', 'notes']);
 const store = {
  async insert(ownerId, snapshot) {
   this.row = {ownerId, ...structuredClone(snapshot)};
   return 'fixture-snapshot';
  },
  async read() {return this.row;}
 };
 const history = createPrivateBriefHistory({store, now:() => now,
  canRead:async (ownerId, section) => ownerId === owner && allowed.has(section)});
 const rows = [{id:other, owner_id:owner, household_id:null, visibility:'private',
  deleted_at:null, section:'Home', item_type:'task',
  payload:{fictional:true, title:'Fictional private title', day:'2026-11-28', done:false}}];
 rows.push({...rows[0], id:'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
  section:'Personal Life', item_type:'note', payload:{fictional:true, title:'Fictional hidden note'}});
 const id = await history.capture({ownerId:owner, rows, layout, day:'2026-11-28'});
 rows[0].payload.done = true;
 assert.deepEqual(await history.read(owner, id), {
  day:'2026-11-28', capturedAt:new Date(now).toISOString(), counts:{dueTasks:1}
 });
 assert.doesNotMatch(JSON.stringify(store.row), /Fictional private title|hidden note|token/);
 assert.equal(await history.read(other, id), null);
 allowed.delete('dueTasks');
 assert.deepEqual((await history.read(owner, id)).counts, {});
});

test('embedded PostgreSQL stores snapshots across service instances and denies direct browser access', async t => {
 const {readFile} = await import('node:fs/promises');
 const {actor, administrator, createIsolatedDevelopmentDatabase, identities} =
  await import('./fixtures/isolated-development-database.mjs');
 const {createPrivateBriefHistoryStore} = await import('../server/private-brief-history-storage.mjs');
 const db = await createIsolatedDevelopmentDatabase();
 t.after(() => db.close());
 await db.exec(await readFile(new URL('../supabase/drafts/private_brief_history.sql', import.meta.url), 'utf8'));
 const {a:owner, b:other, sa:session} = identities;
 const day = '2026-11-28';
 const now = () => Date.parse(day + 'T18:00:00Z');
 const openHistory = canRead => createPrivateBriefHistory({
  store:createPrivateBriefHistoryStore({query:db.query.bind(db)}), now, canRead
 });
 const id = await openHistory(() => true).capture({ownerId:owner, rows:[], layout:defaultBriefLayout(), day});
 const history = openHistory((_owner, section) => section === 'dueTasks');
 assert.deepEqual(await history.read(owner, id), {
  day, capturedAt:new Date(now()).toISOString(), counts:{dueTasks:0}
 });
 assert.equal(await history.read(other, id), null);
 const store = createPrivateBriefHistoryStore({query:db.query.bind(db)});
 for (const counts of [{title:'Fictional title'}, {dueTasks:'2'}, {dueTasks:0.5}]) {
  await assert.rejects(store.insert(owner, {day, capturedAt:new Date(now()).toISOString(), counts}),
   {code:'23514'});
 }
 await actor(db, owner, session);
 await assert.rejects(db.query('select counts from cc_private.brief_snapshots'), {code:'42501'});
 await assert.rejects(db.query('delete from cc_private.brief_snapshots'), {code:'42501'});
 await administrator(db);
 assert.equal((await db.query('select count(*)::int as total from cc_private.brief_snapshots')).rows[0].total, 1);
});

test('signed-in snapshot reads use the session owner and recheck source visibility', async t => {
 const {projectWorkspaceHttp} = await import('./support/private-workspace-http.mjs');
 const id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
 let capturedOwner;
 let unlocked = true;
 const fixtureBriefHistory = {
  store:{
   async read(owner, snapshotId) {
    capturedOwner ??= owner;
    assert.equal(owner, capturedOwner);
    assert.equal(snapshotId, id);
    return {ownerId:owner, day:'2026-11-17', capturedAt:'2026-11-17T12:00:00.000Z',
     counts:{dueTasks:2, notes:5}};
   }
  },
  async canRead(actor, section) {
   assert.equal(actor.ownerId, capturedOwner);
   return unlocked && section === 'dueTasks';
  }
 };
 const scope = {fixtures:true, previewPort:5316, serveWorkspace:true, allowBriefRead:true};
 const {call} = await projectWorkspaceHttp(t, {...scope, fixtureBriefHistory});
 const opened = await call('brief-history/read', {snapshotId:id});
 assert.equal(opened.status, 200);
 assert.deepEqual(opened.data.snapshot.counts, {dueTasks:2});
 assert.equal(Object.hasOwn(opened.data.snapshot, 'ownerId'), false);
 unlocked = false;
 assert.deepEqual((await call('brief-history/read', {snapshotId:id})).data, {available:false});
 assert.equal((await call('brief-history/read', {snapshotId:id, ownerId:id})).status, 409);
 assert.equal((await call('logout', {})).status, 200);
 assert.ok([401,403].includes((await call('brief-history/read', {snapshotId:id})).status));
 const disabled = await projectWorkspaceHttp(t, scope);
 assert.equal((await disabled.call('brief-history/read', {snapshotId:id})).status, 404);
});

test('approved signed-in capture uses saved layout and server records, then reopens the snapshot', async t => {
 const {projectWorkspaceHttp} = await import('./support/private-workspace-http.mjs');
 const id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
 let saved;
 let unlocked = true;
 const {call} = await projectWorkspaceHttp(t, {
  fixtures:true, previewPort:5316, serveWorkspace:true, allowBriefRead:true, allowBriefLayout:true,
  fixtureBriefHistory:{
   store:{
    async insert(ownerId, snapshot) {saved = {ownerId, ...snapshot}; return id;},
    async read(ownerId, snapshotId) {return snapshotId === id && saved?.ownerId === ownerId ? saved : null;}
   },
   canRead:(_actor, section) => unlocked && section === 'dueTasks'
  }
 });
 const day = (await call('brief')).data.day;
 assert.equal((await call('brief-history/capture', {day})).status, 409);
 assert.equal((await call('brief-history/capture', {day, approved:true, counts:{dueTasks:100}})).status, 409);
 assert.equal(saved, undefined);
 unlocked = false;
 assert.deepEqual((await call('brief-history/capture', {day, approved:true})).data, {saved:false});
 assert.equal(saved, undefined);
 unlocked = true;
 const created = await call('brief-history/capture', {day, approved:true});
 assert.equal(created.status, 200);
 assert.deepEqual(created.data, {saved:true, snapshotId:id});
 const opened = await call('brief-history/read', {snapshotId:id});
 assert.equal(opened.data.snapshot.day, day);
 assert.deepEqual(opened.data.snapshot.counts, {dueTasks:1});
});

test('a pending snapshot capture rejects duplicate requests and cannot insert after sign-out', async t => {
 const {projectWorkspaceHttp} = await import('./support/private-workspace-http.mjs');
 const checking = Promise.withResolvers();
 const permission = Promise.withResolvers();
 let inserts = 0;
 const {call} = await projectWorkspaceHttp(t, {
  fixtures:true, previewPort:5316, serveWorkspace:true, allowBriefRead:true, allowBriefLayout:true,
  fixtureBriefHistory:{
   store:{
    async insert() {inserts++; return 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';},
    async read() {return null;}
   },
   async canRead(_actor, section) {
    if (section !== 'dueTasks') return false;
    checking.resolve();
    return permission.promise;
   }
  }
 });
 const day = (await call('brief')).data.day;
 const approval = {day, approved:true};
 const pending = call('brief-history/capture', approval);
 try {
  await Promise.race([
   checking.promise,
   pending.then(() => assert.fail('Capture ended before checking section access'))
  ]);
  assert.equal((await call('brief-history/capture', approval)).status, 409);
  assert.equal((await call('logout', {})).status, 200);
 } finally {
  permission.resolve(true);
 }
 const result = await pending;
 assert.equal(result.status, 409);
 assert.equal(Object.hasOwn(result.data, 'snapshotId'), false);
 assert.equal(inserts, 0);
});
