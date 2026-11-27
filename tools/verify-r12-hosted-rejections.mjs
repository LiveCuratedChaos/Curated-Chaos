import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {randomUUID} from 'node:crypto';
import {createInterface} from 'node:readline/promises';
import {readFile} from 'node:fs/promises';
import {request} from 'node:https';
import {setTimeout as delay} from 'node:timers/promises';

const owner = '9fa8bf0a-a077-4cc4-89cc-5831f37584e4';
const fixture = '66666666-6666-4666-8666-666666666666';
const origin = 'https://localhost:5342';
const ca = await readFile(new URL('../../r12-hosted-resume/tls/localhost.crt', import.meta.url));
const dbPassword = process.env.CC_R12_DB_PASSWORD;
const accountPassword = process.env.CC_R12_ACCOUNT_PASSWORD;
if (!dbPassword || !accountPassword) throw Error('Both isolated test passwords are required.');
delete process.env.CC_R12_DB_PASSWORD;
delete process.env.CC_R12_ACCOUNT_PASSWORD;

function session(cookie = "", csrf = "") {
  async function call(path, values) {
    const body = values === undefined ? undefined : JSON.stringify(values);
    const result = await new Promise((resolve, reject) => {
      const req = request(origin + '/auth/workspace/' + path, {
        ca,
        method: body === undefined ? 'GET' : 'POST',
        headers: {'X-CC-Request': 'workspace-session', ...(cookie ? {Cookie: cookie} : {}),
          ...(body === undefined ? {} : {Origin: origin, 'X-CC-CSRF': csrf,
            'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body)})},
      }, async res => {
        try {
          let raw = '';
          for await (const chunk of res) raw += chunk;
          if (res.headers['set-cookie']?.[0]) cookie = res.headers['set-cookie'][0].split(';')[0];
          resolve({status: res.statusCode, data: JSON.parse(raw)});
        } catch (error) { reject(error); }
      });
      req.on('error', reject);
      req.setTimeout(15000, () => req.destroy(new Error('Preview request timed out.')));
      req.end(body);
    });
    if (typeof result.data.csrf === 'string') csrf = result.data.csrf;
    return result;
  }
  call.copy = () => session(cookie, csrf);
  return call;
}

function snapshot(id=fixture,title="R12 fictional note",requireRemoved=true) {
  const sql = `select json_build_object('source',(select md5(to_jsonb(r)::text)
  from public.cc_records r where owner_id='${owner}' and id='${id}'
    and (${requireRemoved?'deleted_at is not null':'true'}) and payload->>'fictional'='true' and payload->>'title'='${title}'),
  'history',(select md5(jsonb_agg(to_jsonb(v) order by id)::text)
    from cc_private.record_versions v where owner_id='${owner}' and record_id='${id}'),
  'versions',(select count(*) from cc_private.record_versions
    where owner_id='${owner}' and record_id='${id}'));`;
  return JSON.parse(database(sql));
}

function database(sql) {
  try {
    return execFileSync('/Applications/Postgres.app/Contents/Versions/19/bin/psql',
      ['-XqAtw','-v','ON_ERROR_STOP=1','-c',sql],{
        encoding:'utf8',timeout:12000,stdio:['ignore','pipe','pipe'],env:{
          PGHOST:'db.raiuyopzigtkorijzdrz.supabase.co',PGUSER:'postgres',PGDATABASE:'postgres',
          PGSSLMODE:'verify-full',PGSSLROOTCERT:'/Users/sam/Downloads/prod-ca-2021 (3).crt',
          PGCONNECT_TIMEOUT:'8',PGPASSWORD:dbPassword,
        },
      }).trim();
  } catch (error) {
    const details = String(error.stderr ?? '');
    const reason = [
      [/password authentication failed/i, 'database password rejected'],
      [/certificate|SSL error/i, 'TLS certificate verification failed'],
      [/could not translate host name/i, 'database hostname could not be resolved'],
      [/timeout|network is unreachable|connection refused/i, 'database connection unavailable'],
      [/permission denied/i, 'database role lacks access'],
    ].find(([pattern]) => pattern.test(details))?.[1]
      ?? (error.code === 'ENOENT' ? 'Postgres.app psql was not found'
        : error.code === 'ETIMEDOUT' ? 'database connection or query timed out'
        : 'query failed or returned an unexpected result');
    throw Error(`Isolated database operation failed: ${reason}.`);
  }
}

async function login(call) {
  assert.equal((await call('status')).status,200);
  const result = await call('login',{email:'r12-note-erasure@example.com',password:accountPassword});
  if(result.status!==200||result.data.user?.id!==owner) throw Error('Disposable sign-in failed.');
}

async function prepare(call,title="R12 fictional note",versions=1) {
  const list = await call('records/deleted',{offset:0});
  assert.equal(list.status,200);
  const matches = list.data.records.filter(item=>item.type==='note'&&item.title===title);
  assert.equal(matches.length,1);
  const review = await call('notes/erasure-prepare',{selection:matches[0].recordToken});
  assert.equal(review.status,200);
  assert.equal(review.data.retainedVersions,versions);
  return review.data;
}

async function reject(label,call,approval,expected=[409]) {
  const before = snapshot();
  assert.deepEqual(before,baseline);
  const response = await call('notes/erasure-approve',approval);
  const preserved = JSON.stringify(snapshot())===JSON.stringify(before);
  console.log(JSON.stringify({case:label,http:response.status,preserved}));
  assert.equal(preserved,true);
  assert.ok(expected.includes(response.status), `Unexpected HTTP ${response.status} for ${label}.`);
}

const baseline = snapshot();
assert.deepEqual(baseline,{
  source:'88a0661fbefc6e774c70f70a43d3af00',
  history:'be1632db43da239bb8a0a9417264d6c9',
  versions:1,
});
async function followUp() {
  const call=session();
  try {
    await login(call);
    const {reviewId}=await prepare(call);
    const revoked=call.copy();
    const logout=await call('logout',{});
    assert.equal(logout.status,200);
    assert.equal(logout.data.remoteRevoked,true);
    await reject('revoked-session',revoked,{reviewId,approved:true,code:'000000'},[401,403]);
    const code=process.env.CC_R12_WRONG_CODE;
    delete process.env.CC_R12_WRONG_CODE;
    if(!/^\d{6}$/.test(code??''))throw Error('Supply a deliberately incorrect six-digit code for the disposable account.');
    await login(call);
    const fresh=await prepare(call);
    await reject('incorrect-code-fresh-review',call,{reviewId:fresh.reviewId,approved:true,code});
  } finally {
    await call('logout',{}).catch(()=>{});
  }
}

async function driftChecks() {
  assert.ok(process.stdin.isTTY,'Use Mac Terminal for authenticator prompts.');
  const prompt=createInterface({input:process.stdin,output:process.stdout});
  try {
    for(const change of ['source-restored','history-advanced']) {
      const call=session();
      try {
        await login(call);
        const id=randomUUID();
        const title='R12 fictional drift '+id;
        const scope=`id='${id}' and owner_id='${owner}' and payload->>'fictional'='true' and payload->>'title'='${title}'`;
        database(`begin; insert into public.cc_records(id,owner_id,visibility,section,item_type,origin,payload)
          values('${id}','${owner}','private','Personal Life','note','PRIVATE_COOKIE_NOTE_CREATE',
            jsonb_build_object('fictional',true,'title','${title}','body','Fictional original'));
          update public.cc_records set deleted_at=clock_timestamp() where ${scope}; commit;`);
        const reviewed=snapshot(id,title);
        assert.ok(reviewed.source && reviewed.history && reviewed.versions>=1);
        const {reviewId}=await prepare(call,title,reviewed.versions);
        database(`begin; update public.cc_records set deleted_at=null where ${scope};
          ${change==='history-advanced'?`
          update public.cc_records set payload=jsonb_set(payload,'{body}',to_jsonb('Fictional revised body'::text)) where ${scope};
          update public.cc_records set deleted_at=clock_timestamp() where ${scope};`:''}
          commit;`);
        const before=snapshot(id,title,change==='history-advanced');
        assert.ok(before.source && before.history && before.source!==reviewed.source);
        if(change==='history-advanced') assert.ok(before.versions>reviewed.versions);
        const upgraded=()=>database(`select count(*) from auth.sessions where user_id='${owner}' and aal='aal2';`);
        const previous=Number(upgraded());
        const code=(await prompt.question(`Enter a fresh authenticator code for ${change} (fictional fixture only): `)).trim();
        assert.match(code,/^\d{6}$/);
        const response=await call('notes/erasure-approve',{reviewId,approved:true,code});
        const preserved=JSON.stringify(snapshot(id,title,change==='history-advanced'))===JSON.stringify(before);
        const stepUpObserved=Number(upgraded())>previous;
        console.log(JSON.stringify({case:change,http:response.status,preserved,stepUpObserved,fixture:id}));
        assert.equal(preserved,true);
        assert.equal(response.status,409);
        assert.equal(stepUpObserved,true,'Authenticator upgrade was not observed; the refusal is inconclusive.');
      } finally {
        await call('logout',{}).catch(()=>{});
      }
    }
  } finally {
    prompt.close();
  }
}

if(process.argv.includes('--drift')) {
  await driftChecks();
} else if(process.argv.includes('--follow-up')) {
  await followUp();
} else {
const primary=session(), separate=session();
try {
  await login(primary);
  const {reviewId}=await prepare(primary);
  await reject('missing-code',primary,{reviewId,approved:true});
  await reject('blank-code',primary,{reviewId,approved:true,code:''});
  // A well-formed synthetic code exercises stale review routing without using a live code.
  // A 409 in these cases documents request refusal; local tests identify the guard.
  const oldApproval={reviewId,approved:true,code:'000000'};
  await login(separate);
  await reject('separate-session',separate,oldApproval);
  assert.equal((await primary('logout',{})).status,200);
  await login(primary);
  await reject('changed-session',primary,oldApproval);
  const expired=await prepare(primary);
  const remaining=expired.expiresAt-Date.now();
  assert.ok(remaining>0&&remaining<=300000);
  console.log('Waiting for the hosted review to expire. This can take five minutes.');
  await delay(remaining+1000);
  await reject('expired-review',primary,{...oldApproval,reviewId:expired.reviewId});
} finally {
  await Promise.allSettled([primary('logout',{}),separate('logout',{})]);
}
}
