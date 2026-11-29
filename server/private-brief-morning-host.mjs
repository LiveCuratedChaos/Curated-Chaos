import {createHash} from 'node:crypto';
import {validateBriefLayout} from '../src/private-brief-layout.mjs';
import {createPrivateBriefMorningStore} from './private-brief-morning-store.mjs';
import {privateWorkspaceBrief} from './private-workspace-brief.mjs';
import {stableStringify} from './stable-json.mjs';

const coreCounts = new Set(['dueTasks', 'upcomingTasks', 'undatedTasks', 'completedTasks',
 'eventsToday', 'upcomingEvents', 'notes']);

// The host supplies a trusted transaction and a current, transaction-bound
// authorization reader for the entire private core inventory. A partial grant
// must deny this aggregate rather than turn excluded records into zero counts.
export function createPrivateBriefMorningHost({transaction, readCurrentAccess, clock = Date.now, allowUndated = false}) {
 if (typeof transaction !== 'function' || typeof readCurrentAccess !== 'function' || typeof allowUndated !== 'boolean') {
  throw TypeError('A trusted transaction and current Brief access reader are required.');
 }
 return createPrivateBriefMorningStore({transaction, clock, async readState(query, ownerId) {
  const access = await readCurrentAccess(query, ownerId);
  if (access?.allowed !== true || typeof access.revision !== 'string' || !access.revision) return null;
  const {rows:preferences} = await query(`
   select r.version, r.updated_at::text as revision, r.payload->'briefLayout' as layout
   from public.cc_records r join public.cc_profiles p on p.user_id = r.owner_id
   where r.owner_id = $1 and r.household_id is null and r.visibility = 'private'
     and r.deleted_at is null and r.item_type = 'brief_preferences' and r.section = 'Personal Life'
     and r.origin = 'M1F_QA_SETTINGS' and r.payload @> '{"fictional":true,"source":"M1F_QA_SETTINGS"}'
   limit 2 for share of r, p`, [ownerId]);
  if (preferences.length !== 1) return null;
  const preference = preferences[0];
  let savedLayout;
  try {
   savedLayout = validateBriefLayout(preference.layout);
  } catch {
   return null;
  }
  if (savedLayout.refresh?.morning !== true) return null;
  const sections = savedLayout.sections.filter(({id, display}) =>
   display === 'expanded' && coreCounts.has(id) && (id !== 'undatedTasks' || allowUndated));
  if (!sections.length) return null;
  const {rows} = await query(`
   select id, owner_id, household_id, visibility, section, item_type, deleted_at, version,
     created_at::text, updated_at::text,
     jsonb_strip_nulls(jsonb_build_object('fictional', payload->'fictional', 'title', payload->'title',
      'day', payload->'day', 'done', payload->'done', 'time', payload->'time',
      'all_day', payload->'all_day', 'end_day', payload->'end_day', 'end_time', payload->'end_time')) as payload
   from public.cc_records where owner_id = $1 and visibility = 'private' and household_id is null
     and deleted_at is null and item_type in ('task', 'event', 'note')
   order by id limit 2001 for share`, [ownerId]);
  if (rows.length > 2000) return null;
  const revision = createHash('sha256').update(stableStringify({
   access:access.revision, preference, allowUndated,
   records:rows.map(({id, version, updated_at})=>[id, version, updated_at])
  })).digest('hex');
  return {allowed:true, savedLayout, revision, generateCounts(day) {
   const {counts} = privateWorkspaceBrief({rows, ownerId, now:clock(), selectedDay:day, allowUndated});
   return Object.fromEntries(sections.map(({id})=>[id, counts[id]]));
  }};
 }});
}
