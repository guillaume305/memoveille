import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, statSync } from 'node:fs';
import { resolve, sep } from 'node:path';

const [name, ...args] = process.argv.slice(2);
if (!name || !/^[a-z]+(?:-[a-z]+)*$/.test(name))
  throw new Error('Invalid Git hook name');
let previous;
try {
  previous = execFileSync(
    'git',
    ['config', '--local', '--get', 'quality.previousHooksPath'],
    { encoding: 'utf8' },
  ).trim();
} catch {
  /* No previous hooks were configured. */
}
if (previous) {
  const hook = resolve(previous, name);
  if (hook.startsWith(`${resolve('.husky')}${sep}`))
    throw new Error('Recursive Git hook configuration');
  // Match Git's handling of non-executable sample/disabled hooks.
  if (
    existsSync(hook) &&
    (process.platform === 'win32' || statSync(hook).mode & 0o111)
  ) {
    const result = spawnSync(hook, args, { stdio: 'inherit' });
    if (result.error) throw result.error;
    process.exitCode = result.status ?? 1;
  }
}
