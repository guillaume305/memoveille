# Testing policy and cadence

Test behavior and risk, not editorial copy, section order, CSS values or exact page arrangement. A test can cover several concerns; adding every category as a separate suite would duplicate work. Reuse the tools already installed. Static sections need no dedicated application test.

## Choose the smallest check

| Change                                                           | During development                                                       | Finish once                                                                 |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------ | --------------------------------------------------------------------------- |
| Documentation                                                    | Prettier on changed files; check local links                             | Same checks; no build or browser                                            |
| Copy, media, static section or local CSS                         | Visual check of the affected page; lint changed CSS/Astro where relevant | `npm run build && npm run test:site:built`; links if references changed     |
| Pure TS logic or regression                                      | `npm run test:unit -- <file>`                                            | Targeted tests and `npm run check`                                          |
| Interactive component                                            | `npm run test:dev:run -- <file.spec.ts>`                                 | The affected suite once, keyboard/focus and affected responsive states      |
| Shared layout, global styles, build/test tooling or dependencies | `npm run quality:plan -- <paths…>` to see affected scopes                | `npm run verify` plus the relevant browser/catalog/SEO checks               |
| URL generation, indexing or SEO                                  | Targeted metadata/JSON-LD unit tests                                     | `npm run test:seo` (with and without a public origin)                       |
| Story or Storybook integration                                   | `npm run test:storybook -- <story-file>`                                 | Targeted stories; catalog build when its configuration changes              |
| Generator, hooks or copied root configuration                    | Focused tooling tests                                                    | `npm run test:generator` and `npm run test:hooks` (disposable repositories) |
| Release or explicit comprehensive request                        | Review the manual checklist below                                        | `npm run verify:full` and smoke on the deployed site                        |

Run a final check after completing the change, not after every edit. Do not repeatedly rebuild before each browser file. Use development mode for quick iterations; `:built` commands reuse existing output and require an up-to-date build. If a failure is unrelated, report it rather than escalating automatically to every suite. A timeout or unavailable service is not a passing check.

`npm run quality:plan -- <paths…>` only prints scopes; it executes nothing. Without paths it considers tracked changes, deletions and untracked files. A new repository without a first commit therefore selects broadly. The classifier is intentionally conservative for shared code/configuration and is regression-tested; it is not a complete dependency graph.

## Layers and commands

| Coverage                          | Implementation                                                                                                                                     | Cadence                                                                                         |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Unit and internal data contracts  | Vitest in Node, `*.unit.test.ts` / `*.unit.test.mjs`; metadata, URL validation, secure serialization, tooling selection                            | Targeted locally; code-changing PRs                                                             |
| Component behavior and regression | Playwright against real Astro fixtures: keyboard, ARIA, native validation, focus, reconnection and storage failures                                | When the component changes; Chromium in affected PRs                                            |
| Integration / E2E                 | Consent, GTM lifecycle and cleanup, forms and progressive enhancement; external analytics requests are intercepted, never sent to a real container | When integrations/shared behavior/dependencies change; release                                  |
| Smoke                             | All built HTML routes, HTTP status, landmarks, nonempty title, uncaught JS errors and failed same-origin scripts/styles/images/fonts               | Before deployment; read-only deployed smoke afterward                                           |
| Accessibility                     | axe WCAG 2.2 A/AA and keyboard checks; representative production pages plus revealed component states                                              | Affected pages/states; complete profile matrix at release                                       |
| Responsive / reflow               | Narrow viewport and overflow assertions; manual visual checks                                                                                      | Layout/style changes; release                                                                   |
| Browser compatibility             | Native interaction contracts in Chromium, Firefox and WebKit                                                                                       | Release or browser-sensitive change, not every copy edit                                        |
| Progressive enhancement           | No-JS fixtures, blocked storage and native fallbacks                                                                                               | Relevant behavior changes; release                                                              |
| SEO                               | Production head/404/robots checks; two explicit test builds with and without `SITE_URL`; unit URL/serialization tests                              | SEO/layout/domain changes; release                                                              |
| Links/resources                   | Local links, anchors, redirects and HTML resources                                                                                                 | Site-changing PRs; release; targeted after link edits                                           |
| Performance                       | Lighthouse mobile, median of three runs and resource budgets                                                                                       | Performance configuration changes; weekly/manual release audit; after heavy media/scripts/fonts |
| Security                          | Injection/URL regression tests, consent behavior, `npm audit` and dependency update PRs                                                            | Relevant code/dependency changes; weekly release audit                                          |
| Generator                         | Temporary project creation, synchronized package metadata, copied configs/hooks, overwrite refusal and excluded secrets/output                     | Generator/hook changes; release                                                                 |
| Catalog                           | Storybook render, interaction examples and axe checks; not screenshot snapshots                                                                    | Story/catalog configuration changes; release                                                    |

### Fast defaults

```sh
npm ci                           # installs local hooks if this is a Git root
npx playwright install chromium  # once, only when browser checks are needed
npm test                         # Node unit tests; no browser, server or build
npm run test:unit -- metadata    # narrow by filename
npm run test:dev:run -- tabs.spec.ts
npm run verify                   # static checks + units + one production build + site smoke/a11y/SEO
```

`npm run test:browser` builds fixtures once, then runs component/integration tests in Chromium. `npm run test:ui` exposes that same project in Playwright's UI. `npm run test:a11y` builds the public site and runs its accessibility checks; component audits are part of their focused suites. Routine audits pair desktop/light and mobile/dark. Release audits cover all four theme/viewport combinations; axe itself runs only in Chromium, while native keyboard/focus contracts run in all three engines.

