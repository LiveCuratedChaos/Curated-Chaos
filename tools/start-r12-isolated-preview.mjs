import {execFile} from 'node:child_process';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:https';
import {fileURLToPath} from 'node:url';
import {configureIsolatedNoteErasureCandidate} from './isolated-note-erasure-config.mjs';

const r13 = process.argv.length===3 && process.argv[2]==='--r13-scoped-search';
const origin = r13 ? (process.env.CC_CANDIDATE_ORIGIN ?? 'https://localhost:5343') : 'https://localhost:5342';
const port = r13 ? 5343 : 5342;
const root = fileURLToPath(new URL('../', import.meta.url));
const env = process.env;
const projectRef = r13 ? env.CC_APPROVED_CANDIDATE_PROJECT_REF : 'raiuyopzigtkorijzdrz';
const postgres = env.CC_CANDIDATE_PSQL ?? '/Applications/Postgres.app/Contents/Versions/19/bin/psql';

async function run() {
  if(process.argv.length!==2&&!r13)throw Error('Unsupported preview arguments.');
  if(r13&&!origin)throw Error('Set the isolated R13 HTTPS origin.');
  if (!/^[a-z0-9]{10,32}$/.test(projectRef??'') || env.CC_CANDIDATE_PROJECT_REF !== projectRef || !env.CC_CANDIDATE_DB_PASSWORD) {
    throw new Error('Set the approved isolated project and its database password.');
  }
  const connection = {
    PGHOST: `db.${projectRef}.supabase.co`,
    PGPORT: '5432',
    PGDATABASE: 'postgres',
    PGUSER: 'postgres',
    PGSSLMODE: 'verify-full',
    PGSSLROOTCERT: env.CC_CANDIDATE_DB_CA ?? 'system',
    PGPASSWORD: env.CC_CANDIDATE_DB_PASSWORD,
    PGCONNECT_TIMEOUT: '8',
  };
  const database = {
    projectRef,
    async query(sql, args = []) {
      const bound = sql.replace(/\$(\d+)/g, (_, index) => `:'arg${index}'`);
      const variables = args.flatMap((value, index) => ['-v', `arg${index + 1}=${value}`]);
      const input = `select coalesce(json_agg(rows), '[]'::json) from (${bound}) rows;\n`;
      const output = await new Promise((resolve, reject) => {
        const child = execFile(postgres, ['-XqAt', '-v', 'ON_ERROR_STOP=1', ...variables], {
          env: connection,
          timeout: 15000,
        }, (error, stdout) => {
          if (error) reject(new Error('Isolated PostgreSQL query failed. Check direct access, TLS, credentials and the installed migration.'));
          else resolve(stdout);
        });
        child.stdin.on('error', () => {});
        child.stdin.end(input);
      });
      return {rows: JSON.parse(output)};
    },
  };
  const preview = configureIsolatedNoteErasureCandidate({
    ...env, CC_APPROVED_CANDIDATE_PROJECT_REF: projectRef, CC_CANDIDATE_ORIGIN: origin,
  }, {root, database, allowR12Loopback: !r13, allowR13Loopback: r13&&origin==='https://localhost:5343', allowScopedSearch: r13});
  const {rows: [ready]} = await database.query(
    `select exists (
      select 1 from auth.users u join auth.mfa_factors f on f.user_id = u.id
      where u.id = $1 and lower(u.email) = lower($2)
      and f.factor_type = 'totp' and f.status = 'verified'
    ) as enrolled`,
    [env.CC_CANDIDATE_TEST_OWNER_ID, env.CC_CANDIDATE_TEST_EMAIL_A],
  );
  if (!ready?.enrolled) throw new Error('The disposable Auth account needs a verified authenticator enrollment.');
  if(r13){
    const {rows:[scoped]}=await database.query(`select
      to_regprocedure('public.cc_search_scoped_titles(uuid,text)') is not null
      and to_regprocedure('public.cc_open_scoped_search_source(uuid,uuid)') is not null
      and to_regprocedure('public.cc_lock_scoped_search()') is not null
      and to_regprocedure('public.cc_unlocked_search_sections()') is not null
      and to_regprocedure('cc_private.grant_scoped_search_unlock(uuid,uuid,text,uuid)') is not null
      and to_regprocedure('cc_private.scoped_search_lock_version(uuid,uuid)') is not null
      and exists (select 1 from pg_catalog.pg_constraint
        where conrelid=to_regclass('cc_private.search_unlocks')
        and pg_get_constraintdef(oid) like '%Documents%') as ready`);
    if(!scoped?.ready)throw Error('The isolated project needs the reviewed R13 scoped-search SQL revision.');
  }
  const [key, cert] = await Promise.all([
    readFile(env.CC_CANDIDATE_TLS_KEY),
    readFile(env.CC_CANDIDATE_TLS_CERT),
  ]);
  const listener = createServer({key, cert}, preview.handle);
  listener.on('error', () => {
    process.stderr.write('Could not bind the isolated HTTPS listener.\n');
    process.exitCode = 1;
  });
  listener.listen(port, '127.0.0.1', () => {
    process.stdout.write(`Isolated ${r13?'R13':'R12'} preview: ${origin}/dev-dashboard.html\n`);
  });
  process.once('SIGINT', () => listener.close(() => void preview.dispose()));
}

run().catch(error => {
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
});
