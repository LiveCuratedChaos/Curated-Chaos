// The query executor belongs to the trusted server. Browser roles cannot
// access snapshot or retention settings tables directly.
const snapshotColumns = `s.id as "snapshotId", s.owner_id as "ownerId",
 to_char(s.brief_day, 'YYYY-MM-DD') as day, s.captured_at as "capturedAt", s.counts`;
const elapsedMilliseconds = 'extract(epoch from ($2::timestamptz - s.captured_at)) * 1000';
const retentionDuration = 'case when p.owner_id is null then s.default_retention_ms else p.duration_ms end';
const visible = `(s.favorited or (${retentionDuration}) is null or ${elapsedMilliseconds} < (${retentionDuration}))`;

function normalizeSnapshot(row) {
 return {...row, capturedAt:new Date(row.capturedAt).toISOString()};
}

export function createPrivateBriefHistoryStore({query, now = Date.now}) {
 return {
  async insert(ownerId, {day, capturedAt, counts}) {
   const {rows} = await query(
    'insert into cc_private.brief_snapshots (owner_id, brief_day, captured_at, counts) values ($1, $2, $3, $4) returning id',
    [ownerId, day, capturedAt, JSON.stringify(counts)]
   );
   return rows[0].id;
  },
  async read(ownerId, snapshotId) {
   const {rows} = await query(
    `select ${snapshotColumns}
     from cc_private.brief_snapshots s left join cc_private.brief_snapshot_retention p using (owner_id)
     where s.owner_id = $1 and s.id = $3 and ${visible}`,
    [ownerId, new Date(now()).toISOString(), snapshotId]
   );
   return rows[0] ? normalizeSnapshot(rows[0]) : null;
  },
  async list(ownerId, offset = 0) {
   const {rows} = await query(
    `select ${snapshotColumns}
     from cc_private.brief_snapshots s left join cc_private.brief_snapshot_retention p using (owner_id)
     where s.owner_id = $1 and ${visible}
     order by s.captured_at desc, s.id desc limit 26 offset $3`,
    [ownerId, new Date(now()).toISOString(), offset]
   );
   return rows.map(normalizeSnapshot);
  },
  async setRetention(ownerId, durationMs) {
   if (durationMs !== null && (!Number.isSafeInteger(durationMs) || durationMs <= 0)) {
    throw new TypeError('Expected a positive retention duration in milliseconds or null.');
   }
   await query(
    `insert into cc_private.brief_snapshot_retention (owner_id, duration_ms) values ($1, $2)
     on conflict (owner_id) do update set duration_ms = excluded.duration_ms`,
    [ownerId, durationMs]
   );
  },
  async setFavorite(ownerId, snapshotId, favorited) {
   if (typeof favorited !== 'boolean') throw new TypeError('Expected a boolean favorite state.');
   const {rows} = await query(
    `update cc_private.brief_snapshots s set favorited = $4
     where s.owner_id = $1 and s.id = $3 and (s.favorited or (
      select ${visible} from (select s.owner_id) as owner
      left join cc_private.brief_snapshot_retention p using (owner_id)
     )) returning id`,
    [ownerId, new Date(now()).toISOString(), snapshotId, favorited]
   );
   return rows.length === 1;
  },
  async cleanupExpired(ownerId, asOf = now()) {
   if (!Number.isSafeInteger(asOf) || asOf > now()) throw new TypeError('Invalid cleanup timestamp.');
   const {rows} = await query(
    `with policy as materialized (
      select owner_id, duration_ms from cc_private.brief_snapshot_retention where owner_id = $1 for update
     ), deleted as (
      delete from cc_private.brief_snapshots s
      using (select $1::uuid as owner_id) as owner left join policy p using (owner_id)
      where s.owner_id = owner.owner_id and not s.favorited
       and ${elapsedMilliseconds} >= (${retentionDuration}) returning 1
     ) select count(*)::int as total from deleted`,
    [ownerId, new Date(asOf).toISOString()]
   );
   return rows[0].total;
  }
 };
}
