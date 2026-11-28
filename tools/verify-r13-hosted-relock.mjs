import {readFile} from 'node:fs/promises';
import {request} from 'node:https';
import assert from 'node:assert/strict';

const title = 'R12 fictional drift becb8fdf-2ffb-46ee-8b20-265dedf2ecb8';
const origin = 'https://localhost:5343';
const ca = await readFile(new URL('../../r12-hosted-resume/tls/localhost.crt', import.meta.url));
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
  const password = process.env.CC_R13_TEST_PASSWORD;
  const code = process.env.CC_R13_TEST_CODE;
  delete process.env.CC_R13_TEST_PASSWORD;
  delete process.env.CC_R13_TEST_CODE;
  if (!password || !/^\d{6}$/.test(code ?? '')) throw Error('Enter the disposable password and a fresh six-digit code.');
  await call('status');
  const login = await call('login', {email: 'r12-note-erasure@example.com', password});
  assert.equal(login.status, 200, 'Disposable sign-in failed.');
  try {
    assert.equal(login.data.user?.id, '9fa8bf0a-a077-4cc4-89cc-5831f37584e4', 'Unexpected account.');
    const unlock = await call('search/scoped-unlock', {section: 'Personal Life', code});
    assert.equal(unlock.status, 200, 'Personal Life unlock failed.');
    assert.equal(unlock.data.unlocked, true);
    const search = () => call('search/scoped', {householdId: null, query: title});
    const before = await search();
    assert.equal(before.status, 200);
    const matches = before.data.results?.filter(row => row.type === 'note' && row.title === title);
    assert.equal(matches?.length, 1, 'The fictional note was not uniquely available.');
    const open = () => call('search/scoped-open', {token: matches[0].token});
    const opened = await open();
    assert.equal(opened.status, 200);
    assert.ok(opened.data.source?.title === title && opened.data.source?.detailText?.length > 0,
      'The original note text was unavailable.');
    const lock = await call('search/scoped-lock', {});
    assert.equal(lock.status, 200);
    assert.equal(lock.data.locked, true);
    const denied = await open();
    assert.equal(denied.status, 409, 'The server must refuse the selection after relock.');
    assert.equal(Object.hasOwn(denied.data, 'source'), false);
    const after = await search();
    assert.equal(after.status, 200);
    assert.equal(after.data.results?.length, 0);
    console.log('R13 hosted verification passed. Original open HTTP 200, relock HTTP 200, earlier selection HTTP 409, fresh search 0 results.');
  } finally {
    await call('logout', {}).catch(() => {});
  }
}

verify().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
