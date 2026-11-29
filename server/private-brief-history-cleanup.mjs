// Entry point for a trusted job with an explicitly selected profile.
export async function runPrivateBriefHistoryCleanup({store, ownerId, asOf}) {
 if (typeof ownerId !== 'string' || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(ownerId) ||
     !Number.isSafeInteger(asOf)) throw new TypeError('An owner and a fixed cleanup timestamp are required.');
 return {deletedCount:await store.cleanupExpired(ownerId, asOf)};
}

const dayMs = 24 * 60 * 60 * 1000;

// Register from the trusted worker process for a configured owner.
export function startDailyPrivateBriefHistoryCleanup({store, ownerId, onError}) {
 if (typeof onError !== 'function') throw new TypeError('A cleanup error handler is required.');
 let pending;
 const timer = setInterval(() => {
  if (pending) return;
  pending = runPrivateBriefHistoryCleanup({store, ownerId, asOf:Date.now()})
   .catch(onError)
   .finally(() => {pending = undefined;});
 }, dayMs);
 return async function stop() {
  clearInterval(timer);
  await pending;
 };
}
