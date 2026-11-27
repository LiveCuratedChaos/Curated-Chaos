// Runs only on a temporary local PostgreSQL cluster with fictional records.
import {fixture,owner} from '../tests/fixtures/common-task-memberships.mjs';
import assert from 'node:assert/strict';
import {execFile, spawn} from 'node:child_process';
import {mkdtemp, readFile, readdir, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {promisify} from 'node:util';
import {setTimeout as delay} from 'node:timers/promises';

const exec = promisify(execFile);
const binaries = process.env.CC_R14_PG_BIN;
const binary = name => binaries ? join(binaries, name) : name;
for (const name of ['initdb', 'pg_ctl', 'psql']) await exec(binary(name), ['--version']);

const scratch = await mkdtemp(join(tmpdir(), 'ccpg-'));
const data = join(scratch, 'data');
const args = ['-XqAt', '-v', 'ON_ERROR_STOP=1', '-v', 'VERBOSITY=verbose', '-h', scratch, '-p', '5432', '-U', 'r14_test', '-d', 'postgres'];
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
  await exec(binary('initdb'), ['-D', data, '-U', 'r14_test', '-A', 'trust', '--no-locale', '--encoding=UTF8']);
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
  for (const file of ['private_school_records','private_school_academic_recovery',
    'private_school_records_ready','private_school_academic_recovery_ready',
    'private_common_task_memberships_forward']) {
    await queryFile(new URL(file+'.sql', drafts));
  }

  const session='11111111-1111-4111-8111-111111111111';
  const quote=value=>"'"+String(value).replaceAll("'","''")+"'";
  const claims=quote(JSON.stringify({sub:owner,session_id:session}));
  const signedIn=`set role authenticated; set request.jwt.claims=${claims};`;
  await sql(`insert into auth.users values ('${owner}');
    insert into auth.sessions values ('${session}','${owner}');`);
  const f=fixture();
  for(const record of [f.degree,f.course,f.project]){
    const columns=['id','owner_id','visibility','section','item_type','origin','payload','version','created_at','updated_at'];
    const values=columns.map(key=>quote(key==='payload'?JSON.stringify(record[key]):record[key]));
    await sql(`insert into public.cc_records(${columns.join(',')}) values(${values.join(',')});`);
  }
  const rpc=`select public.cc_set_common_task_link(${quote(JSON.stringify(f.taskReference))}::jsonb,1,
    ${quote(JSON.stringify(f.projectReference))}::jsonb,1,0,true);`;
  const current=()=>sql(`select jsonb_agg(to_jsonb(r) order by id) from public.cc_records r;`);
  const baseline=await current();
  const contend=()=>assert.rejects(sql(`${signedIn} set lock_timeout='350ms'; set statement_timeout='5s'; ${rpc}`),/55P03/);

  await withPendingWrite(signedIn+rpc,contend,'rollback');
  assert.equal(await current(),baseline);
  await withPendingWrite(signedIn+rpc,contend);
  const committed=await current();
  await assert.rejects(sql(signedIn+rpc),/changed|stale/i);
  assert.equal(await current(),committed);
  const rows=JSON.parse(committed);
  assert.equal(rows.filter(row=>row.item_type==='common_task_link').length,1);
  for(const original of [f.course,f.project]){
    const saved=rows.find(row=>row.id===original.id);
    assert.equal(saved.version,original.version+(original.id===f.course.id?1:0));
    assert.deepEqual(saved.payload,original.payload);
  }
  console.log('R14 canonical membership installation, two-connection contention, rollback, retry, and stale refusal passed.');
} finally {
  if (started) await exec(binary('pg_ctl'), ['-D', data, '-m', 'immediate', '-w', 'stop']);
  await rm(scratch, {recursive:true,force:true});
}
