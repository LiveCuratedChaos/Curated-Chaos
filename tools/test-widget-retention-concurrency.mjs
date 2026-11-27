// Standalone PostgreSQL only. Starts a new temporary cluster with fictional data.
import assert from 'node:assert/strict';
import {execFile, spawn} from 'node:child_process';
import {mkdtemp, readFile, readdir, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {promisify} from 'node:util';
import {setTimeout as delay} from 'node:timers/promises';

const exec = promisify(execFile);
const binaries = process.env.CC_RETENTION_PG_BIN;
const binary = name => binaries ? join(binaries, name) : name;
for (const name of ['initdb', 'pg_ctl', 'psql']) await exec(binary(name), ['--version']);

const scratch = await mkdtemp(join(tmpdir(), 'ccpg-'));
const data = join(scratch, 'data');
const args = ['-XqAt', '-v', 'ON_ERROR_STOP=1', '-v', 'VERBOSITY=verbose', '-h', scratch, '-p', '5432', '-U', 'retention_test', '-d', 'postgres'];
const sql = async statement => (await exec(binary('psql'), [...args, '-c', statement], {timeout: 15000})).stdout.trim();
const owner = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const record = 'bbbbbbbb-bbbb-4bbb-8bbb-000000000001';
const alias = 'cccccccc-cccc-4ccc-8ccc-000000000001';
const removed = '2000-01-01T00:00:00.000123Z';
const cleanup = `select cc_private.cleanup_expired_private_record('${owner}','${record}',1,'${removed}','note');`;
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

async function withPendingWrite(statement,compete){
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
    writer.stdin.end('commit;\n');
    assert.equal(await writerExit,0);
  } finally {
    if(writer.exitCode===null)writer.kill();
    await writerExit.catch(()=>{});
  }
}

let started = false;
try {
  await exec(binary('initdb'), ['-D', data, '-U', 'retention_test', '-A', 'trust', '--no-locale']);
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
  for (const file of ['private_record_restore_window.sql','private_record_versions.sql',
    'private_widget_source_associations.sql','private_record_retention_cleanup.sql']) {
    await queryFile(new URL('../supabase/drafts/' + file, import.meta.url));
  }
  await sql(`insert into auth.users values ('${owner}');
    insert into public.cc_records(id,owner_id,visibility,section,item_type,origin,payload,deleted_at)
    values ('${record}','${owner}','private','Personal Life','note','PRIVATE_COOKIE_NOTE_CREATE',
      '{"fictional":true,"title":"Fictional widget note"}','${removed}');`);
  await withPendingWrite(`insert into cc_private.widget_source_associations(owner_id,association_id,record_id,item_type)
    values ('${owner}','${alias}','${record}','note')`, async () => {
    await assert.rejects(sql(cleanup),error=>/55P03.*widget_source_associations/.test(error.stderr));
    assert.equal(await sql(`select count(*) from public.cc_records where id='${record}'`),'1');
  });
  assert.equal(await sql(cleanup),'f');
  assert.equal(await sql(`select count(*) from cc_private.widget_source_associations where association_id='${alias}'`),'1');
  await sql(`delete from cc_private.widget_source_associations where association_id='${alias}'`);
  assert.equal(await sql(cleanup),'t');
  assert.equal(await sql(cleanup),'f');
  assert.equal(await sql(`select count(*) from cc_private.record_versions where record_id='${record}' and operation='DELETE'`),'1');
  const project = 'bbbbbbbb-bbbb-4bbb-8bbb-000000000002';
  const document = 'cccccccc-cccc-4ccc-8ccc-000000000002';
  const contentKey = 'a'.repeat(64);
  const cleanupProject = version => `select cc_private.cleanup_expired_private_record(
    '${owner}','${project}',${version},'${removed}','project');`;
  await sql(`insert into public.cc_private_documents(owner_id,id,content_key,metadata,file_envelope)
    values ('${owner}','${document}','${contentKey}','fictional metadata','fictional original');
    insert into public.cc_records(id,owner_id,section,item_type,origin,payload,deleted_at)
    values ('${project}','${owner}','Work','project','PRIVATE_COOKIE_PROJECT',
      '{"fictional":true,"schemaVersion":1,"title":"Fictional Work project"}','${removed}');`);
  await withPendingWrite(`update public.cc_records
    set payload=jsonb_set(payload,'{workOriginal}',jsonb_build_object('documentId','${document}','contentKey','${contentKey}'))
    where id='${project}'`, async () => {
    await assert.rejects(sql(cleanupProject(1)),error=>/55P03.*cc_records/.test(error.stderr));
  });
  assert.equal(await sql(cleanupProject(1)),'f');
  assert.equal(await sql(cleanupProject(2)),'f');
  await sql(`update public.cc_records set payload=payload-'workOriginal' where id='${project}'`);
  assert.equal(await sql(cleanupProject(3)),'t');
  assert.equal(await sql(cleanupProject(3)),'f');
  assert.equal(await sql(`select count(*) from cc_private.record_versions where record_id='${project}' and operation='DELETE'`),'1');
  assert.equal(await sql(`select file_envelope from public.cc_private_documents where owner_id='${owner}' and id='${document}'`),'fictional original');
  console.log('Work attachment retention concurrency, unlink and retry passed.');
  console.log('Widget retention concurrency, unlink and retry passed.');
} finally {
  if (started) await exec(binary('pg_ctl'), ['-D', data, '-m', 'immediate', '-w', 'stop']);
  await rm(scratch, {recursive: true, force: true});
}
