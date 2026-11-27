import {randomUUID} from 'node:crypto';

const reviewLifetime = 5 * 60_000;
const reauthenticationLifetime = 60_000;

// The trusted adapter supplies authenticated identities and reauthentication.
// Its erase operation must compare the reviewed digest and dependencies under lock.
export function createPrivateNoteErasureReview({inventory, reauthenticate, erase, now = Date.now}) {
  const reviews = new Map();

  function clear(sessionId) {
    clearTimeout(reviews.get(sessionId)?.timer);
    reviews.delete(sessionId);
  }

  async function prepare({ownerId, sessionId}, recordId) {
    if (!ownerId || !sessionId || !recordId) return null;
    const offer = {ownerId, sessionId, recordId, id: randomUUID(), expiresAt: now() + reviewLifetime};
    clear(sessionId);
    reviews.set(sessionId, offer);
    offer.timer = setTimeout(() => clear(sessionId), reviewLifetime);
    offer.timer.unref?.();
    try {
      const state = await inventory(ownerId, recordId);
      if (reviews.get(sessionId) !== offer || offer.expiresAt <= now() ||
          !state || state.blocked_by_references ||
          !['recently-deleted', 'history-only'].includes(state.source_state) ||
          !Number.isSafeInteger(state.retained_versions) || state.retained_versions < 0 ||
          !/^[0-9a-f]{64}$/.test(state.revision_digest ?? '')) return null;
      offer.expected = {
        sourceState: state.source_state,
        retainedVersions: state.retained_versions,
        revisionDigest: state.revision_digest,
      };
      return {reviewId: offer.id, expiresAt: offer.expiresAt,
        sourceState: offer.expected.sourceState, retainedVersions: offer.expected.retainedVersions};
    } finally {
      if (!offer.expected && reviews.get(sessionId) === offer) clear(sessionId);
    }
  }

  async function approve({ownerId, sessionId}, {reviewId, confirmed, proof}) {
    const offer = reviews.get(sessionId);
    if (confirmed !== true || !offer?.expected || offer.claimed ||
        offer.id !== reviewId || offer.ownerId !== ownerId || offer.expiresAt <= now()) return false;
    offer.claimed = true;
    try {
      const binding = Object.freeze({ownerId, sessionId, reviewId, action:'private_note_erasure'});
      const startedAt = now();
      const verified = await reauthenticate(binding, proof);
      const time = now();
      if (!verified || Object.keys(binding).some(key => verified[key] !== binding[key]) ||
          !['passkey', 'authenticator'].includes(verified.method) ||
          !Number.isSafeInteger(verified.verifiedAt) || verified.verifiedAt < startedAt ||
          verified.verifiedAt > time || !Number.isSafeInteger(verified.expiresAt) ||
          verified.expiresAt <= time || verified.expiresAt > verified.verifiedAt + reauthenticationLifetime ||
          reviews.get(sessionId) !== offer || offer.expiresAt <= time) return false;
      return await erase({ownerId, sessionId, recordId: offer.recordId, ...offer.expected}, verified) === true;
    } finally {
      if (reviews.get(sessionId) === offer) clear(sessionId);
    }
  }

  return {prepare, approve, clear};
}
