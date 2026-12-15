import { execFileSync } from 'node:child_process';
import { rmSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * Builds a disposable database for integration tests:
 *   1. delete any previous test database,
 *   2. apply migrations,
 *   3. run the production seed script.
 */
export default function setup() {
  const root = resolve(process.cwd());
  const databaseFile = resolve(root, 'prisma/test.db');

  for (const suffix of ['', '-journal', '-wal', '-shm']) {
    rmSync(`${databaseFile}${suffix}`, {
      force: true,
      maxRetries: 5,
      retryDelay: 200,
    });
  }

  const env = { ...process.env, DATABASE_URL: 'file:./test.db' };
  const prismaCli = resolve(root, 'node_modules/prisma/build/index.js');
  const tsxCli = resolve(root, 'node_modules/tsx/dist/cli.mjs');

  execFileSync(process.execPath, [prismaCli, 'migrate', 'deploy'], {
    cwd: root,
    env,
    stdio: 'inherit',
  });

  // Run twice: repeating the seed must not duplicate the catalogue or fail on
  // unique constraints.
  for (let run = 0; run < 2; run += 1) {
    execFileSync(process.execPath, [tsxCli, 'prisma/seed.ts'], {
      cwd: root,
      env,
      stdio: 'inherit',
    });
  }
}