Fixture routes `/__tests__/components/` and `/__tests__/forms/` exist only with `TEST_FIXTURES=1`. `npm run build:test` sets this flag and emits `.test-dist/`; Playwright's component preview serves that directory. The normal `dist/` stays deployable and contains no fixture routes. The development test server sets the same flag. Keep test fixture copy stable and local; assertions should still check behavior rather than its wording. The public forms demo reuses its example composition. Deleting that demo requires updating the representative production accessibility routes, not deleting the form contracts.

```sh
npx playwright install           # once, for release/browser compatibility checks
npm run verify:full              # explicit comprehensive gate; never a hook or routine PR command
npm run test:security            # production dependency high/critical findings
npm run test:security:all        # includes build/test/catalog dependencies
```

Full verification runs static/unit/site checks, links, Lighthouse, three-engine component contracts, dual-origin SEO, Storybook tests/build, generator/hook checks and the full dependency audit. It sets `PLAYWRIGHT_FULL=1` for the complete accessibility profile matrix. SEO fixture builds use `.test-dist/`, so the test origin cannot overwrite production `dist/`. Reports are stored in `test-results/` and `quality-results/`. No fixed runtime promise is made; external font downloads and Lighthouse vary by machine/network.

## Git hooks

`prepare` installs Husky only at this project's Git root, never in CI or a parent repository. `npm run test:hooks` checks forwarding/failure, partial staging and paths with spaces in an isolated repository. `pre-commit` runs lint-staged: ESLint/Stylelint and Prettier on staged files only. It runs **no type check, test, build, browser, audit or network install**. lint-staged preserves partially staged work. There is no additional local pre-push test gate: CI owns broad validation.

Existing Git hooks are preserved: their effective path is saved in local Git config (`quality.previousHooksPath`), and Husky forwards hook types, including the original pre-commit, before project checks. Generated forwarding hooks and Husky internals are ignored and are never copied by the project generator. When authoring another project hook, add its filename as an exception in `.husky/.gitignore` so it can be version-controlled; installation preserves existing hook files. `HUSKY=0` is an explicit emergency bypass, not the normal development path; CI remains authoritative.

For a generated project, initialize Git and run `npm run prepare` if `npm ci` happened before `git init`. Check global/custom hooks after installation. No staging, commit or push is performed by setup scripts.

## CI and deployment

- **CI** runs on PRs and pushes to `main`/`master` (adapt branch names). Formatting always runs. Static/Node checks, site checks, component tests, dual-origin SEO, Storybook and dependency auditing are selected by changed paths, including removed files. A static landing section does not trigger component, catalog or three-engine suites. Shared styles/UI do trigger component checks. A new branch without a usable diff falls back to full tracked-file classification.
- **Release audits** runs weekly and via `workflow_dispatch`, with a timeout. Run it on the release candidate before publishing; it is not a deployment workflow. Performance and Storybook do not run after every local change. In-flight obsolete CI runs are canceled.
- **Deployed smoke** runs on successful GitHub deployment statuses with an environment URL, or manually with a URL and optional comma-separated paths. It does not build, submit forms, accept cookies or alter site data. Hosting must emit GitHub deployment statuses, otherwise invoke it manually or from the hosting workflow.
- **Dependabot** proposes grouped weekly npm updates and monthly GitHub Actions updates. High/critical audit findings fail the security gate; moderate findings remain visible and need triage, not blanket suppression. The narrow Storybook `vite-plus` override avoids an incompatible optional-peer resolution in npm; it does not install the unused Vite+ toolchain. Reassess it with Storybook/npm updates.

Configure branch protection to require **Quality gate** and require CI before your hosting provider deploys. This repository intentionally has no provider credentials or deployment implementation. Reuse the tested commit in that provider's workflow; do not claim that GitHub checks alone deploy or roll back the site. Audit reports are retained as workflow artifacts, including failures when available.

## Manual release checklist and conditional categories

These checks require judgement and are not replaced by green automation:

- [ ] Review the changed page on a narrow mobile viewport and desktop, light and dark themes, long content and relevant reduced-motion states.
- [ ] Navigate the important journey with keyboard only; inspect visible focus, Escape and focus return. Check 200%/400% zoom, text spacing and a screen reader on representative content.
- [ ] Review image alternatives, labels, heading hierarchy and actual usefulness of error messages.
- [ ] Exercise the important journey under a slow connection, with JavaScript disabled where supported, and with unavailable external services where relevant.
- [ ] Review final domain, indexing policy, social preview, meaningful descriptions, redirects and the host's real HTTP 404 behavior (also checked by deployed smoke using an unknown URL).
- [ ] Verify real third-party consent configuration and withdrawal on the deployed integration; intercepted test requests do not certify the remote GTM container.
- [ ] Inspect production performance and errors after deployment. Configure monitoring in the chosen hosting/analytics service; no account or fictitious telemetry is provisioned here.
- [ ] Do an exploratory/usability review for a new journey, ideally with representative users.

**Visual snapshots** are opt-in only for an explicitly stable component/design-system contract. Playwright already supports screenshots; do not add page-wide baselines that fail whenever copy or section layout changes. Review intentional baseline changes manually.

**API/CMS contracts, authentication/authorization, payment and server security tests** become required when those features exist. Validate external payloads and add focused integration/contract tests then; this static template has no such backend to test. A form's native validation is not server-side validation or delivery testing.

**Load, stress and endurance tests** target an actual backend and agreed capacity goals, in a safe test environment. They do not run against this static template or an unapproved production system. **Localization tests** are added when multiple locales exist: formatting, long translations, missing keys and RTL as applicable. Manual compatibility/usability checks remain necessary. Do not install unused frameworks or fabricate passing tests for absent features.
