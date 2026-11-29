import {setImmediate as dispatchJob} from 'node:timers/promises';
import assert from 'node:assert/strict';
import test from 'node:test';
import {duePrivateBriefSchedule, runPrivateBriefSchedule} from '../server/private-brief-schedule.mjs';
import {defaultBriefLayout} from '../src/private-brief-layout.mjs';

const optedIn = {...defaultBriefLayout(), refresh:{morning:true, recordChanges:false}};

test('closed-app eligibility requires a valid saved morning opt-in', () => {
 const now = Date.parse('2026-11-02T12:00:00Z');
 for (const layout of [
  null, {schemaVersion:6}, {...optedIn, refresh:{morning:false, recordChanges:true}},
  {...optedIn, sections:[]},
 ]) assert.equal(duePrivateBriefSchedule(layout, now), null);
 assert.equal(duePrivateBriefSchedule(optedIn, now), '2026-11-02');
 assert.equal(duePrivateBriefSchedule(optedIn, NaN), null);
});

test('7 a.m. Eastern uses the correct UTC offset across both clock changes', () => {
 for (const [day, hour] of [['2026-03-07', '12'], ['2026-03-08', '11'],
  ['2026-10-31', '11'], ['2026-11-01', '12']]) {
  const due = Date.parse(`${day}T${hour}:00:00Z`);
  assert.equal(duePrivateBriefSchedule(optedIn, due - 1), null);
  assert.equal(duePrivateBriefSchedule(optedIn, due), day);
  assert.equal(duePrivateBriefSchedule(optedIn, due + 60000), day);
 }
 assert.equal(duePrivateBriefSchedule(optedIn, Date.parse('2026-11-02T01:00:00Z')), '2026-11-01');
});

test('overlapping attempts recheck live eligibility and complete once per Eastern day', async () => {
 const ownerId = 'fictional-owner';
 let state = {allowed:true, savedLayout:optedIn};
 let queue = Promise.resolve();
 const completed = new Set();
 const attempts = [];
 const withOwnerTransaction = (owner, work) => {
  assert.equal(owner, ownerId);
  const run = queue.then(() => work({
   readCurrentEligibility: () => state,
   isComplete: day => completed.has(day),
   async generateAndComplete(day) {
    attempts.push(day);
    await Promise.resolve();
    completed.add(day);
   },
  }));
  queue = run.catch(() => {});
  return run;
 };
 const run = (at = '2026-11-02T12:00:00Z') => runPrivateBriefSchedule({
  ownerId, withOwnerTransaction, clock: () => Date.parse(at),
 });

 assert.deepEqual(await Promise.all([run(), run()]), ['completed', 'duplicate']);
 assert.equal(await run(), 'duplicate');
 const revoked = run('2026-11-03T12:00:00Z');
 state = {...state, allowed:false};
 assert.equal(await revoked, 'skipped');

 state = {allowed:true, savedLayout:{...optedIn, refresh:{morning:false, recordChanges:true}}};
 assert.equal(await run('2026-11-03T12:00:00Z'), 'skipped');
 assert.deepEqual(attempts, ['2026-11-02']);
});

test('browserless PostgreSQL run persists once, hides stale results and replaces the prior day', async t => {
 const {readFile} = await import('node:fs/promises');
 const {createIsolatedDevelopmentDatabase, identities} = await import('./fixtures/isolated-development-database.mjs');
 const {createPrivateBriefMorningStore} = await import('../server/private-brief-morning-store.mjs');
 const db = await createIsolatedDevelopmentDatabase();
 t.after(() => db.close());
 await db.exec(await readFile(new URL('../supabase/drafts/private_brief_morning.sql', import.meta.url), 'utf8'));
 const owner = identities.a;
 let revision = 'fictional-1', allowed = true, runs = 0;
 let now = Date.parse('2026-11-02T12:00:00Z');
 const open = () => createPrivateBriefMorningStore({
  transaction: work => db.transaction(tx => work(tx.query.bind(tx))),
  clock: () => now,
  readState: (_query, id) => ({
   allowed:allowed && id === owner, savedLayout:optedIn, revision,
   generateCounts: () => { runs++; return {dueTasks:1}; },
  }),
 });
 assert.deepEqual(await Promise.all([open().run(owner), open().run(owner)]), ['completed','duplicate']);
 assert.equal(runs, 1);
 assert.deepEqual(await open().read(owner), {generatedAt:new Date(now).toISOString(), counts:{dueTasks:1}});
 assert.equal(await open().read(identities.b), null);
 revision = 'fictional-2';
 assert.equal(await open().read(owner), null);
 now = Date.parse('2026-11-03T05:00:00Z');
 assert.equal(await open().read(owner), null);
 now += 7 * 3600000;
 allowed = false;
 assert.equal(await open().run(owner), 'skipped');
 allowed = true;
 assert.equal(await open().run(owner), 'completed');
 assert.equal((await db.query('select * from cc_private.brief_morning')).rows.length, 1);
});

