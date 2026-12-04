import { spawn } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve as resolvePath, sep } from 'node:path';

const [suite, ...testArgs] = process.argv.slice(2);
const npm = process.env.npm_execpath;
if (!npm || (suite !== 'api' && suite !== 'e2e')) {
  throw new Error('Run the API or E2E suite through its npm test script.');
}
const runner = suite === 'api'
  ? ['--workspace=server', '--', 'vitest', 'run']
  : ['--', 'playwright', 'test'];

const tempDirectory = await mkdtemp(join(tmpdir(), `pickleball-${suite}-`));
// The SQLite adapter strips file: and opens the remaining path directly.
const databasePath = resolvePath(tempDirectory, 'test.db').split(sep).join('/');
const databaseUrl = `file:${databasePath}`;
const env = {
  ...process.env,
  NODE_ENV: 'test',
  DATABASE_URL: databaseUrl,
  PICKLEBALL_TEST_DATABASE_URL: databaseUrl,
};

function npmExec(...args) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [npm, 'exec', '--offline', '--no', ...args], {
      cwd: new URL('..', import.meta.url),
      env,
      stdio: 'inherit',
    });
    child.once('error', reject);
    child.once('close', (code, signal) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`${args.join(' ')} exited with ${signal ?? `code ${code}`}.`));
      }
    });
  });
}

try {
  await npmExec('--workspace=server', '--', 'prisma', 'generate');
  await npmExec('--workspace=server', '--', 'prisma', 'migrate', 'deploy');
  await npmExec(...runner, ...testArgs);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await rm(tempDirectory, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
}
