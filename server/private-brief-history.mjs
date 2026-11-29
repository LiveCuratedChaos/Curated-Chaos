import {privateWorkspaceBrief} from './private-workspace-brief.mjs';
import {validDay} from '../src/dev-brief-model.mjs';
import {validateBriefLayout} from '../src/private-brief-layout.mjs';

// Callers supply already-authorized private rows. The access callback must
// deny an aggregate when any contributing source is no longer available.
const sections = ['dueTasks', 'upcomingTasks', 'undatedTasks', 'completedTasks',
 'eventsToday', 'upcomingEvents', 'notes'];

export function createPrivateBriefHistory({store, canRead, now = Date.now}) {
 async function capture({ownerId, rows, layout, day, allowUndated = true}) {
  const visible = validateBriefLayout(layout).sections.filter(section =>
   section.display === 'expanded' && sections.includes(section.id));
  const capturedAt = now();
  const brief = privateWorkspaceBrief({rows, ownerId, now:capturedAt, selectedDay:day, allowUndated});
  const counts = {};
  for (const {id} of visible) {
   if (Number.isSafeInteger(brief.counts[id]) && await canRead(ownerId, id) === true) counts[id] = brief.counts[id];
  }
  if (Object.keys(counts).length === 0) return null;
  return store.insert(ownerId, {day:brief.day, capturedAt:brief.checkedAt, counts});
 }

 async function read(ownerId, snapshotId) {
  return visibleSnapshot(ownerId, await store.read(ownerId, snapshotId));
 }

 async function visibleSnapshot(ownerId, row) {
  if (!row || row.ownerId !== ownerId || !validDay(row.day)) return null;
  const capturedAt = Date.parse(row.capturedAt);
  if (!Number.isFinite(capturedAt) || capturedAt > now() ||
      new Date(capturedAt).toISOString() !== row.capturedAt) return null;
  const counts = {};
  for (const id of sections) {
   const count = row.counts?.[id];
   if (Number.isSafeInteger(count) && count >= 0 && count <= 2000 &&
       await canRead(ownerId, id) === true) counts[id] = count;
  }
  return {day:row.day, capturedAt:row.capturedAt, counts};
 }
 async function list(ownerId, offset) {
  const rows = await store.list(ownerId, offset);
  const snapshots = [];
  for (const row of rows.slice(0,25)) {
   const snapshot = await visibleSnapshot(ownerId, row);
   if (snapshot && Object.keys(snapshot.counts).length) {
    snapshots.push({snapshotId:row.snapshotId, day:snapshot.day, capturedAt:snapshot.capturedAt});
   }
  }
  return {snapshots, more:rows.length>25};
 }
 return {capture, read, list};
}
