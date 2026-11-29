import {BRIEF_MORNING_STAGING_PROJECT} from './private-brief-morning-staging.mjs';

export function createPrivateBriefMorningStagingReader({project, fetcher = fetch}) {
 if (project !== BRIEF_MORNING_STAGING_PROJECT) {
  throw new TypeError('Morning Brief reader requires the approved isolated project.');
 }
 const url = 'https://' + project + '.supabase.co/functions/v1/r17-morning-brief';
 return {project, async read(_ownerId, accessToken) {
  if (typeof accessToken !== 'string' || !accessToken) return null;
  const response = await fetcher(url, {
   headers:{Authorization:'Bearer ' + accessToken},
   cache:'no-store', redirect:'error', signal:AbortSignal.timeout(5000),
  });
  if (!response.ok) return null;
  const {summary} = await response.json();
  return summary ?? null;
 }};
}
