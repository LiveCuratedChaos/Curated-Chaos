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
