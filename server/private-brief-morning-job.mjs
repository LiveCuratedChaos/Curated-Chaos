import {createPrivateBriefMorningHost} from './private-brief-morning-host.mjs';

const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

// Register this callback in the trusted job host. Selecting a profile for
// execution grants no access. The host rechecks the grant in its transaction.
export function createPrivateBriefMorningJob(options) {
 const host = createPrivateBriefMorningHost(options);
 return {
  run(ownerId) {
   if (typeof ownerId !== 'string' || !uuid.test(ownerId)) {
    throw new TypeError('An explicitly selected profile is required.');
   }
   return host.run(ownerId);
  },
  read: host.read,
 };
}
