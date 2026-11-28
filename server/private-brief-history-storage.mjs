// The query executor belongs to the trusted server. Browser roles cannot
// access this table directly.
export function createPrivateBriefHistoryStore({query}) {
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
    "select owner_id as \"ownerId\", to_char(brief_day, 'YYYY-MM-DD') as day, captured_at as \"capturedAt\", counts from cc_private.brief_snapshots where owner_id = $1 and id = $2",
    [ownerId, snapshotId]
   );
   if (rows.length === 0) return null;
   const [row] = rows;
   return {...row, capturedAt:new Date(row.capturedAt).toISOString()};
  }
 };
}
