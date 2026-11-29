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
 await db.exec(await readFile(new URL('../supabase/drafts/private_brief_history_retention.sql', import.meta.url), 'utf8'));
 await db.exec(await readFile(new URL('../supabase/drafts/private_brief_history_profile_retention.sql', import.meta.url), 'utf8'));
 await db.exec(await readFile(new URL('../supabase/drafts/private_brief_history_default_retention.sql', import.meta.url), 'utf8'));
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
   async list(owner) {
    return [
     {...await this.read(owner, id), snapshotId:id},
     {...await this.read(owner, id), ownerId:'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', snapshotId:id}
    ];
   },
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
 assert.deepEqual((await call('brief-history/list', {})).data, {
  snapshots:[{snapshotId:id, day:'2026-11-17', capturedAt:'2026-11-17T12:00:00.000Z'}],more:false
 });
 assert.equal((await call('brief-history/list', {ownerId:id})).status, 409);
 unlocked = false;
 assert.deepEqual((await call('brief-history/list', {})).data, {snapshots:[],more:false});
 assert.deepEqual((await call('brief-history/read', {snapshotId:id})).data, {available:false});
 assert.equal((await call('brief-history/read', {snapshotId:id, ownerId:id})).status, 409);
 assert.equal((await call('logout', {})).status, 200);
 assert.ok([401,403].includes((await call('brief-history/read', {snapshotId:id})).status));
 const disabled = await projectWorkspaceHttp(t, scope);
 assert.equal((await disabled.call('brief-history/read', {snapshotId:id})).status, 404);
 assert.equal((await disabled.call('brief-history/list', {})).status, 404);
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
  assert.equal((await call('brief')).status, 200);
  assert.equal((await call('logout', {})).status, 200);
 } finally {
  permission.resolve(true);
 }
 const result = await pending;
 assert.equal(result.status, 409);
 assert.equal(Object.hasOwn(result.data, 'snapshotId'), false);
 assert.equal(inserts, 0);
});

