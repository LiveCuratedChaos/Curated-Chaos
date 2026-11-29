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

async function readSignedIn(request: Request) {
 const authorization = request.headers.get('authorization');
 const key = Deno.env.get('SUPABASE_ANON_KEY');
 if (!authorization?.startsWith('Bearer ') || !key) {
  return Response.json({error:'Sign in to read the morning Brief.'}, {status:401});
 }
 const headers = {authorization, apikey:key};
 try {
  const userReply = await fetch(projectUrl + '/auth/v1/user', {headers});
  if (!userReply.ok) return Response.json({error:'Sign in to read the morning Brief.'}, {status:401});
  const user = await userReply.json();
  if (typeof user.id !== 'string') throw new Error();
  const session = await fetch(projectUrl + '/rest/v1/rpc/cc_development_session_active', {
   method:'POST', headers:{...headers, 'Content-Type':'application/json'}, body:'{}',
  });
  if (!session.ok || await session.json() !== true) {
   return Response.json({error:'Sign in to read the morning Brief.'}, {status:401});
  }
  return Response.json({summary:await job.read(user.id)}, {headers:{'Cache-Control':'no-store'}});
 } catch {
  return Response.json({error:'Morning Brief could not be verified.'}, {status:503});
 }
}

Deno.serve(async request => {
 if (request.method === 'GET') return readSignedIn(request);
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
