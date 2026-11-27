const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const batchSize = 50;
const supportedTypes = ['note','event','task','project'];

// Each query must commit independently. A caller may retry from its last
// confirmed cursor because the SQL operation only removes eligible source rows.
export async function runPrivateRecordRetentionPass({query, ownerId, recordType = 'note', afterRecord = null, maxBatches = 4}) {
  if (typeof query !== 'function' || typeof ownerId !== 'string' || !uuid.test(ownerId) || !supportedTypes.includes(recordType) ||
      (afterRecord !== null && (typeof afterRecord !== 'string' || !uuid.test(afterRecord))) ||
      !Number.isInteger(maxBatches) || maxBatches < 1 || maxBatches > 4) {
    throw Error('A bounded private record retention pass is required.');
  }

  let cursor = afterRecord;
  let examined = 0;
  let removed = 0;
  for (let batch = 0; batch < maxBatches; batch++) {
    const result = await query(
      'select * from cc_private.cleanup_expired_private_record_batch($1,$2,$3,$4)',
      [ownerId,batchSize,cursor,recordType],
    );
    const row = result?.rows?.[0];
    if (result?.rows?.length !== 1 || !Number.isInteger(row?.examined) ||
        row.examined < 0 || row.examined > batchSize || !Number.isInteger(row.removed) ||
        row.removed < 0 || row.removed > row.examined ||
        (row.examined === 0 ? row.last_examined !== null : !uuid.test(row.last_examined) ||
          (cursor !== null && row.last_examined <= cursor))) {
      throw Error('Retention outcome could not be verified. Retry from the last confirmed cursor.');
    }
    examined += row.examined;
    removed += row.removed;
    if (row.examined < batchSize) return {examined,removed,nextCursor:null};
    cursor = row.last_examined;
  }
  return {examined,removed,nextCursor:cursor};
}

// Start only from an explicitly configured isolated worker process.
export function startPrivateRecordRetentionWorker({query, ownerId, recordType = 'note', recordTypes = [recordType], intervalMs, onOutcome = () => {}}) {
  if (typeof query !== 'function' || typeof ownerId !== 'string' || !uuid.test(ownerId) || !Array.isArray(recordTypes) ||
      recordTypes.length < 1 || recordTypes.length > supportedTypes.length ||
      new Set(recordTypes).size !== recordTypes.length || recordTypes.some(type=>!supportedTypes.includes(type)) ||
      !Number.isInteger(intervalMs) || intervalMs < 1 || intervalMs > 2_147_483_647 ||
      typeof onOutcome !== 'function') {
    throw Error('A configured private record retention schedule is required.');
  }

  const types = [...recordTypes];
  const cursors = new Map();
  let typeIndex = 0;
  let timer;
  let pending;
  let stopped = false;

  async function run() {
    const type = types[typeIndex];
    typeIndex = (typeIndex + 1) % types.length;
    let outcome;
    try {
      const result = await runPrivateRecordRetentionPass({query,ownerId,recordType:type,afterRecord:cursors.get(type)??null});
      cursors.set(type,result.nextCursor);
      outcome = {ok:true,examined:result.examined,removed:result.removed,more:result.nextCursor!==null};
    } catch {
      outcome = {ok:false};
    }
    try {
      await onOutcome(outcome,type);
    } catch {
      // Reporting errors do not invalidate a confirmed cleanup result.
    }
    if (!stopped) schedule();
  }

  function schedule() {
    timer = setTimeout(() => { pending = run(); }, intervalMs);
    timer.unref?.();
  }

  schedule();
  return async function stop() {
    stopped = true;
    clearTimeout(timer);
    await pending;
  };
}
