// Runs only on a temporary local PostgreSQL cluster with fictional records.
import {randomUUID} from 'node:crypto';
import assert from 'node:assert/strict';
import {execFile, spawn} from 'node:child_process';
import {mkdtemp, readFile, readdir, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {promisify} from 'node:util';
import {setTimeout as delay} from 'node:timers/promises';

const exec = promisify(execFile);
const binaries = process.env.CC_R15_PG_BIN;
const binary = name => binaries ? join(binaries, name) : name;
for (const name of ['initdb', 'pg_ctl', 'psql']) await exec(binary(name), ['--version']);

const scratch = await mkdtemp(join(tmpdir(), 'ccpg-'));
const data = join(scratch, 'data');
const args = ['-XqAt', '-v', 'ON_ERROR_STOP=1', '-v', 'VERBOSITY=verbose', '-h', scratch, '-p', '5432', '-U', 'r15_test', '-d', 'postgres'];
const sql = async statement => (await exec(binary('psql'), [...args, '-c', statement], {timeout: 15000})).stdout.trim();
const queryFile = async path => {
  const source = await readFile(path, 'utf8');
  await new Promise((resolve, reject) => {
    const child = spawn(binary('psql'), [...args, '-f', '-'], {stdio: ['pipe', 'ignore', 'inherit']});
    child.on('error', reject);
    child.stdin.on('error', reject);
    child.on('exit', code => code === 0 ? resolve() : reject(new Error('Failed to apply ' + path)));
    child.stdin.end(source);
  });
};

async function withPendingWrite(statement,compete,finish='commit'){
  const writer = spawn(binary('psql'), args, {stdio:['pipe','pipe','inherit']});
  const writerExit = new Promise((resolve,reject)=>{
    writer.once('error',reject);
    writer.once('exit',resolve);
  });
  void writerExit.catch(()=>{});
  let output = '';
  writer.stdout.on('data',chunk=>{output+=chunk;});
  try {
    writer.stdin.write(`begin; ${statement}; select 'writer_ready';\n`);
    for(let attempt=0;attempt<100&&!output.includes('writer_ready');attempt++) await delay(30);
    assert.match(output,/writer_ready/);
    await compete();
    writer.stdin.end(finish+';\n');
    assert.equal(await writerExit,0);
  } finally {
    if(writer.exitCode===null)writer.kill();
    await writerExit.catch(()=>{});
  }
}

let started = false;
try {
  await exec(binary('initdb'), ['-D', data, '-U', 'r15_test', '-A', 'trust', '--no-locale', '--encoding=UTF8']);
  await exec(binary('pg_ctl'), ['-D', data, '-l', join(scratch, 'postgres.log'), '-o', `-h '' -k "${scratch}"`, '-w', 'start']);
  started = true;
  await sql(`create role anon; create role authenticated;
    create schema auth; grant usage on schema auth to anon, authenticated;
    create table auth.users(id uuid primary key);
    create table auth.sessions(id uuid primary key, user_id uuid not null references auth.users(id));
    create function auth.jwt() returns jsonb language sql stable as $$select coalesce(nullif(current_setting('request.jwt.claims',true),'')::jsonb,'{}')::jsonb$$;
    create function auth.uid() returns uuid language sql stable as $$select (auth.jwt()->>'sub')::uuid$$;`);
  const migrations = new URL('../supabase/migrations/', import.meta.url);
  for (const file of (await readdir(migrations)).filter(name => /^\d.*\.sql$/.test(name)).sort()) {
    await queryFile(new URL(file, migrations));
  }
  const drafts = new URL('../supabase/drafts/', import.meta.url);
  for (const file of ['private_project_hierarchy', 'private_project_single_master']) {
    await queryFile(new URL(file + '.sql', drafts));
  }

  const [owner, session, masterA, masterB, child] = Array.from({length: 5}, randomUUID);
  await sql(`insert into auth.users values ('${owner}');
    insert into auth.sessions values ('${session}','${owner}');
    insert into public.cc_records(id,owner_id,visibility,section,item_type,origin,payload)
    select id,'${owner}','private','Work','project','PRIVATE_COOKIE_PROJECT',
      jsonb_build_object('fictional',true,'schemaVersion',1,'title','Fictional project','status','Active')
    from unnest(array['${masterA}','${masterB}','${child}']::uuid[]) as fixture(id);`);
  const signedIn = `set role authenticated;
    set request.jwt.claims='${JSON.stringify({sub: owner, session_id: session})}';`;
  const link = (master, childVersion = 1) =>
    `select public.cc_set_project_hierarchy_link('${master}',1,'${child}',${childVersion},0,true);`;
  const current = () => sql('select jsonb_agg(to_jsonb(r) order by id) from public.cc_records r;');
  const baseline = await current();
  const contend = () => assert.rejects(
    sql(signedIn + "set lock_timeout='350ms'; set statement_timeout='5s';" + link(masterB)),
    /55P03/
  );

  await withPendingWrite(signedIn + link(masterA), contend, 'rollback');
  assert.equal(await current(), baseline);
  await withPendingWrite(signedIn + link(masterA), contend);
  const committed = await current();
  const rows = JSON.parse(committed);
  const links = rows.filter(row => row.item_type === 'project_project_link');
  assert.equal(links.length, 1);
  assert.equal(links[0].payload.parentProjectId, masterA);
  assert.equal(links[0].payload.childProjectId, child);
  assert.equal(links[0].deleted_at, null);
  const childVersion = rows.find(row => row.id === child).version;
  await assert.rejects(sql(signedIn + link(masterB)), /changed/i);
  await assert.rejects(sql(signedIn + link(masterB, childVersion)), /only one master/i);
  assert.equal(await current(), committed);
  for (const original of JSON.parse(baseline)) {
    assert.deepEqual(rows.find(row => row.id === original.id).payload, original.payload);
  }
  console.log('R15 two-connection hierarchy contention, rollback, retry, stale refusal and single-master protection passed.');
} finally {
  if (started) await exec(binary('pg_ctl'), ['-D', data, '-m', 'immediate', '-w', 'stop']);
  await rm(scratch, {recursive:true,force:true});
}
