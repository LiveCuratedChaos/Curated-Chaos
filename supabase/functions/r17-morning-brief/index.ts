import postgres from 'npm:postgres@3.4.7';
import {timingSafeEqual} from 'node:crypto';
import {
 BRIEF_MORNING_STAGING_PROJECT,
 createPrivateBriefMorningStaging,
} from '../../../server/private-brief-morning-staging.mjs';

const projectUrl = Deno.env.get('SUPABASE_URL');
const databaseUrl = Deno.env.get('SUPABASE_DB_URL');
const jobSecret = Deno.env.get('R17_MORNING_JOB_SECRET');
const expectedHost = BRIEF_MORNING_STAGING_PROJECT + '.supabase.co';
if (!projectUrl || new URL(projectUrl).hostname !== expectedHost || !databaseUrl ||
    !jobSecret || jobSecret.length < 32) {
 throw new Error('R17 requires isolated staging configuration.');
}
const sql = postgres(databaseUrl, {max:1, prepare:false});
const job = createPrivateBriefMorningStaging({
 project:BRIEF_MORNING_STAGING_PROJECT,
 transaction: work => sql.begin(tx => work(async (statement, parameters) => ({
  rows: await tx.unsafe(statement, parameters),
 }))),
});

function authorized(request: Request) {
 const supplied = new TextEncoder().encode(request.headers.get('x-r17-job-secret') ?? '');
 const expected = new TextEncoder().encode(jobSecret);
 return supplied.length === expected.length && timingSafeEqual(supplied, expected);
}

Deno.serve(async request => {
 if (request.method !== 'POST' || !authorized(request)) {
  return Response.json({error:'Not authorized.'}, {status:403});
 }
 try {
  const body = await request.json();
  if (!body || Object.keys(body).length !== 1 || typeof body.ownerId !== 'string') {
   return Response.json({error:'Expected an explicitly selected profile.'}, {status:400});
  }
  return Response.json({result:await job.run(body.ownerId)}, {
   headers:{'Cache-Control':'no-store'},
  });
 } catch {
  return Response.json({error:'Morning job could not be completed.'}, {status:503});
 }
});
