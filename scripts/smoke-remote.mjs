import { runNpm } from './run-npm.mjs';

if (!process.env.SMOKE_BASE_URL?.trim())
  throw new Error('Set SMOKE_BASE_URL to the deployed site URL');
// This command deliberately never builds, submits forms or changes visitor data.
runNpm('test:smoke:built');
