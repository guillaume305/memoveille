export default {
  '*.{js,mjs,cjs,ts,astro}': [
    'eslint --fix --max-warnings=0',
    'prettier --write',
  ],
  '*.css': ['stylelint --fix', 'prettier --write'],
  '*.{md,mdx,json,jsonc,yml,yaml,html,svg}':
    'prettier --write --ignore-unknown',
};
