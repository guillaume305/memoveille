import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const temp = mkdtempSync(join(tmpdir(), 'astro-generator-'));
const destination = join(temp, 'example-project');
try {
  execFileSync(process.execPath, ['scripts/create-project.mjs', destination], {
    stdio: 'pipe',
  });
  const required = [
    'AGENTS.md',
    'docs/testing.md',
    '.husky/pre-commit',
    '.husky/.gitignore',
    'lint-staged.config.mjs',
    'scripts/install-hooks.mjs',
    'scripts/run-legacy-hook.mjs',
    'vitest.unit.config.ts',
    'playwright.smoke.config.ts',
    'playwright.site.config.ts',
    'playwright.full.config.ts',
    'playwright.seo.config.ts',
    '.github/workflows/ci.yml',
  ];
  for (const file of required) {
    assert.equal(
      readFileSync(join(destination, file), 'utf8'),
      readFileSync(file, 'utf8'),
      `Copy mismatch: ${file}`,
    );
  }
  for (const file of [
    '.git',
    '.env',
    'node_modules',
    'dist',
    '.test-dist',
    '.husky/_',
    '.husky/prepare-commit-msg',
  ]) {
    assert.equal(
      existsSync(join(destination, file)),
      false,
      `Unexpected generated/private file: ${file}`,
    );
  }
  const pkg = JSON.parse(
    readFileSync(join(destination, 'package.json'), 'utf8'),
  );
  const lock = JSON.parse(
    readFileSync(join(destination, 'package-lock.json'), 'utf8'),
  );
  assert.equal(pkg.name, 'example-project');
  assert.equal(lock.packages[''].name, pkg.name);
  assert.deepEqual(lock.packages[''].devDependencies, pkg.devDependencies);
  assert.throws(() =>
    execFileSync(
      process.execPath,
      ['scripts/create-project.mjs', destination],
      { stdio: 'pipe' },
    ),
  );
  // The original directory remains intact after the refused overwrite.
  assert.equal(existsSync(join(destination, 'AGENTS.md')), true);
  console.log(
    `Generator passed: copied configuration, hooks and sources; no secrets or generated hooks (${resolve(destination)}).`,
  );
} finally {
  rmSync(temp, { recursive: true, force: true });
}
