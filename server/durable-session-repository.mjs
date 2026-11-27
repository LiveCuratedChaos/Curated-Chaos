// Server-only RPC adapter. Transport must use a privileged server identity; never a browser key.
const key = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
export function createDurableSessionRepository({rpc} = {}) {
 if (typeof rpc !== 'function') throw Error('Server RPC transport required.');
 async function call(action, input) {
  if (!key(input.key)) throw Error('Hashed session key required.');
  let result;
  try { result = await rpc('cc_durable_session', {operation: action, input}); }
  catch { throw Object.assign(Error('Session storage unavailable.'), {code:'SESSION_UNAVAILABLE'}); }
  if (result?.error) throw Object.assign(Error('Session storage unavailable.'), {code:'SESSION_UNAVAILABLE'});
  const value = Object.hasOwn(result || {}, 'data') ? result.data : result;
  return value ?? null;
 }
 return {
  create: row => call('create', row),
  read: key => call('read', {key}),
  acquire: (key, lease, leaseMs) => call('acquire', {key, lease, leaseMs}),
  commit: (key, revision, lease, patch) => call('commit', {key, revision, lease, ...patch}),
  revoke: key => call('revoke', {key}),
  async manage(actor, action, target = null) {
    if (!key(actor) || target !== null && !key(target)) throw Error('Hashed session key required.');
    const result = await rpc('cc_manage_workspace_sessions', {actor, action, target});
    if (result?.error) throw Error('Session management unavailable.');
    return Object.hasOwn(result || {}, 'data') ? result.data : result ?? null;
  }
 };
}
