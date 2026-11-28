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
