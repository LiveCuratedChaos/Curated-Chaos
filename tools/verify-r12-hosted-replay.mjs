import {readFile} from 'node:fs/promises';
import {request} from 'node:https';
import {createInterface} from 'node:readline/promises';

const title = 'R12 hosted replay fixture';
const origin = 'https://localhost:5342';
const ca = await readFile(new URL('../../tls/localhost.crt', import.meta.url));
let cookie = '';
let csrf = '';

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

async function verify() {
  if (!process.stdin.isTTY || !process.env.CC_R12_REPLAY_PASSWORD) {
    throw new Error('Run in Terminal with the disposable account password.');
  }
  await call('status');
  const login = await call('login', {email: 'r12-note-erasure@example.com', password: process.env.CC_R12_REPLAY_PASSWORD});
  delete process.env.CC_R12_REPLAY_PASSWORD;
  if (login.status !== 200 || login.data.user?.id !== '9fa8bf0a-a077-4cc4-89cc-5831f37584e4') {
    throw new Error(`Disposable account sign-in could not be confirmed (HTTP ${login.status}).`);
  }
  try {
    const list = await call('records/deleted', {offset: 0});
    const fixtures = list.data.records?.filter(record => record.type === 'note' && record.title === title);
    if (list.status !== 200 || fixtures?.length !== 1) throw new Error('The unique fictional replay fixture is unavailable.');
    const review = await call('notes/erasure-prepare', {selection: fixtures[0].recordToken});
    if (review.status !== 200 || review.data.retainedVersions !== 1 || !review.data.reviewId) {
      throw new Error(`Expected a reviewed fictional note with one saved version (HTTP ${review.status}).`);
    }
    const input = createInterface({input: process.stdin, output: process.stdout});
    let code;
    try {
      const confirmation = await input.question(`Permanently delete "${title}" and its one saved version? Type DELETE: `);
      if (confirmation !== 'DELETE') return;
      code = (await input.question('Enter a fresh authenticator code: ')).trim();
    } finally { input.close(); }
    if (!/^\d{6}$/.test(code)) throw new Error('Expected six digits.');
    const approval = {reviewId: review.data.reviewId, approved: true, code};
    const first = await call('notes/erasure-approve', approval);
    if (first.status !== 200 || first.data.erased !== true) throw new Error(`Deletion failed (HTTP ${first.status}).`);
    const replay = await call('notes/erasure-approve', approval);
    console.log(`Hosted deletion HTTP ${first.status}; identical replay HTTP ${replay.status}.`);
    if (replay.status !== 409) throw new Error('Expected HTTP 409 for the consumed approval.');
  } finally { await call('logout', {}).catch(() => {}); }
}

verify().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
