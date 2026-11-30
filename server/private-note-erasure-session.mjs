import {createHash} from 'node:crypto';
import {createPrivateNoteErasureReview} from './private-note-erasure-review.mjs';

const sessionHash = id => createHash('sha256').update(id).digest('hex');
const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

// Called only with tokens verified by the durable session manager.
export function verifiedProviderSession(accessToken, ownerId) {
  try {
    const claims = JSON.parse(Buffer.from(accessToken.split('.')[1], 'base64url').toString());
    return claims.sub === ownerId && uuid.test(claims.session_id) ? claims.session_id : null;
  } catch {
    return null;
  }
}

// Composes the existing durable R02 session manager and authenticator verifier.
// The erase adapter receives the provider session ID for its locked SQL check.
export function createPrivateNoteErasureSession({sessions, verifyStepUp, inventory, erase, now = Date.now}) {
  const review = createPrivateNoteErasureReview({
    inventory, now,
    async reauthenticate(binding, assertion) {
      const {ownerId, sessionId, action, reviewId} = binding;
      const intent = Object.freeze({ownerId, sessionHash:sessionHash(sessionId), action, intentId:reviewId});
      return sessions.upgradeWithAccess(sessionId, async actor => {
        if (actor.ownerId !== ownerId) return null;
        const upgraded = await verifyStepUp(assertion,intent,actor.accessToken);
        if (!upgraded?.proof || !upgraded.token ||
            Object.keys(intent).some(key=>upgraded.proof[key] !== intent[key])) return null;
        const providerSessionId = verifiedProviderSession(upgraded.token.accessToken,ownerId);
        if (!providerSessionId || providerSessionId !== verifiedProviderSession(actor.accessToken,ownerId)) return null;
        const {method,verifiedAt,expiresAt} = upgraded.proof;
        return {token:upgraded.token,proof:{...binding,method,verifiedAt,expiresAt,providerSessionId}};
      });
    },
    async erase(request, verified) {
      const {ownerId,sessionId,...selection} = request;
      const allowed = actor => actor.ownerId === ownerId && verified.expiresAt > now() &&
        verifiedProviderSession(actor.accessToken,ownerId) === verified.providerSessionId;
      return sessions.writeWithAccess(sessionId,allowed,actor=>
        allowed(actor) && erase({ownerId,sessionId:verified.providerSessionId,...selection}));
    },
  });
  return {
    prepare(sessionId,recordId) {
      return sessions.readWithAccess(sessionId,({ownerId})=>review.prepare({ownerId,sessionId},recordId));
    },
    async approve(sessionId,approval) {
      const {user} = await sessions.inspect(sessionId,{touch:false});
      return review.approve({ownerId:user?.id,sessionId},approval);
    },
    clear:review.clear,
  };
}
