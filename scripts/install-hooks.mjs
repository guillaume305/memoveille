import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import husky from 'husky';

// Do not alter a parent repository when npm ci runs in a generated subdirectory.
if (!process.env.CI && process.env.HUSKY !== '0') {
  let root;
  try {
    root = execFileSync('git', ['rev-parse', '--show-toplevel'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch {
    /* Git is optional until the user initializes the project. */
  }
  if (root && resolve(root) === resolve('.')) {
    let previous;
    try {
      previous = execFileSync(
        'git',
        ['config', '--path', '--get', 'core.hooksPath'],
        { encoding: 'utf8' },
      ).trim();
    } catch {
      previous = resolve(
        execFileSync('git', ['rev-parse', '--git-path', 'hooks'], {
          encoding: 'utf8',
        }).trim(),
      );
    }
    if (previous !== '.husky/_' && resolve(previous) !== resolve('.husky/_')) {
      execFileSync('git', [
        'config',
        '--local',
        'quality.previousHooksPath',
        resolve(previous),
      ]);
    }
    let legacyDirectory;
    try {
      legacyDirectory = execFileSync(
        'git',
        ['config', '--local', '--get', 'quality.previousHooksPath'],
        { encoding: 'utf8' },
      ).trim();
    } catch {
      /* Existing Husky projects may have no earlier hook directory. */
    }
    const error = husky();
    if (error) throw new Error(error);
    mkdirSync('.husky', { recursive: true });
    // Preserve ALL existing hook types (including global commit-message hooks).
    const names = new Set([
      ...readdirSync('.husky/_'),
      ...(legacyDirectory && existsSync(legacyDirectory)
        ? readdirSync(legacyDirectory)
        : []),
    ]);
    for (const name of names) {
      if (
        !/^[a-z]+(?:-[a-z]+)*$/.test(name) ||
        name === 'h' ||
        name === 'pre-commit'
      )
        continue;
      // Husky's built-in list omits hooks such as reference-transaction.
      if (!existsSync(`.husky/_/${name}`)) {
        writeFileSync(
          `.husky/_/${name}`,
          '#!/usr/bin/env sh\n. "$(dirname "$0")/h"\n',
          { mode: 0o755 },
        );
      }
      // Never replace an existing project-specific safeguard on npm ci.
      if (!existsSync(`.husky/${name}`)) {
        writeFileSync(
          `.husky/${name}`,
          `node scripts/run-legacy-hook.mjs ${name} "$@"\n`,
          { mode: 0o755 },
        );
      }
    }
    console.log(
      'Git hooks installed; previous hooks are forwarded. Pre-commit checks staged files only.',
    );
  }
}
