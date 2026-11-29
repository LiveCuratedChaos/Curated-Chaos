import {duePrivateBriefSchedule, runPrivateBriefSchedule} from './private-brief-schedule.mjs';

const countKeys = ['dueTasks','upcomingTasks','undatedTasks','completedTasks','eventsToday','upcomingEvents','notes'];

function safeCounts(counts) {
 const entries = Object.entries(counts ?? {});
 if (!entries.length || entries.some(([key, value]) =>
  !countKeys.includes(key) || !Number.isSafeInteger(value) || value < 0)) {
  throw Error('Invalid morning Brief counts.');
 }
 return Object.fromEntries(entries);
}

// The state reader must authorize current source access and return a revision
// covering every contributing source, the saved layout and its access grants.
export function createPrivateBriefMorningStore({transaction, readState, clock = Date.now}) {
 return {
  run(ownerId) {
   return runPrivateBriefSchedule({ownerId, clock, withOwnerTransaction: (owner, work) =>
    transaction(async query => {
     await query('select pg_advisory_xact_lock(hashtextextended($1::text, 17))', [owner]);
     let state;
     return work({
      async readCurrentEligibility() {
       state = await readState(query, owner, {lock:true});
       return state?.revision ? state : null;
      },
      async isComplete(day) {
       const {rows} = await query('select 1 from cc_private.brief_morning where owner_id = $1 and brief_day = $2', [owner, day]);
       return rows.length > 0;
      },
      async generateAndComplete(day) {
       const generatedAt = clock();
       await query(`insert into cc_private.brief_morning (owner_id, brief_day, generated_at, source_revision, counts)
        values ($1,$2,$3,$4,$5::text::jsonb) on conflict (owner_id) do update set
        brief_day=excluded.brief_day, generated_at=excluded.generated_at,
        source_revision=excluded.source_revision, counts=excluded.counts
        where cc_private.brief_morning.brief_day < excluded.brief_day`,
       [owner, day, new Date(generatedAt).toISOString(), state.revision, JSON.stringify(safeCounts(await state.generateCounts(day)))]);
      },
     });
    }),
   });
  },
  read(ownerId) {
   return transaction(async query => {
    const state = await readState(query, ownerId, {lock:true});
    if (state?.allowed !== true || !state.revision) return null;
    const day = duePrivateBriefSchedule(state.savedLayout, clock());
    if (!day) return null;
    const {rows} = await query(`select generated_at as "generatedAt", counts
     from cc_private.brief_morning where owner_id=$1 and brief_day=$2 and source_revision=$3`,
    [ownerId, day, state.revision]);
    if (!rows.length) return null;
    const generatedAt = new Date(rows[0].generatedAt).toISOString();
    if (Date.parse(generatedAt) > clock() || duePrivateBriefSchedule(state.savedLayout, Date.parse(generatedAt)) !== day) return null;
    return {generatedAt, counts:safeCounts(rows[0].counts)};
   });
  },
 };
}
