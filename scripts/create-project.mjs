import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import {
  basename,
  dirname,
  isAbsolute,
  relative,
  resolve,
  sep,
} from 'node:path';
import { fileURLToPath } from 'node:url';

const source = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const destinationArgument = process.argv[2];

if (!destinationArgument || process.argv.length !== 3) {
  console.error('Usage : npm run create -- ../mon-projet');
  process.exit(1);
}

const destination = resolve(destinationArgument);
const insideSource = relative(source, destination);
if (
  !insideSource ||
  (insideSource !== '..' &&
    !insideSource.startsWith(`..${sep}`) &&
    !isAbsolute(insideSource))
) {
  console.error('Choisissez un dossier en dehors du boilerplate.');
  process.exit(1);
}

const name = basename(destination)
  .toLowerCase()
  .replace(/[^a-z0-9-]/g, '-');
if (!/^[a-z0-9][a-z0-9-]*$/.test(name)) {
  console.error(
    'Le nom du dossier doit commencer par une lettre ou un chiffre.',
  );
  process.exit(1);
}

// Explicit allowlist: never copy secrets, Git history, dependencies or build output.
const files = [
  'src',
  'public',
  'scripts',
  'tests',
  'docs',
  '.github',
  '.vscode',
  '.storybook',
  '.husky/pre-commit',
  '.husky/.gitignore',
  'lint-staged.config.mjs',
  'package.json',
  'package-lock.json',
  'astro.config.mjs',
  'postcss.config.mjs',
  '.browserslistrc',
  'tsconfig.json',
  'playwright.config.ts',
  'playwright.dev.config.ts',
  'playwright.links.config.ts',
  'playwright.performance.config.ts',
  'playwright.smoke.config.ts',
  'playwright.site.config.ts',
  'playwright.full.config.ts',
  'playwright.seo.config.ts',
  'vitest.unit.config.ts',
  'vitest.config.ts',
  'stylelint.config.mjs',
  'eslint.config.mjs',
  '.gitignore',
  '.env.example',
  '.nvmrc',
  '.editorconfig',
  '.prettierrc.json',
  '.prettierignore',
  'README.md',
  'AGENTS.md',
];

let created = false;
try {
  await mkdir(destination); // Existing directories are never overwritten, even if empty.
  created = true;
  for (const file of files) {
    await cp(resolve(source, file), resolve(destination, file), {
      recursive: true,
      errorOnExist: true,
      force: false,
    });
  }
  for (const filename of ['package.json', 'package-lock.json']) {
    const path = resolve(destination, filename);
    const json = JSON.parse(await readFile(path, 'utf8'));
    json.name = name;
    json.version = '0.1.0';
    if (json.packages?.['']) {
      json.packages[''].name = name;
      json.packages[''].version = '0.1.0';
    }
    await writeFile(path, `${JSON.stringify(json, null, 2)}\n`);
  }
  console.log(
    `Projet créé dans ${destination}\n\nDepuis ce dossier :\n  npm ci\n  npm run dev\n\nPersonnalisez src/config/site.ts et src/styles/tokens/.`,
  );
} catch (error) {
  if (created) await rm(destination, { recursive: true, force: true });
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}
