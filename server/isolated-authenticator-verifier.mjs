import {validatePublicDevConfig} from '../src/dev-api.mjs';

const uuid = value => typeof value === 'string' &&
  /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(value);

export function createIsolatedAuthenticatorVerifier(config, {fetchImpl = fetch, now = Date.now} = {}) {
  const {origin, key} = validatePublicDevConfig(config);
  async function auth(path, token, body) {
    const response = await fetchImpl(origin + '/auth/v1/' + path, {
      method: body === undefined ? 'GET' : 'POST',
      headers: {apikey: key, Accept: 'application/json',
        ...(token ? {Authorization: 'Bearer ' + token} : {}),
        ...(body === undefined ? {} : {'Content-Type': 'application/json'})},
      ...(body === undefined ? {} : {body: JSON.stringify(body)}),
      signal: AbortSignal.timeout(10000), redirect: 'error', cache: 'no-store',
    });
    if (!response.ok) throw Object.assign(Error('Authenticator verification failed.'), {status: response.status});
    return response.status === 204 ? null : response.json();
  }

  const claimsOf = token => JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString());
  return async function verifyStepUp(assertion, binding, accessToken) {
    const {code} = assertion || {};
    if (typeof code !== 'string' || !/^\d{6}$/.test(code) || !uuid(binding?.ownerId)) return null;
    const previous = claimsOf(accessToken);
    if (!uuid(previous.session_id) || previous.sub !== binding.ownerId) return null;
    const account = await auth('user', accessToken);
    if (account?.id !== binding.ownerId || !Array.isArray(account.factors)) return null;
    const factor = account.factors.find(item => item.factor_type === 'totp' && item.status === 'verified' && uuid(item.id));
    if (!factor) return null;
    const route = 'factors/' + factor.id + '/';
    const challenge = await auth(route + 'challenge', accessToken, {});
    if (!uuid(challenge?.id)) return null;

    let verified;
    try { verified = await auth(route + 'verify', accessToken, {challenge_id: challenge.id, code}); }
    catch (error) {
      if ([400, 422].includes(error.status)) return null;
      throw error;
    }
    const claims = claimsOf(verified.access_token);
    if (claims.aal !== 'aal2' || claims.sub !== binding.ownerId || claims.session_id !== previous.session_id ||
        typeof verified.refresh_token !== 'string' || !verified.refresh_token ||
        !Number.isSafeInteger(claims.exp) || claims.exp * 1000 <= now()) {
      throw Error('Provider session upgrade could not be verified.');
    }
    const verifiedAt = now();
    return {
      token: {accessToken: verified.access_token, refreshToken: verified.refresh_token, expiresAt: claims.exp * 1000},
      proof: {...binding, id: challenge.id, method: 'authenticator', verifiedAt, expiresAt: verifiedAt + 60000},
    };
  };
}
