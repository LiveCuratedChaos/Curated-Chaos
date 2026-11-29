import {createPrivateBriefMorningJob} from './private-brief-morning-job.mjs';

export const BRIEF_MORNING_STAGING_PROJECT = 'fngauurauwvbawlfzbbe';

export function createPrivateBriefMorningStaging({project, transaction, clock, allowUndated}) {
 if (project !== BRIEF_MORNING_STAGING_PROJECT) {
  throw new TypeError('Morning Brief staging requires the approved isolated project.');
 }
 const job = createPrivateBriefMorningJob({
  transaction, clock, allowUndated,
  async readCurrentAccess(query, ownerId) {
   const {rows} = await query(
    'select allowed, revision::text from cc_private.brief_morning_staging_grants where owner_id=$1 for share',
    [ownerId],
   );
   return rows[0] ?? null;
  },
 });
 return {project, ...job};
}
