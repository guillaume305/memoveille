# AI-assisted development guidelines

These guidelines apply throughout the repository, to developers and AI assistants alike. Detailed contracts remain in the documentation linked below; tool configurations are authoritative for automated rules.

## Before changing code

1. Read the [README](README.md) to understand the project and the commands available in `package.json`. Use npm and the existing lockfile; check the Node version against `.nvmrc` and `engines`.
2. Consult the [architecture](docs/architecture.md) and the relevant component or layout README before changing its structure, API, styles, or behavior. Read existing tests to identify the contracts to preserve.
3. Inspect `git status` and the relevant files. Preserve existing changes and keep the scope limited to the request. Flag any conflict between the request and an existing contract before changing that contract.

## Architecture and organization

- Keep static Astro rendering and native HTML as the defaults. Add JavaScript only for behavior that needs it. Introducing a UI framework, SSR, or a client-side router is an architectural change that must be explained explicitly.
- Reuse existing compositions and components. Keep each family's CSS, optional script, tests, and README in its own folder; place cross-cutting tests in `tests/`.
- Compose pages from focused section components (hero, benefits, FAQ, etc.) in `src/components/sections/<page>/<section>/`, with their styles alongside them. Keep the page file focused on metadata, content and section assembly; split by meaningful responsibility rather than creating a component for every small element.
- Keep one-off editorial content in the page or the section that renders it, using slots or local props when needed. Reserve shared content/configuration files for genuinely reused data or site-wide settings; local arrays for repeated items within one section are fine.
- Follow existing naming conventions: kebab-case for folders and CSS/TS files, PascalCase for Astro components, and explicit variants and states. Preserve public exports in the `index.ts` files of families that have them.
- For Astro components, derive prop types from the relevant HTML attributes and preserve forwarded attributes, classes, and slots. Use the `@/` alias for imports from `src` and relative paths for neighboring files.
- Add a dependency only for an identified need that existing tools cannot reasonably cover. Explain its purpose and keep `package.json` and `package-lock.json` in sync.

## TypeScript and browser behavior

- Follow the strict mode in `tsconfig.json`. Use `type` imports for types only, precise unions for states, and validate external data before use.
- Prefer `unknown` and type guards over `any`. Type assertions and non-null assertions must rely on a check or an identifiable invariant; they do not replace data validation.
- Keep access to `window`, `document`, `HTMLElement`, and storage in browser modules loaded by Astro scripts. Frontmatter must be able to run at build time without a DOM.
- For Web Components, retain Light DOM, guard registration with `customElements.get()`, and clean up listeners on disconnection with `AbortController`. Check reconnections, multiple instances, and nested components.
- Preserve usable content and links without JavaScript. Handle expected errors explicitly, particularly unavailable storage, without hiding other errors.

## CSS and presentation

- Follow the CUBE responsibilities described in the [architecture](docs/architecture.md). Place every rule in a named layer and preserve the order defined in `src/styles/global.css`.
- Consume semantic tokens in blocks and utilities. Declare component-specific tokens on the component root; reserve primitive values for their token level.
- Reuse compositions for layout, slots for content, and explicit variants for exceptions. Choose `Stack` or `.flow` according to the content, without applying both to the same element.
- Prefer logical properties, relative dimensions, and intrinsic layouts. Add breakpoints based on content needs and respect `prefers-reduced-motion`.
- Prefer native CSS nesting to group a block's elements, states (`&:hover`, `&[data-*]`) and media queries under its root. Keep nesting shallow (normally one or two levels), selectors explicit and specificity low; use layers for overrides. Reserve `!important` for the existing `hidden` attribute contract in the reset.
- Apply `.editorconfig`, Prettier, ESLint, and Stylelint. Separate CSS blocks with a blank line; keep declarations within a block consecutive. Fix the causes of errors rather than disabling rules to pass checks.

## Accessibility, data, and integrations

- For any interface change, follow the [accessibility guidelines](docs/accessibility.md): semantic HTML, accessible names, heading hierarchy, unique IDs, keyboard navigation, and visible focus. Preserve components' documented keyboard and ARIA contracts.
- When adding or changing an image, icon, or remote media source, follow the [image and icon conventions](docs/images-and-icons.md): location, Astro rendering, dimensions, loading, and accessible alternatives.
- Check affected states on mobile, in light and dark themes, and without JavaScript where applicable. Reuse representative accessibility coverage and add scenarios for distinct interactions or risks, rather than duplicating the same audit for every static section. Supplement automation with relevant manual checks.
- For third-party scripts, read the [CookieConsent](src/components/ui/cookie-consent/README.md) and [Google Tag Manager](src/components/integrations/google-tag-manager/README.md) READMEs. Respect opt-in and consent withdrawal; keep integrations disabled until configured.
- Keep secrets out of code, logs, and `PUBLIC_*` variables. Document required variables in `.env.example` with non-secret values.
- For metadata, consult the [base layout](src/layouts/base/README.md); for structured data, use [JsonLd](src/components/seo/json-ld/README.md) and its secure serialization. Escape data before inserting it into HTML and use the project's actual information.

## Verify and deliver

1. Test observable behavior and meaningful risks: interactions, keyboard/focus, consent, data validation and regressions. For a functional fix, cover the failing scenario with a focused test. Static sections, copy edits and styling changes do not need new application tests. Keep copy, section order, item counts, CSS values and exact page layout free to change; remove tests that only freeze these details. Preserve accessibility and functional contracts.
2. Format changed files. `npm run format` fixes the entire repository: review its effects and avoid unrelated formatting changes.
3. Choose the smallest validation in [Testing policy](docs/testing.md#choose-the-smallest-check). During development, run a named unit test or component suite; avoid unfiltered browser runs. For copy/local-style changes, build and run site checks once after completion; for behavior, run affected tests and relevant static checks. Use `npm run verify` once for shared infrastructure/dependency changes, plus the affected scopes from `npm run quality:plan -- <paths>`. `npm run verify:full` is release-only or explicitly requested: never escalate to it automatically after a simple change or unrelated failure. Do not repeat successful broad checks unless their inputs changed. Documentation only needs formatting/local links; generator/hook changes need a disposable-project check.
4. Keep tests at the lowest useful layer: Node for pure logic, fixture-based browser tests for native behavior, a few E2E scenarios for critical journeys. Static sections need no application tests or page snapshots. Git hooks only check staged files; leave broad suites to risk-selected CI. Update documentation when an API, variable, command, or contract changes. If a file needed by derived projects is added at the root, update the copy list in `scripts/create-project.mjs`.
5. Review the diff and Git status. Keep generated output and secrets out of delivered changes. Summarize what changed, the checks performed, and their results; explicitly state checks that were not run or were blocked, without presenting them as successful.
