import { execFileSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

// Cadence, not a dependency graph: unknown executable/config files fail safe.
export function qualityPlan(paths) {
  const plan = {
    static: false,
    unit: false,
    site: false,
    browser: false,
    storybook: false,
    seo: false,
    links: false,
    security: false,
    generator: false,
    performance: false,
  };
  for (const input of paths) {
    const path = input.replaceAll('\\', '/').replace(/^\.\//, '');
    if (/\.mdx?$/.test(path) || path.startsWith('docs/')) continue;
    plan.static = true;
    plan.unit = true;
    if (/\.unit\.test\.[cm]?[jt]s$/.test(path)) continue;
    if (
      /\.stories\.ts$|Story\.astro$/.test(path) ||
      path.startsWith('.storybook/')
    ) {
      plan.storybook = true;
      continue;
    }
    if (
      /^(?:\.editorconfig|\.prettierignore|\.prettierrc\.json|eslint\.config\.mjs|stylelint\.config\.mjs|\.gitignore|\.nvmrc|vitest\.unit\.config\.ts)$/.test(
        path,
      )
    )
      continue;
    const dependencies = /^package(?:-lock)?\.json$/.test(path);
    const source =
      /^(src|public)\//.test(path) &&
      !/\.(?:spec|test|stories|unit\.test)\.[cm]?[jt]s$/.test(path);
    const configuration =
      !path.includes('/') && /\.(?:[cm]?[jt]s|json|css)$/.test(path);
    if (
      source ||
      configuration ||
      dependencies ||
      path === '.browserslistrc' ||
      path === '.env.example'
    ) {
      plan.site = true;
    }
    if (
      /^src\/(?:components\/(?:ui|integrations|seo\/json-ld)|layouts|styles)\//.test(
        path,
      ) ||
      /^(?:src\/components\/.*|tests\/site)\.spec\.ts$/.test(path) ||
      /^tests\/(?:fixtures|helpers)\//.test(path) ||
      /^playwright(?:\.dev|\.full)?\.config\.ts$/.test(path) ||
      dependencies
    ) {
      plan.browser = true;
    }
    if (
      /^src\/components\/seo\//.test(path) ||
      /^src\/(?:config\/(?:site|seo)\.ts|layouts\/)/.test(path) ||
      /^(?:astro\.config\.mjs|playwright\.seo\.config\.ts|scripts\/test-seo\.mjs|tests\/seo\.spec\.ts|\.env\.example)$/.test(
        path,
      ) ||
      dependencies
    ) {
      plan.seo = true;
    }
    if (
      /\.stories\.ts$|Story\.astro$/.test(path) ||
      path.startsWith('.storybook/') ||
      path === 'vitest.config.ts' ||
      dependencies
    )
      plan.storybook = true;
    if (
      path.startsWith('tests/links/') ||
      path === 'playwright.links.config.ts'
    )
      plan.links = true;
    if (
      path.startsWith('tests/performance/') ||
      path === 'playwright.performance.config.ts'
    )
      plan.performance = true;
    if (dependencies) plan.security = true;
    if (
      /^scripts\/(?:create-project|test-generator|test-hooks)\.mjs$/.test(
        path,
      ) ||
      path.startsWith('.husky/') ||
      /^(?:scripts\/(?:install-hooks|run-legacy-hook)\.mjs|lint-staged\.config\.mjs)$/.test(
        path,
      )
    ) {
      plan.generator = true;
    }
    if (/^scripts\/(?:build-test|run-npm)\.mjs$/.test(path))
      plan.browser = true;
    if (
      /^(?:tests\/(?:smoke|accessibility|seo)\.spec\.ts|tests\/helpers\/(?:routes|accessibility)\.ts|scripts\/smoke-remote\.mjs)$/.test(
        path,
      )
    )
      plan.site = true;
    // Unknown root build/config files fail safe, but known audit configs stay scoped.
    if (
      !source &&
      !/^(?:tests|scripts|\.github|\.husky|\.vscode)\//.test(path) &&
      !/\.(?:stories|unit\.test)\.ts$/.test(path) &&
      !/^(?:playwright\.(?:site|smoke|seo|links|performance)\.config\.ts|vitest\.config\.ts|lint-staged\.config\.mjs)$/.test(
        path,
      )
    ) {
      plan.browser = true;
    }
  }
  plan.links ||= plan.site;
  if (plan.links || plan.performance) plan.site = true;
  return plan;
}

export function changedPaths(base = process.env.QUALITY_BASE) {
  const git = (...args) =>
    execFileSync('git', args, { encoding: 'utf8' }).split('\0').filter(Boolean);
  if (base && !/^0+$/.test(base)) {
    if (!/^[\da-f]{40,64}$/i.test(base))
      throw new Error('QUALITY_BASE must be a commit SHA');
    return git('diff', '--name-only', '--no-renames', '-z', base, 'HEAD', '--');
  }
  if (process.env.CI) return git('ls-files', '-z');
  const untracked = git('ls-files', '--others', '--exclude-standard', '-z');
  try {
    return [
      ...new Set([
        ...git('diff', '--name-only', '--no-renames', '-z', 'HEAD', '--'),
        ...untracked,
      ]),
    ];
  } catch {
    // A newly generated repository may not have its first commit yet.
    return [...new Set([...git('ls-files', '-z'), ...untracked])];
  }
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const args = process.argv.slice(2);
  const ci = args.includes('--ci');
  const paths = args.filter((arg) => arg !== '--ci');
  const plan = qualityPlan(paths.length ? paths : changedPaths());
  console.log(JSON.stringify(plan, null, 2));
  if (ci) {
    if (!process.env.GITHUB_OUTPUT)
      throw new Error('GITHUB_OUTPUT is required with --ci');
    appendFileSync(
      process.env.GITHUB_OUTPUT,
      Object.entries(plan)
        .map(([key, value]) => `${key}=${value}\n`)
        .join(''),
    );
  } else {
    console.log(
      'Plan only: no tests were run. See docs/testing.md for targeted commands.',
    );
  }
}
