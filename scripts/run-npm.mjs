import { spawnSync } from 'node:child_process';

export function runNpm(script, env = {}) {
  // npm supplies its JS entry point on all platforms, avoiding cmd.exe quoting.
  if (!process.env.npm_execpath)
    throw new Error('Run this command through npm run');
  const result = spawnSync(
    process.execPath,
    [process.env.npm_execpath, 'run', script],
    {
      stdio: 'inherit',
      env: { ...process.env, ...env },
    },
  );
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