test('isolated morning runtime dispatches before sign-in and enforces live grants on reopening', async t => {
 const {readFile} = await import('node:fs/promises');
 const {createIsolatedDevelopmentDatabase, identities} = await import('./fixtures/isolated-development-database.mjs');
 const {BRIEF_MORNING_STAGING_PROJECT, createPrivateBriefMorningStaging} = await import('../server/private-brief-morning-staging.mjs');
 const {projectWorkspaceHttp} = await import('./support/private-workspace-http.mjs');
 const {createPrivateBriefHistoryStore} = await import('../server/private-brief-history-storage.mjs');
 const {runPrivateBriefHistoryCleanup} = await import('../server/private-brief-history-cleanup.mjs');
 const db = await createIsolatedDevelopmentDatabase();
 t.after(() => db.close());
 await db.exec(await readFile(new URL('../supabase/drafts/private_brief_morning.sql', import.meta.url), 'utf8'));
 for (const draft of ['private_brief_history', 'private_brief_history_retention',
  'private_brief_history_profile_retention', 'private_brief_history_default_retention']) {
  await db.exec(await readFile(new URL('../supabase/drafts/'+draft+'.sql', import.meta.url), 'utf8'));
 }
 await db.exec(await readFile(new URL('../supabase/drafts/private_brief_morning_staging_grants.sql', import.meta.url), 'utf8'));
 const owner = identities.a;
 await db.query("insert into cc_private.brief_morning_staging_grants (owner_id,allowed) values ($1,true),($2,false)", [owner, identities.b]);
 const layout = {...optedIn, sections:optedIn.sections.map(section =>
  ({...section, display:section.id === 'dueTasks' ? 'expanded' : 'hidden'}))};
 const payload = value => JSON.stringify({fictional:true, source:'M1F_QA_SETTINGS', briefLayout:value});
 const {rows:[preference]} = await db.query(`insert into public.cc_records
  (owner_id,visibility,section,item_type,origin,payload)
  values ($1,'private','Personal Life','brief_preferences','M1F_QA_SETTINGS',$2) returning id`, [owner,payload(layout)]);
 const {rows:[task]} = await db.query(`insert into public.cc_records (owner_id,visibility,section,item_type,payload)
  values ($1,'private','Home','task','{"fictional":true,"title":"Fictional task","done":false,"day":"2026-10-31"}')
  returning id`, [owner]);
 let now = Date.parse('2026-11-02T11:59:59Z');
 const transaction = work => db.transaction(tx=>work(tx.query.bind(tx)));
 assert.throws(() => createPrivateBriefMorningStaging({project:'another-project',transaction}), TypeError);
 const openHost = () => createPrivateBriefMorningStaging({
  project:BRIEF_MORNING_STAGING_PROJECT, clock:()=>now, transaction,
 });
 const job = openHost();
 const dispatch = async ownerId => {
  await dispatchJob();
  return job.run(ownerId);
 };
 assert.throws(() => job.run('unselected'), TypeError);
 assert.equal(await dispatch(owner), 'skipped');
 now += 1000;
 assert.deepEqual(await Promise.all([dispatch(owner),dispatch(owner)]), ['completed','duplicate']);
 assert.equal(await dispatch(identities.b), 'skipped');
 assert.deepEqual(await openHost().read(owner), {
  generatedAt:new Date(now).toISOString(), counts:{dueTasks:1}
 });

 let retentionClock = Date.now();
 const historyStore = createPrivateBriefHistoryStore({query:db.query.bind(db), now:()=>retentionClock});
 const readCurrentHistoryAccess = async actor => {
  const {rows} = await db.query('select allowed from cc_private.brief_morning_staging_grants where owner_id=$1', [actor.ownerId]);
  return rows[0]?.allowed === true;
 };
 const {call} = await projectWorkspaceHttp(t, {fixtures:true, previewPort:5316,
  serveWorkspace:true, allowBriefRead:true, allowBriefLayout:true,
  fixtureBriefMorning:job, fixtureBriefHistory:{store:historyStore, canRead:readCurrentHistoryAccess}});
 assert.equal((await call('status')).data.briefHistoryAvailable, true);
 const initialBrief = await call('brief');
 assert.equal(initialBrief.data.morningGeneratedAt, new Date(now).toISOString());
 assert.equal((await call('brief-history/capture', {day:initialBrief.data.day, approved:false})).status, 409);
 assert.deepEqual((await call('brief-history/list', {})).data, {snapshots:[], more:false});

 async function captureAndReopen() {
  const capture = await call('brief-history/capture', {day:initialBrief.data.day, approved:true});
  assert.equal(capture.status, 200);
  assert.equal(capture.data.saved, true);
  const {snapshotId} = capture.data;
  const reopened = await call('brief-history/read', {snapshotId});
  assert.equal(reopened.data.available, true);
  assert.equal(reopened.data.snapshot.day, initialBrief.data.day);
  assert.equal(reopened.data.snapshot.counts.dueTasks, initialBrief.data.counts.dueTasks);
  const list = await call('brief-history/list', {});
  assert.ok(list.data.snapshots.some(snapshot => snapshot.snapshotId === snapshotId));
  return {snapshotId, capturedAt:reopened.data.snapshot.capturedAt};
 }

 const expiring = await captureAndReopen();
 retentionClock = Date.parse(expiring.capturedAt) + 90 * 86400000;
 assert.deepEqual((await call('brief-history/read', {snapshotId:expiring.snapshotId})).data, {available:false});
 assert.deepEqual((await call('brief-history/list', {})).data, {snapshots:[], more:false});
 const cleanup = () => runPrivateBriefHistoryCleanup({store:historyStore, ownerId:owner, asOf:retentionClock});
 assert.deepEqual(await cleanup(), {deletedCount:1});
 assert.deepEqual(await cleanup(), {deletedCount:0});
 retentionClock = Date.now();
 const retained = await captureAndReopen();
 await db.query("update public.cc_records set payload=jsonb_set(payload,'{title}','\"Changed title\"') where id=$1", [task.id]);
 assert.equal(await openHost().read(owner), null);
 assert.equal((await call('brief')).data.morningGeneratedAt, undefined);

 now += 86400000;
 await db.query('update public.cc_records set payload=$2 where id=$1',
  [preference.id,payload({...layout,refresh:{...layout.refresh,morning:false}})]);
 assert.equal(await dispatch(owner), 'skipped');
 await db.query('update public.cc_records set payload=$2 where id=$1', [preference.id,payload(layout)]);
 assert.equal(await dispatch(owner), 'completed');
 assert.equal((await call('brief')).data.morningGeneratedAt, new Date(now).toISOString());

 await db.query("update cc_private.brief_morning_staging_grants set allowed=false, revision=gen_random_uuid() where owner_id=$1", [owner]);
 assert.equal(await openHost().read(owner), null);
 const revoked = await call('brief');
 assert.equal(revoked.status, 200);
 assert.equal(revoked.data.morningGeneratedAt, undefined);
 assert.equal(revoked.data.counts.dueTasks, 1);
 assert.deepEqual((await call('brief-history/read', {snapshotId:retained.snapshotId})).data, {available:false});
 assert.deepEqual((await call('brief-history/list', {})).data, {snapshots:[], more:false});
 now += 86400000;
 assert.equal(await dispatch(owner), 'skipped');
});
