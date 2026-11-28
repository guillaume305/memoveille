import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

// Fixture pages are never emitted by the normal production build.
const result = spawnSync(
  process.execPath,
  [
    fileURLToPath(
      new URL('../node_modules/astro/bin/astro.mjs', import.meta.url),
    ),
    'build',
    '--outDir',
    '.test-dist',
  ],
  {
    stdio: 'inherit',
    env: { ...process.env, TEST_FIXTURES: '1' },
  },
);
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
