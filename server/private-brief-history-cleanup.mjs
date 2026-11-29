// Entry point for a trusted job with an explicitly selected profile.
export async function runPrivateBriefHistoryCleanup({store, ownerId, asOf}) {
 if (typeof ownerId !== 'string' || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(ownerId) ||
     !Number.isSafeInteger(asOf)) throw new TypeError('An owner and a fixed cleanup timestamp are required.');
 return {deletedCount:await store.cleanupExpired(ownerId, asOf)};
}