test('PostgreSQL retention protects favorites and other owners across expiry, rollback and cleanup retries', async t => {
 const {readFile} = await import('node:fs/promises');
 const {actor, administrator, createIsolatedDevelopmentDatabase, identities} =
  await import('./fixtures/isolated-development-database.mjs');
 const {createPrivateBriefHistoryStore} = await import('../server/private-brief-history-storage.mjs');
 const db = await createIsolatedDevelopmentDatabase();
 t.after(() => db.close());
 const {a:owner, b:other, sa:session} = identities;
 const day = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
 const capturedAt = day + 'T18:00:00.000Z';
 const start = Date.parse(capturedAt);
 const duration = 2 * 60 * 60 * 1000;
 let clock = start;
 const query = db.query.bind(db);
 await db.exec(await readFile(new URL('../supabase/drafts/private_brief_history.sql', import.meta.url), 'utf8'));
 const {rows:[legacy]} = await query(
  'insert into cc_private.brief_snapshots (owner_id, brief_day, captured_at, counts) values ($1, $2, $3, $4) returning id',
  [owner, day, capturedAt, '{"dueTasks":1}']
 );
 await db.exec(await readFile(new URL('../supabase/drafts/private_brief_history_retention.sql', import.meta.url), 'utf8'));
 await db.exec(await readFile(new URL('../supabase/drafts/private_brief_history_profile_retention.sql', import.meta.url), 'utf8'));
 await db.exec(await readFile(new URL('../supabase/drafts/private_brief_history_default_retention.sql', import.meta.url), 'utf8'));
 const options = {query, now:() => clock};
 const store = createPrivateBriefHistoryStore(options);
 await store.setRetention(owner, duration);

 const snapshot = {day, capturedAt, counts:{dueTasks:1}};
 const favorite = await store.insert(owner, snapshot);
 const foreign = await store.insert(other, snapshot);
 const fresh = await store.insert(owner, {...snapshot, capturedAt:new Date(start + 1).toISOString()});
 assert.equal(await store.setFavorite(other, favorite, true), false);
 assert.equal(await store.setFavorite(owner, favorite, true), true);
 const {projectWorkspaceHttp} = await import('./support/private-workspace-http.mjs');
 const {call} = await projectWorkspaceHttp(t, {
  fixtures:true, previewPort:5316, serveWorkspace:true, allowBriefRead:true,
  fixtureBriefHistory:{store, canRead:(_actor, section) => section === 'dueTasks'}
 });
 const {runPrivateBriefHistoryCleanup} = await import('../server/private-brief-history-cleanup.mjs');
 const run = (selectedOwner = owner, selectedStore = store, asOf = clock) =>
  runPrivateBriefHistoryCleanup({store:selectedStore, ownerId:selectedOwner, asOf});
 const discovered = async () => {
  const response = await call('brief-history/list', {});
  assert.equal(response.status, 200);
  return new Set(response.data.snapshots.map(row => row.snapshotId));
 };
 clock = start + duration - 1;
 assert.ok(await store.read(owner, legacy.id));
 assert.deepEqual(await discovered(), new Set([legacy.id, favorite, fresh]));
 assert.deepEqual(await run(), {deletedCount:0});
 clock++;
 assert.equal(await store.read(owner, legacy.id), null);
 assert.deepEqual(await discovered(), new Set([favorite, fresh]));
 assert.deepEqual((await call('brief-history/read', {snapshotId:legacy.id})).data, {available:false});
 assert.deepEqual((await call('brief-history/read', {snapshotId:foreign})).data, {available:false});
 assert.equal(await store.setFavorite(owner, legacy.id, true), false);
 assert.equal(await store.read(owner, foreign), null);
 assert.ok(await store.read(owner, favorite));
 assert.ok(await store.read(owner, fresh));
 assert.ok(await store.read(other, foreign));
 assert.deepEqual(await run(other), {deletedCount:0});
 await store.setRetention(other, duration);
 assert.equal(await store.read(other, foreign), null);
 await assert.rejects(store.setRetention(owner, undefined), TypeError);
 assert.deepEqual(new Set((await store.list(owner)).map(row => row.snapshotId)), new Set([favorite, fresh]));
 assert.deepEqual(await store.list(other), []);
 await assert.rejects(run(owner, store, clock + 1), TypeError);

 await actor(db, owner, session);
 await assert.rejects(query('update cc_private.brief_snapshots set favorited = true'), {code:'42501'});
 await assert.rejects(store.setRetention(owner, null), {code:'42501'});
 await assert.rejects(run(), {code:'42501'});
 await administrator(db);
 await store.setRetention(owner, null);
 assert.ok(await store.read(owner, legacy.id));
 assert.deepEqual(await run(), {deletedCount:0});
 await store.setRetention(owner, duration);
 await db.exec('begin');
 assert.deepEqual(await run(), {deletedCount:1});
 await db.exec('rollback');

 const lostReply = createPrivateBriefHistoryStore({...options, async query(...args) {
  await query(...args);
  throw Error('Fictional cleanup reply lost');
 }});
 await assert.rejects(run(owner, lostReply), /reply lost/);
 assert.deepEqual(await run(), {deletedCount:0});
 const {rows} = await query('select id from cc_private.brief_snapshots');
 assert.deepEqual(new Set(rows.map(row => row.id)), new Set([favorite, fresh, foreign]));

 assert.equal(await store.setFavorite(owner, favorite, false), true);
 assert.equal(await store.read(owner, favorite), null);
 assert.deepEqual((await store.list(owner)).map(row => row.snapshotId), [fresh]);
 assert.deepEqual(await discovered(), new Set([fresh]));
 assert.deepEqual(await run(), {deletedCount:1});
 assert.deepEqual(await run(), {deletedCount:0});
 assert.deepEqual(await run(other), {deletedCount:1});
 assert.deepEqual(await run(other), {deletedCount:0});
 assert.deepEqual((await query('select id from cc_private.brief_snapshots')).rows, [{id:fresh}]);
 const defaultOwner = identities.c;
 const defaultSnapshot = await store.insert(defaultOwner, snapshot);
 const protectedSnapshot = await store.insert(defaultOwner, snapshot);
 assert.equal(await store.setFavorite(defaultOwner, protectedSnapshot, true), true);
 clock = start + 90 * 86400000 - 1;
 assert.ok(await store.read(defaultOwner, defaultSnapshot));
 clock++;
 assert.equal(await store.read(defaultOwner, defaultSnapshot), null);
 assert.ok(await store.read(defaultOwner, protectedSnapshot));
 assert.equal(await store.setFavorite(defaultOwner, defaultSnapshot, true), false);
 await store.setRetention(defaultOwner, null);
 assert.ok(await store.read(defaultOwner, defaultSnapshot));
 await query('delete from cc_private.brief_snapshot_retention where owner_id = $1', [defaultOwner]);

 const {startDailyPrivateBriefHistoryCleanup} = await import('../server/private-brief-history-cleanup.mjs');
 const errors = [];
 t.mock.timers.enable({apis:['setInterval', 'Date'], now:clock - 86400000});
 const stop = startDailyPrivateBriefHistoryCleanup({store, ownerId:defaultOwner, onError:error => errors.push(error)});
 t.mock.timers.tick(86400000);
 await stop();
 t.mock.timers.reset();
 assert.deepEqual(errors, []);
 assert.deepEqual((await query('select id from cc_private.brief_snapshots where owner_id = $1',
  [defaultOwner])).rows, [{id:protectedSnapshot}]);
});

