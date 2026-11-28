# Atelier — Astro boilerplate

A reusable foundation with **Astro 7**, **strict TypeScript**, **CUBE CSS**, compositions inspired by **Every Layout**, and **native Web Components in Light DOM**. No UI framework required. Rendering is static by default.

For development with an AI assistant, follow the [coding guidelines in AGENTS.md](AGENTS.md). This file is included in projects created with the generator.

## Getting started

Node.js **24 LTS**, version **24.16.0 or later**, is recommended (`.nvmrc` included). The tools also support Node 22 from **22.22.3**, or Node **26.3.0+**; see `engines` in `package.json`. npm is the reference package manager; the lockfile is version-controlled.

```sh
npm ci
npm run dev
```

Open `http://localhost:4321`. The home page is a replaceable demo catalog.

## Creating a new project

From this boilerplate, target a folder **that does not exist yet** and whose parent already exists:

```sh
npm run create -- ../my-project
cd ../my-project
npm ci
npm run dev
```

The generator copies an explicit list of files, renames the package and its lockfile, and excludes `.git`, `.env`, dependencies, and builds. It never overwrites an existing folder. Initialize Git separately if needed.

Once this repository is published on GitHub, it can also serve as an Astro template:

```sh
npm create astro@latest -- --template YOUR_ACCOUNT/YOUR_REPOSITORY
```

## What to customize

1. `src/config/site.ts`: name, description, and language.
2. `src/styles/tokens/primitive.css`: palette, font families, and spacing scale.
3. `src/styles/tokens/semantic.css`: intentions, themes, and fluid typography.
4. `src/pages/index.astro`: replace the catalog with your home page; remove its `showcase.css` import and the corresponding file.
5. `public/favicon.svg` and `socialImage` in `src/config/site.ts`; customize per-page metadata through `BaseLayout`. See the [SEO guide](src/components/seo/metadata/README.md).
6. `SITE_URL` in the build environment or in `.env`: enables canonical URLs, the sitemap, and the `WebSite` schema; see `.env.example`. Variables already defined in the environment take precedence. No placeholder domain is injected by default. Define pages to exclude in `src/config/seo.ts`.
7. `src/components/ui/cookie-consent/config.ts`: adapt CookieConsent categories, services, and text to the project.
8. `PUBLIC_GTM_ID` in `.env`: leave empty to disable GTM or enter the project's web container ID. Follow the [GTM README](src/components/integrations/google-tag-manager/README.md) to configure tag consent.
9. Keep the component `*.spec.ts`, Node `*.unit.test.*` and cross-cutting tests for the behaviors you use. Copy, section order and visual arrangement remain free to change; static sections do not need dedicated tests. Follow the [testing policy](docs/testing.md).

Inter is loaded through Astro's Fontsource provider and served from the site; see [the steps below](#adding-a-font-with-fontsource). The monospace font remains a system font. GTM is ready to configure but disabled by default; no real container or analytics property is provided. No CMS or deployment adapter is preconfigured.

## Adding a font with Fontsource

