import {execFile} from 'node:child_process';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:https';
import {fileURLToPath} from 'node:url';
import {configureIsolatedNoteErasureCandidate} from './isolated-note-erasure-config.mjs';

const projectRef = 'raiuyopzigtkorijzdrz';
const origin = 'https://localhost:5342';
const root = fileURLToPath(new URL('../', import.meta.url));
const env = process.env;
const postgres = env.CC_CANDIDATE_PSQL ?? '/Applications/Postgres.app/Contents/Versions/19/bin/psql';

async function run() {
  if (env.CC_CANDIDATE_PROJECT_REF !== projectRef || !env.CC_CANDIDATE_DB_PASSWORD) {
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
  }, {root, database, allowR12Loopback: true});
  const {rows: [ready]} = await database.query(
    `select exists (
      select 1 from auth.users u join auth.mfa_factors f on f.user_id = u.id
      where u.id = $1 and lower(u.email) = lower($2)
      and f.factor_type = 'totp' and f.status = 'verified'
    ) as enrolled`,
    [env.CC_CANDIDATE_TEST_OWNER_ID, env.CC_CANDIDATE_TEST_EMAIL_A],
  );
  if (!ready?.enrolled) throw new Error('The disposable Auth account needs a verified authenticator enrollment.');
  const [key, cert] = await Promise.all([
    readFile(env.CC_CANDIDATE_TLS_KEY),
    readFile(env.CC_CANDIDATE_TLS_CERT),
  ]);
  const listener = createServer({key, cert}, preview.handle);
  listener.on('error', () => {
    process.stderr.write('Could not bind the isolated HTTPS listener.\n');
    process.exitCode = 1;
  });
  listener.listen(5342, '127.0.0.1', () => {
    process.stdout.write(`Isolated R12 preview: ${origin}/dev-dashboard.html\n`);
  });
  process.once('SIGINT', () => listener.close(() => void preview.dispose()));
}

run().catch(error => {
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
});