test('the snapshot panel uses signed-in discovery and clears details when access ends', async t => {
 const {projectWorkspaceHttp} = await import('./support/private-workspace-http.mjs');
 const {createBriefHistoryPanel} = await import('../src/private-brief-history-panel.mjs');
 const snapshotId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
 let saved, unlocked = true, expired = false, interrupted = false;
 const {call} = await projectWorkspaceHttp(t, {
  fixtures:true, previewPort:5316, serveWorkspace:true, allowBriefRead:true, allowBriefLayout:true,
  fixtureBriefHistory:{
   store:{
    async insert(ownerId, snapshot) {saved = {snapshotId, ownerId, ...snapshot}; return snapshotId;},
    async list(ownerId) {return saved?.ownerId === ownerId && !expired ? [saved] : [];},
    async read(ownerId, id) {return saved?.ownerId === ownerId && id === snapshotId && !expired ? saved : null;}
   },
   canRead:(_actor, section) => unlocked && section === 'dueTasks'
  }
 });
 const day = (await call('brief')).data.day;
 const request = async (action, body) => {
  const response = await call('brief-history/'+action, body);
  assert.equal(response.status, 200);
  return response.data;
 };
 let enabled = false, update;
 const panel = createBriefHistoryPanel({
  enabled:()=>enabled, currentDay:()=>day, escape:String, focus:()=>{},
  render:()=>update?.(),
  client:{
   briefHistoryList:offset=>request('list', {offset}),
   briefHistoryRead:snapshotId=>request('read', {snapshotId}),
   async briefHistoryCapture(day) {
    if (interrupted) throw Error('Fictional connection loss');
    return request('capture', {day, approved:true});
   }
  }
 });
 const click = (action, value) => panel.click({
  target:{closest:()=>({dataset:{briefHistory:action}, value})}
 });
 async function complete(action, value) {
  const done = Promise.withResolvers();
  let calls = 0;
  update = () => {if (++calls === 2) done.resolve();};
  click(action, value);
  await done.promise;
  update = null;
 }
 assert.equal(panel.markup(), '');
 enabled = true;
 click('review');
 click('cancel');
 assert.equal(saved, undefined);
 click('review');
 await complete('approve');
 assert.match(panel.markup(), /Snapshot saved/);
 await complete('browse');
 assert.match(panel.markup(), /Open snapshot for/);
 await complete('open', snapshotId);
 assert.match(panel.markup(), /Historical counts for/);
 unlocked = false;
 await complete('open', snapshotId);
 assert.doesNotMatch(panel.markup(), /Historical counts for/);
 assert.match(panel.markup(), /snapshot is unavailable/);
 unlocked = true;
 expired = true;
 await complete('browse');
 assert.doesNotMatch(panel.markup(), /Open snapshot for/);
 interrupted = true;
 click('review');
 await complete('approve');
 assert.match(panel.markup(), /Capture could not be confirmed/);
 assert.equal((await call('brief')).status, 200);
});
