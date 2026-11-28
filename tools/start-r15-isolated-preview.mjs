import {readFile} from 'node:fs/promises';
import {createServer} from 'node:https';
import {isIPv4} from 'node:net';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHttpsPrivateWorkspacePreview} from '../server/https-private-workspace-preview.mjs';
import {createDevApi} from '../src/dev-api.mjs';
import {assertDevTarget, loadLocalConfig} from './dev-env.mjs';
import {makePrivateSessionPreview} from './private-session-preview-server.mjs';

const project = 'fngauurauwvbawlfzbbe';
const origin = 'https://sams-macbook-air.tail2394b3.ts.net:8444';

async function start() {
  const [host, certPath, keyPath, configPath, mode] = process.argv.slice(2);
  const secondOctet = Number(host?.split('.')[1]);
  if (!isIPv4(host ?? '') || !host.startsWith('100.') || secondOctet < 64 || secondOctet > 127 ||
      !certPath || !keyPath || !configPath || (mode && mode !== '--check')) {
    throw Error('Supply the Mac Tailscale IPv4 address, TLS certificate, TLS key and isolated config.');
  }
  const config = loadLocalConfig(resolve(configPath));
  const target = assertDevTarget(config);
  if (target.ref !== project) throw Error('The config must point to the approved isolated R15 project.');
  const disposableEmail = target.users[0].email.trim().toLowerCase();
  const [cert, key] = await Promise.all([readFile(certPath), readFile(keyPath)]);
  const application = makePrivateSessionPreview({
    project, previewPort: 5313, serveWorkspace: true, allowTaskWorkspace: true,
    allowTaskRead: true, allowTaskCreate: true, allowProjects: true,
    allowBriefRead: true, allowSearch: true, allowTaskPriorityLists: true,
    allowTaskPriority: true, allowSearchDates: true, allowUndatedTasks: true,
    allowTaskEdit: true, allowTaskDescriptionEdit: true,
    allowTaskCompletion: true, allowTaskReopen: true,
    allowProjectTaskLinks: true, allowProjectHierarchy: true, allowRecentlyDeleted: true,
  }, {
    projectRoot: fileURLToPath(new URL('../', import.meta.url)),
    configLoader: () => config,
    apiFactory(...args) {
      const api = createDevApi(...args);
      return {...api, async signIn(email, password) {
        if (email.trim().toLowerCase() !== disposableEmail) throw Error('Use the disposable R15 account.');
        return api.signIn(email, password);
      }};
    },
  });
  const preview = createHttpsPrivateWorkspacePreview({origin, application, allowR15Tailnet: true});
  const listener = createServer({cert, key}, preview.handle);
  if (mode === '--check') {
    await preview.dispose();
    console.log('R15 isolated preview configuration and TLS files verified.');
    return;
  }
  listener.once('error', error => {
    process.stderr.write(`R15 direct TLS listener failed (${error.code ?? 'unknown'}).\n`);
    process.exitCode = 1;
    void preview.dispose();
  });
  listener.listen(8444, host, () => console.log(`R15 isolated preview: ${origin}/dev-tasks.html`));
  const stop = () => listener.close(() => void preview.dispose());
  process.once('SIGINT', stop);
  process.once('SIGTERM', stop);
}

start().catch(() => {
  process.stderr.write('R15 preview stopped. Check the Tailscale address, TLS files and isolated config.\n');
  process.exitCode = 1;
});
