import {createInterface} from 'node:readline/promises';

const origin = 'https://raiuyopzigtkorijzdrz.supabase.co/auth/v1';
const apiKey = process.env.CC_CANDIDATE_PUBLISHABLE_KEY;
const password = process.env.CC_R12_ENROLL_PASSWORD;
const owner = '9fa8bf0a-a077-4cc4-89cc-5831f37584e4';
const email = 'r12-note-erasure@example.com';

async function call(path, body, token, method = 'POST') {
  const response = await fetch(origin + path, {
    method,
    redirect: 'error',
    headers: {apikey: apiKey, 'Content-Type': 'application/json',
      ...(token ? {Authorization: 'Bearer ' + token} : {})},
    ...(body === undefined ? {} : {body: JSON.stringify(body)}),
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error(`Supabase ${method} ${path} returned ${response.status}.`);
  return response.json();
}

async function enroll() {
  if (!apiKey || !password || !process.stdin.isTTY) throw new Error('Run in Mac Terminal with the isolated publishable key and test password.');
  const session = await call('/token?grant_type=password', {email, password});
  if (session.user?.id !== owner) throw new Error('The signed-in account does not match the isolated test user.');
  const token = session.access_token;
  if (session.user.factors?.some(factor => factor.factor_type === 'totp' && factor.status === 'verified')) {
    console.log('The test user already has a verified authenticator.');
    return;
  }
  const factor = await call('/factors', {factor_type: 'totp', friendly_name: 'R12 test'}, token);
  if (!factor.totp?.secret || !/^[a-f0-9-]{36}$/i.test(factor.id)) throw new Error('Supabase did not return a valid TOTP enrollment.');
  console.log('In your authenticator, add a time-based account named Curated Chaos R12 test.');
  console.log('Enter this setup key on your device: ' + factor.totp.secret);
  const input = createInterface({input: process.stdin, output: process.stdout});
  try {
    const code = (await input.question('Enter the current six-digit code here in Terminal: ')).trim();
    if (!/^\d{6}$/.test(code)) throw new Error('Expected a six-digit authenticator code.');
    const path = '/factors/' + factor.id;
    const challenge = await call(path + '/challenge', {}, token);
    const verified = await call(path + '/verify', {challenge_id: challenge.id, code}, token);
    const user = await call('/user', undefined, verified.access_token, 'GET');
    if (user.id !== owner || !user.factors?.some(item => item.id === factor.id && item.status === 'verified')) {
      throw new Error('Could not confirm verified enrollment.');
    }
    console.log('R12 authenticator enrollment verified.');
  } finally {
    input.close();
  }
}

enroll().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
