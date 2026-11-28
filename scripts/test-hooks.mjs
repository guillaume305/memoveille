import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import {
  chmodSync,
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const source = resolve('.');
const temp = mkdtempSync(join(tmpdir(), 'astro-hooks-'));
const env = {
  ...process.env,
  CI: '',
  HUSKY: '1',
  GIT_CONFIG_NOSYSTEM: '1',
  GIT_CONFIG_GLOBAL: process.platform === 'win32' ? 'NUL' : '/dev/null',
};
const run = (command, args, cwd = temp) =>
  execFileSync(command, args, {
    cwd,
    env,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
try {
  run('git', ['init', '-q']);
  run('git', ['config', 'user.email', 'fixture@example.test']);
  run('git', ['config', 'user.name', 'Hook fixture']);
  mkdirSync(join(temp, 'legacy'));
  run('git', ['config', 'core.hooksPath', join(temp, 'legacy')]);
  run('git', [
    '-c',
    'commit.gpgSign=false',
    'commit',
    '--allow-empty',
    '-qm',
    'fixture',
  ]);
  for (const directory of ['.husky', 'scripts'])
    mkdirSync(join(temp, directory));
  for (const file of [
    '.husky/pre-commit',
    'scripts/install-hooks.mjs',
    'scripts/run-legacy-hook.mjs',
  ]) {
    copyFileSync(join(source, file), join(temp, file));
  }
  symlinkSync(
    join(source, 'node_modules'),
    join(temp, 'node_modules'),
    'junction',
  );
  writeFileSync(
    join(temp, 'package.json'),
    JSON.stringify({ private: true, type: 'module' }),
  );
  writeFileSync(
    join(temp, 'lint-staged.config.mjs'),
    "export default {'*.md': 'prettier --write'};\n",
  );
  const legacy = join(temp, 'legacy/pre-commit');
  writeFileSync(legacy, '#!/bin/sh\nprintf forwarded > legacy-called\n', {
    mode: 0o755,
  });
  run(process.execPath, ['scripts/install-hooks.mjs']);
  assert.equal(
    run('git', [
      'config',
      '--local',
      '--get',
      'quality.previousHooksPath',
    ]).trim(),
    join(temp, 'legacy'),
  );
  const hook = join(temp, '.husky/_/pre-commit');
  const document = join(temp, 'file with spaces.md');
  writeFileSync(document, '#Title\n\n-   staged\n');
  run('git', ['add', '--', 'file with spaces.md']);
  writeFileSync(document, '#Title\n\n-   staged\n\nUnstaged text.\n');
  run('sh', [hook]);
  assert.equal(readFileSync(join(temp, 'legacy-called'), 'utf8'), 'forwarded');
  const staged = run('git', ['show', ':file with spaces.md']);
  assert.match(staged, /- staged/);
  assert.doesNotMatch(staged, /Unstaged text/);
  assert.match(readFileSync(document, 'utf8'), /Unstaged text/);
  // Existing safeguards must still be able to reject a commit.
  writeFileSync(legacy, '#!/bin/sh\nexit 7\n');
  chmodSync(legacy, 0o755);
  assert.equal(
    spawnSync('sh', [hook], { cwd: temp, env, stdio: 'pipe' }).status,
    7,
  );
  // Reinstallation preserves authored project guards and additional Git hook types.
  const custom = '#!/bin/sh\nexit 9\n';
  writeFileSync(join(temp, '.husky/pre-push'), custom, { mode: 0o755 });
  writeFileSync(
    join(temp, 'legacy/reference-transaction'),
    '#!/bin/sh\nexit 5\n',
    { mode: 0o755 },
  );
  run(process.execPath, ['scripts/install-hooks.mjs']);
  assert.equal(readFileSync(join(temp, '.husky/pre-push'), 'utf8'), custom);
  assert.equal(
    spawnSync('sh', [join(temp, '.husky/_/pre-push')], {
      cwd: temp,
      env,
      stdio: 'pipe',
    }).status,
    9,
  );
  assert.equal(
    spawnSync(
      'sh',
      [join(temp, '.husky/_/reference-transaction'), 'prepared'],
      { cwd: temp, env, stdio: 'pipe' },
    ).status,
    5,
  );
  assert.equal(
    run('git', [
      'config',
      '--local',
      '--get',
      'quality.previousHooksPath',
    ]).trim(),
    join(temp, 'legacy'),
  );
  const child = join(temp, 'child');
  mkdirSync(child);
  run(process.execPath, [join(source, 'scripts/install-hooks.mjs')], child);
  assert.equal(
    run('git', ['config', '--get', 'core.hooksPath']).trim(),
    '.husky/_',
  );
  // In a linked worktree .git is a file; default hooks live in the common Git directory.
  run('git', ['config', '--unset', 'core.hooksPath']);
  const worktree = join(temp, 'linked');
  run('git', ['worktree', 'add', '-b', 'linked-fixture', worktree]);
  const commonHooks = resolve(
    worktree,
    run('git', ['rev-parse', '--git-path', 'hooks'], worktree).trim(),
  );
  run(process.execPath, [join(source, 'scripts/install-hooks.mjs')], worktree);
  assert.equal(
    run(
      'git',
      ['config', '--local', '--get', 'quality.previousHooksPath'],
      worktree,
    ).trim(),
    commonHooks,
  );
  console.log(
    'Hooks passed: legacy/custom guards, extra hook types, partial staging, spaces, worktrees and safe reinstallation.',
  );
} finally {
  rmSync(temp, { recursive: true, force: true });
}
