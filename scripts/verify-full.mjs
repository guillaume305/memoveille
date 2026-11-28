import { runNpm } from './run-npm.mjs';

// Explicit release command only. No hook or normal PR invokes this sequence.
for (const script of [
  'verify',
  'test:links:built',
  'test:perf:built',
  'test:full',
  'test:seo',
  'test:storybook',
  'build-storybook',
  'test:generator',
  'test:hooks',
  'test:security:all',
])
  runNpm(script, { PLAYWRIGHT_FULL: '1' });
