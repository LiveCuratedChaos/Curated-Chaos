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