The project uses **variable Inter** as an example with [Astro's Fontsource provider](https://docs.astro.build/en/reference/font-provider-reference/#fontsource). No `@fontsource/*` package is needed: Astro downloads and caches the files during development and builds, then serves them from the site. The first launch and uncached builds therefore require network access to Fontsource and its CDN; visitors make no requests to these services for fonts.

1. Declare the family in `fonts` in `astro.config.mjs`:

   ```js
   import { defineConfig, fontProviders } from 'astro/config';

   export default defineConfig({
     fonts: [
       {
         provider: fontProviders.fontsource(),
         name: 'Inter',
         cssVariable: '--font-inter',
         weights: ['100 900'],
         styles: ['normal', 'italic'],
         subsets: ['latin'],
         fallbacks: ['Aptos', 'Segoe UI', 'sans-serif'],
         display: 'swap',
       },
     ],
   });
   ```

   Add the entry to the existing configuration, preserving its other options. `name` must match the Fontsource catalog. `weights: ['100 900']` requests variable Inter; adapt the range to the chosen family, or provide individual weights for a static font.

2. Import `Font` from `astro:assets` in `src/layouts/base/BaseLayout.astro`, then add it to the `<head>`:

   ```astro
   <Font
     cssVariable="--font-inter"
     preload={[{ style: 'normal', subset: 'latin' }]}
   />
   ```

   The variable must match the one in the configuration. The component generates the `@font-face` rules, CSS variable, and preload links. Here, only the normal Latin style is preloaded; italic loads when used. Reserve preloading for fonts needed for the initial render.

3. Connect the variable to the tokens in `src/styles/tokens/primitive.css`:

   ```css
   :root {
     --font-sans: var(--font-inter);
   }
   ```

   The existing semantic token `--font-body: var(--font-sans)` already applies the font to `body`. Components continue to consume semantic tokens. The variable generated by Astro includes fallback fonts; keep this variable rather than writing `font-family: 'Inter'` directly.

To replace Inter, update the family and its variants in the configuration, then keep the variable name consistent across these three files. To add a second family, create a new entry, a new `<Font />` component, and tokens for its intended use.

## Images and icons

Follow the [image and icon conventions](docs/images-and-icons.md) to choose locations, name files, prepare responsive variants, and define accessible alternatives. The guide provides examples with `Image`, `Picture`, and Astro's native SVG imports, along with rules for loading, cropping, and using remote sources.

## Structure

```text
src/
  components/
    compositions/
      stack/           # Stack.astro, README.md
      grid/            # Grid.astro, README.md
      ...              # One folder per composition
    ui/
      tabs/            # *.astro, tabs.ts, tabs.css, tabs.spec.ts, README.md
      ...              # One folder per component family
    integrations/
      google-tag-manager/ # head component, script, tests, README.md
    seo/
      metadata/        # HTML, Open Graph, Twitter/X, URLs, and tests
      json-ld/         # JsonLd.astro, serialization, tests, README.md
  config/site.ts
  layouts/base/        # BaseLayout.astro, base-layout.css, README.md
  pages/               # public routes
  styles/
    tokens/            # primitive → semantic
    pages/             # catalog-specific styles
    global.css         # layer order and shared imports
    reset.css
    base.css
    compositions.css   # global classes, usable without a component
    utilities.css
docs/architecture.md   # component conventions and contracts
docs/testing.md        # test selection, commands, cadence and CI
scripts/create-project.mjs
tests/fixtures/        # component/form routes injected with TEST_FIXTURES=1
tests/site.spec.ts     # fixture reflow and no-JS contracts
```

## CSS: three token levels

```css
/* primitive.css: the value */
--color-lime-200: oklch(92% 0.16 118);

/* semantic.css: its intention */
--color-accent: var(--color-lime-200);

/* components/ui/button/button.css: its context */
.button {
  --button-background: var(--color-accent);
  background: var(--button-background);
}
```

The primitive level is identified by its file, without a prefix in the names: `--color-lime-200`, `--space-4`, `--radius-1`. Blocks and utilities consume **semantic** tokens, never primitives. Component tokens live on the block root to support differently configured instances and avoid aliases resolved too early on `:root`.

```css
@layer reset, tokens, base, vendor, compositions, blocks, utilities, exceptions;
```

This priority order is an adaptation of CUBE: utilities can override blocks, and `data-*` exceptions come last. CUBE describes responsibilities, not a mandatory layer order. All project styles must belong to a named layer; an unlayered rule takes precedence over normal declarations in every layer.

## Composing an interface

```astro
---
import { Grid, Stack } from '@/components/compositions';
import * as Card from '@/components/ui/card';
---

<Grid style="--grid-min: 18rem; --grid-space: var(--space-xl)">
  <Card.Root>
    <Card.Header>
      <h2>A title</h2>
    </Card.Header>
    <Card.Body>
      <p>Free-form content.</p>
    </Card.Body>
    <Card.Footer>
      <a href="/suite">Continue</a>
    </Card.Footer>
  </Card.Root>
</Grid>

<Stack as="section" style="--stack-space: var(--space-xl)">
  <h2>A section</h2>
  <p>Its content.</p>
</Stack>
```

For page structure, keep `src/pages/*.astro` focused on metadata, content and assembly. Put substantial sections in `src/components/sections/<page>/<section>/`, with their CSS alongside them. Keep one-off copy in the page or its section, not in a centralized content configuration; share data only when genuinely reused. See [Pages and section components](docs/architecture.md#pages-and-section-components) for conventions and a native CSS nesting example.

Each composition renders its own element: there is no generic component with a `kind` prop. Compositions also work directly: `<div class="grid">`. Astro components add no JavaScript and accept `as`, `class`, `style`, and HTML attributes. Each folder contains a README with its API, variables, and examples; see also the [architecture](docs/architecture.md).

Compositions are an exception to component-local CSS: all their classes are defined in [`src/styles/compositions.css`](src/styles/compositions.css), in the `compositions` layer. `BaseLayout` loads them through `global.css`, without needing to import the Astro components. Any other layout must also import `@/styles/global.css`.

```html
<section class="stack" style="--stack-space: var(--space-xl)">
  <h2>A section</h2>
  <div class="grid" style="--grid-min: 18rem">
    <article>First item</article>
    <article>Second item</article>
  </div>
</section>
```

`Stack` arranges blocks with Flexbox and `gap`. `.flow` spaces editorial content with margins while retaining normal flow. The two are complementary; do not apply them to the same container. `Card.Body` and `Accordion.Content` use `.flow`.

Prefer shallow native CSS nesting to group related elements, states and media queries under a component root. CSS stylesheets have a blank line between blocks, with no blank line between declarations, including variables. `npm run format` applies ESLint and Stylelint autofixes, then formats files with Prettier. Errors without an automatic fix still need to be corrected manually.

## CSS compilation

[PostCSS Preset Env](https://github.com/csstools/postcss-plugins/tree/main/plugin-packs/postcss-preset-env) is configured in `postcss.config.mjs`, loaded automatically by Astro/Vite during development and builds. It uses stage `2` and `minimumVendorImplementations: 2` to favor features already implemented by at least two engines. Autoprefixer is included in the preset.

Targets are defined in `.browserslistrc`: the latest two available versions of major desktop and mobile browsers. Adapt this list to each project's needs; it controls CSS transformations, not JavaScript compatibility. CSS variables, cascade layers, and themes continue to work natively on these targets. Component sources stay in their folders; transformations apply to served or built CSS. The generator copies both configuration files into each new project.

## Cookie consent

[CookieConsent](src/components/ui/cookie-consent/README.md) is enabled in `BaseLayout`: a French banner, accept/reject/customize buttons, persistent choices, and access to preferences at the bottom of the page. Analytics and advertising are disabled before consent.

[Google Tag Manager](src/components/integrations/google-tag-manager/README.md) is integrated with Consent Mode v2 in basic mode. `PUBLIC_GTM_ID=` remains empty in `.env.example`. With an ID configured, the container loads only after an optional category is authorized. Defaults and the visitor's choice are set before loading. Changes after startup reload the page to stop active scripts and reapply consent. The GTM README details the **additional checks to configure on container tags**.

Future scripts outside GTM must be explicitly linked to a category; see the CookieConsent README for Astro attributes, stopping services, and removing their cookies. The official CSS is isolated in the `vendor` layer, between `base` and `compositions`.

## SEO and structured data

`BaseLayout` provides titles, descriptions, canonical URLs, Open Graph metadata, and Twitter/X cards. A social image can be defined for the site or per page; it remains absent until a real asset is configured. With `SITE_URL`, the official `@astrojs/sitemap` integration automatically generates XML files for static routes at build time; `robots.txt` advertises their public address.

`src/config/seo.ts` centralizes paths to mark `noindex` and remove from the sitemap, including the 404 page. The [SEO guide](src/components/seo/metadata/README.md) details layout props, URLs, exclusions, and configuration before publication.

The [JsonLd](src/components/seo/json-ld/README.md) component generates Schema.org structured data in the `head` slot of `BaseLayout`. It accepts a typed object or an array converted to `@graph`, adds the context, and escapes data before inserting it into HTML. The home page publishes a `WebSite` schema as soon as `SITE_URL` is set, using information from `src/config/site.ts`. Add page-specific schemas according to their content; the local README includes examples.

## Accessible forms

The [Form](src/components/ui/form/README.md) family provides native `Input`, `Textarea`, `Select`, `Checkbox`, and `Radio` fields, plus `Root`, `Fieldset`, and `ErrorSummary`. The `Field`, `Label`, `Control`, and `Message` primitives also support composition with custom messages based on native validity (`valueMissing`, `typeMismatch`, etc.). A Web Component updates these messages after validation; without JavaScript, the browser retains its constraints and messages. The application configures the action and server-side validation. The `/formulaires/` page, linked from the catalog, and Storybook present both APIs. Tests cover accessible relationships, keyboard navigation, focus, themes, mobile, and operation without JavaScript.

## Checking and building

The [testing policy](docs/testing.md) is the source of truth for selecting checks, their cadence, hooks and path-based CI. Run the smallest affected check during development; documentation-only changes need formatting and local-link checks, not a build or browser.

```sh
npm test                               # Node unit tests; no build or browser
npm run test:dev:run -- tabs.spec.ts    # focused component check against Astro dev
npm run test:browser                   # build fixtures in .test-dist/, then Chromium
npm run verify                         # static checks + units + one production build + site smoke/a11y/SEO
npm run build
npm run preview
```

Install Chromium once with `npx playwright install chromium` when browser checks are needed. `npm run test:ui` opens the fixture project in Playwright's UI. Test routes `/__tests__/components/` and `/__tests__/forms/` are enabled only by `TEST_FIXTURES=1`; production `dist/` remains free of them.

`npm run verify:full` is an optional comprehensive release check (install all browsers with `npx playwright install` first), also run by the weekly/manual release audit. Routine CI selects checks by changed paths; it does not unconditionally run the full suite. Use `npm run quality:plan -- <paths…>` to inspect scopes without executing checks.

Tests protect behavior, not demo copy or page arrangement. See [Accessibility](docs/accessibility.md) for audit coverage and manual review, and [Performance and links](docs/quality-checks.md) for budgets, reports and targeted commands.

### Storybook catalog

Storybook uses the community [Storybook Astro](https://storybook-astro.org/) integration to render the actual `.astro` components. Stories live alongside components. The catalog covers the nine UI entries (`Button`, `LinkButton`, `Card`, `Accordion`, `Tabs`, `Dialog`, `ThemeSelect`, `CookieConsent`, and `Form`) and the eleven layout compositions: **49 stories in 21 files**. Files named `*Story.astro`, such as `DialogStory.astro`, assemble the actual components when an example needs several parts; they are not used by site pages.

```sh
npm run storybook                # catalog at http://127.0.0.1:6006
npm run test:storybook           # assertions and accessibility in Chromium
npm run test:storybook:watch     # rerun stories after changes
npm run build-storybook         # static catalog in storybook-static/
```

The Controls and Docs tabs let you explore props and documentation. Story `play` functions run interaction scenarios, visible in the test panel. The accessibility addon applies the same WCAG A/AA levels as the site tests; a violation fails the story test. Storybook's test panel uses Vitest 4 and Chromium through Playwright. `vitest.config.ts` is reserved for stories; `*.spec.ts` files continue to run with Playwright.

Each composition offers two examples to compare spacing, widths, or ratios. Reduce the preview width to observe wrapping and stacking. `Container` demonstrates a real container query; `Cover` preserves its center child marked in Astro. Additional interactive scenarios cover exclusive accordion opening, theme changes, cookie preferences, and reopening after rejection.

The theme restores the previous preference when its story closes. CookieConsent uses a separate demo cookie per story, reset between examples. Its bot filtering is disabled for tests; script management and removal of other cookies are disabled in the catalog. Since modals are added outside the canvas, their accessibility audit covers the whole document. No GTM container is mounted in these examples.

`GoogleTagManager`, `JsonLd`, and the `ThemeInit` script have no standalone visual example: their initialization, consent and persistence remain covered by focused Playwright tests, with Node unit tests for JSON-LD serialization.

Global styles and tokens are shared with the site. The `.storybook/StoryFrame.astro` decorator loads Inter with the `Font` component and gives the examples a French-language context. The theme follows the browser's light/dark preference. The Storybook integration uses remote font provider URLs, so network access is required to display Inter in this catalog. The Astro site continues to serve its own font files.

During development, Controls rerenders Astro with the new props. In the static catalog, props and slots are fixed at build time; components' JavaScript interactions remain usable. Use `npm run storybook` to change props live.

`npm run verify:full` includes story tests and the catalog build; default verification skips them. Path-based CI selects them for story/catalog-related changes. Build the catalog separately with `npm run build-storybook` when changing its configuration or preparing publication. Component fixture tests retain functional flows and native behavior such as Escape in a modal, with all three browser engines available through `npm run test:full`. The generator copies `.storybook/`, `vitest.config.ts`, and stories into new projects. The `storybook-static/` output remains ignored by Git and source validation tools.

To add an example, create a `*.stories.ts` file in the component folder and describe a state with its `args`. Add a `play` function only when a behavior warrants an assertion, through the component's observable interface. Keep demo data in stories or their Astro compositions.

Import the component's external stylesheets in its story file to include them in browser rendering. For interactive compositions, load the actual behavior module in `beforeEach` with a dynamic import, as in the Tabs and Dialog stories: the static renderer does not collect scripts from nested Astro components. These imports remain catalog-specific and reuse Web Component registration guards.

Limitations observed with this integration version: the build may log `Failed to create the dev server app: transport was disconnected` when closing its internal server, while still completing successfully. The static catalog may also request nested Astro scripts at a development URL that returns 404; the explicit imports above ensure they are actually loaded. Button, Tabs, and Dialog rendering and interactions have been checked in the compiled catalog.

## Decisions and references

- [CUBE CSS](https://cube.fyi/): separate compositions, utilities, blocks, and exceptions.
- [Every Layout](https://every-layout.dev/layouts/): intrinsic compositions. This repository's implementations are original and inspired by the principles; Every Layout's paid code is not included.
- [Astro and Custom Elements](https://docs.astro.build/en/guides/client-side-scripts/#web-components-with-custom-elements): local scripts processed and deduplicated by Astro.
- [MDN — Cascade layers](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@layer) and [light-dark()](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/light-dark).
- [WAI-ARIA — Tabs](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/): manual activation with Enter/Space.

Modern browsers only: PostCSS adds available CSS transformations according to `.browserslistrc`, but does not provide full compatibility with older browsers. Container queries and `<dialog>` remain expected native capabilities. Tests cover the versions supplied by Playwright, not every targeted version. Experimental features are not required for this foundation to work.
