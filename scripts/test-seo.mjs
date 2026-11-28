import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { runNpm } from './run-npm.mjs';

// Both indexing configurations use test output, never the deployable dist/.
for (const SITE_URL of ['', 'https://seo.example.test']) {
  const env = { SITE_URL };
  runNpm('build:test', env);
  const result = spawnSync(
    process.execPath,
    [
      fileURLToPath(
        new URL('../node_modules/@playwright/test/cli.js', import.meta.url),
      ),
      'test',
      '--config=playwright.seo.config.ts',
    ],
    { stdio: 'inherit', env: { ...process.env, ...env } },
  );
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
