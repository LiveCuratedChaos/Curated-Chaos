// The query executor belongs to the trusted server. Browser roles cannot
// access this table directly.
export function createPrivateBriefHistoryStore({query, retentionForOwner = () => null, now = Date.now}) {
 async function cutoffFor(ownerId, asOf) {
  const duration = await retentionForOwner(ownerId);
  if (duration === null) return null;
  if (!Number.isSafeInteger(duration) || duration <= 0 || !Number.isSafeInteger(asOf)) {
   throw new TypeError('Expected a positive snapshot retention duration in milliseconds and a valid clock.');
  }
  return new Date(asOf - duration).toISOString();
 }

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
    "select owner_id as \"ownerId\", to_char(brief_day, 'YYYY-MM-DD') as day, captured_at as \"capturedAt\", counts from cc_private.brief_snapshots where owner_id = $1 and id = $2 and (favorited or $3::timestamptz is null or captured_at > $3)",
    [ownerId, snapshotId, await cutoffFor(ownerId, now())]
   );
   if (rows.length === 0) return null;
   const [row] = rows;
   return {...row, capturedAt:new Date(row.capturedAt).toISOString()};
  },
  async setFavorite(ownerId, snapshotId, favorited) {
   if (typeof favorited !== 'boolean') throw new TypeError('Expected a boolean favorite state.');
   const {rows} = await query(
    'update cc_private.brief_snapshots set favorited = $3 where owner_id = $1 and id = $2 and (favorited or $4::timestamptz is null or captured_at > $4) returning id',
    [ownerId, snapshotId, favorited, await cutoffFor(ownerId, now())]
   );
   return rows.length === 1;
  },
  async cleanupExpired(ownerId, asOf = now()) {
   const cutoff = await cutoffFor(ownerId, asOf);
   if (cutoff === null) return 0;
   const {rows} = await query(
    'with deleted as (delete from cc_private.brief_snapshots where owner_id = $1 and not favorited and captured_at <= $2 returning 1) select count(*)::int as total from deleted',
    [ownerId, cutoff]
   );
   return rows[0].total;
  }
 };
}
