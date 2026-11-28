# Boilerplate conventions

## Responsibilities

- **Base**: semantic HTML, typography, links, focus and form controls.
- **Composition**: spatial relationships; no product-specific visual identity.
- **Utility**: a single responsibility, such as `text-muted`, `gap-l`, `measure`.
- **Block**: component styles, local tokens and selectors scoped to that component.
- **Exception**: an explicit variant or state through `data-variant`, `aria-selected`, etc.

The reset is intentionally short. Its only `!important` preserves the HTML contract of `hidden` against `display` utilities. Base selectors use `:where()` to limit specificity.

Use logical properties (`margin-inline`, `padding-block`, `inline-size`), fluid values with `clamp()`, and native CSS capabilities. Prefer relative sizes; add a breakpoint when the content requires it. Animations must respect `prefers-reduced-motion` and use duration tokens.

A component's CSS, optional script, dedicated tests and README live in its folder. The parts of a compound component share this folder. Cross-cutting tests stay in `tests/`: `site.spec.ts` checks fixture reflow/no-JS contracts, while `smoke.spec.ts`, `accessibility.spec.ts` and `seo.spec.ts` check the production site. Block stylesheets are imported by their root component and wrapped in `@layer blocks` / `@layer exceptions`. Avoid unlayered Astro styles. The shared layout loads `global.css` on every page.

Compositions are the exception: their CSS is global and centralized in `src/styles/compositions.css`, in the `compositions` layer. The classes can be used on HTML without importing an Astro component.

Separate CSS blocks with a blank line. Declarations within a block stay consecutive, with no blank lines, including custom properties. Stylelint checks this rule, and `npm run format` fixes it.

ESLint checks JavaScript, Astro components and TypeScript through `eslint.config.mjs`. `.ts` files, including tests, use `recommendedTypeChecked` and the TypeScript project service. `.astro` components and their virtual scripts use the recommended rules without type-aware analysis; `astro check` checks Astro types. Node scripts and browser scripts have their environments declared. Prettier remains responsible for formatting, with `eslint-config-prettier` as the final configuration. `npm run lint` checks JavaScript/Astro/TypeScript, then CSS; `npm run format` applies ESLint and Stylelint autofixes before Prettier.

`postcss.config.mjs` applies PostCSS Preset Env through Astro/Vite, with stage `2` and `minimumVendorImplementations: 2`. `.browserslistrc` defines the modern targets used by the preset and its built-in Autoprefixer. Do not add a second Autoprefixer. Transformations run during compilation, without moving component styles or rewriting their sources. The current targets retain native CSS variables and layers; reassess the transformations and check rendering if this list changes.

## Pages and section components

A page assembles its layout, metadata and focused section components. Put substantial sections in `src/components/sections/<page>/<section>/` with PascalCase Astro files and neighboring CSS imported by the section. Keep each section understandable on its own; small markup fragments do not need separate components. Shared UI primitives remain in `components/ui/`, and layout compositions remain in `components/compositions/`.

Keep one-off copy in the page (passed through slots or local props) or directly in its section component. Local arrays are useful for repeated cards or list items within that section. Extract shared data only when it is reused across pages or represents a site-wide setting; a centralized content configuration is not the default for a landing page.

Prefer shallow native CSS nesting inside the section or component root, with explicit selectors and usually one or two levels. Group related states and media queries near the declarations they affect, while keeping all rules in named layers:

```css
@layer blocks {
  .hero {
    padding-block: var(--space-2xl);

    & .hero__title {
      max-inline-size: 18ch;
    }

    & .hero__link {
      color: var(--color-accent);

      &:hover {
        text-decoration: underline;
      }
    }
  }
}
```

## Primitive → semantic → component

`primitive.css` holds raw values; names do not carry a prefix for this level: `--color-lime-200`, `--space-4`, `--radius-1`. Semantic names describe intent (`--color-accent`, `--space-m`, `--radius-s`).

Changing a primitive affects all its semantic uses. Changing a semantic token adjusts a role. Changing a component token stays local:

```astro
<Card.Root style="--card-padding: var(--space-2xl); --card-radius: 0">
  <!-- Content -->
</Card.Root>
```

Semantic colors use `light-dark()`. The system theme works without JavaScript; `data-theme="light|dark"` on `<html>` enforces a choice. `ThemeInit` restores the preference before rendering; `ui-theme` synchronizes selectors and storage across browser tabs. The `system` choice removes the override. Unavailable storage does not prevent changing the theme on the page.

Add tokens for real needs. Do not generate hundreds of speculative utilities. A new token level does not require a new stylesheet: component tokens sit alongside the rules that use them.

## Compositions

| Component / class          | Public variables                                             | Structure                                                                           |
| -------------------------- | ------------------------------------------------------------ | ----------------------------------------------------------------------------------- |
| `Stack` / `.stack`         | `--stack-space`                                              | Children stacked with `gap`                                                         |
| `Cluster` / `.cluster`     | `--cluster-space`, `--cluster-align`, `--cluster-justify`    | Wrapping children                                                                   |
| `Center` / `.center`       | `--center-max`, `--center-gutter`                            | Maximum width + margins and gutters                                                 |
| `Box` / `.box`             | `--box-padding`                                              | Container with a border and padding                                                 |
| `Grid` / `.grid`           | `--grid-min`, `--grid-space`                                 | Intrinsic columns                                                                   |
| `Sidebar` / `.sidebar`     | `--sidebar-size`, `--sidebar-content-min`, `--sidebar-space` | Exactly two children; the first is the sidebar                                      |
| `Switcher` / `.switcher`   | `--switcher-threshold`, `--switcher-space`                   | All children switch from columns to a stack                                         |
| `Cover` / `.cover`         | `--cover-min`, `--cover-padding`                             | Mark the central child with `data-cover-center`                                     |
| `Frame` / `.frame`         | `--frame-ratio`                                              | Image or video with `object-fit: cover`                                             |
| `Reel` / `.reel`           | `--reel-item-size`, `--reel-space`                           | Horizontal scrolling; provide `tabindex="0"`, an accessible role and name if needed |
| `Container` / `.container` | —                                                            | Container named `layout`, inline axis                                               |

Each composition has its Astro component and README in `src/components/compositions/<name>/`. Shared CSS is defined in `src/styles/compositions.css`. `types.ts` shares only HTML attributes; there is no longer a generic component with a `kind` prop.

```astro
---
import { Stack } from '@/components/compositions';
---

<Stack as="ul" role="list" style="--stack-space: var(--space-m)">
  <li>First item</li>
  <li>Second item</li>
</Stack>
```

Children must comply with the HTML rules for the chosen element. Components simply apply the global classes and do not import any CSS. `BaseLayout` loads `src/styles/global.css`, which imports the tokens, base styles and `compositions.css` for every page. Any other layout must also import `@/styles/global.css`, whether compositions are used as components or directly as classes:

```html
<ul class="stack" role="list" style="--stack-space: var(--space-m)">
  <li>First item</li>
  <li>Second item</li>
</ul>
```

### Stack and flow

`Stack` uses `display: flex`, `flex-direction: column` and `gap` to arrange interface blocks. `.flow` adds a margin before elements that follow another child, without changing their layout mode. It suits editorial content, Markdown and lists within `Card.Body` or `Accordion.Content`.

Keeping both addresses these distinct needs. Do not combine them on the same element: margins and `gap` add up. `.flow` is configured with `--flow-space`, `Stack` with `--stack-space`.

```css
@layer blocks {
  @container layout (inline-size > 35rem) {
    .product-summary {
      display: grid;
      grid-template-columns: 1fr 2fr;
    }
  }
}
```

A container query targets the container's **descendants**, not the container itself.

## Images and icons

The [image and icon conventions](images-and-icons.md) define media organization, Astro imports, loading and SVG accessibility. Media styles stay in the layers and folders of the blocks that display them; Frame retains its role as a cropping composition.

## Compound components

Import a namespace: `import * as Card from '@/components/ui/card'`. Each family has a local README: [Button](../src/components/ui/button/README.md), [Card](../src/components/ui/card/README.md), [Accordion](../src/components/ui/accordion/README.md), [Tabs](../src/components/ui/tabs/README.md), [Dialog](../src/components/ui/dialog/README.md), [Theme](../src/components/ui/theme/README.md), [CookieConsent](../src/components/ui/cookie-consent/README.md). Parts are composed through standard Astro slots. There is no React context or implicit provider. HTML attribute types are preserved. The author chooses heading levels to suit the page.

**Card**: `Root`, `Header`, `Body`, `Footer`. `Root` produces an `<article>` and accepts `variant="default|accent"`. An action button remains a `<Button>`; a navigation link uses `<LinkButton href="…">`.

**Accordion**: `Root`, `Item`, `Trigger`, `Content`. `Item` is a `<details>`, with `Trigger` as its first child `<summary>`. No script is needed. Give items in a group the same `name` for exclusive opening; use a different name for each group. Without `details[name]` support, items remain usable but are not exclusive.

### Form

The [Form](../src/components/ui/form/README.md) family provides `Root`, `Input`, `Textarea`, `Select`, `Checkbox`, `Radio`, `Fieldset` and `ErrorSummary`. Fields associate their label, help and error using an explicit unique ID. HTML attributes remain native, and supplied ARIA descriptions are preserved. Groups use `fieldset`/`legend`; summary links target the controls. Ready-to-use fields remain script-free. The `Field`, `Label`, `Control` and `Message` primitives add Radix-inspired composition: `Label for` and `Control id` are explicit in the rendered output, then the `ui-form-field` Web Component displays messages matching native validity states. It handles their ARIA associations, corrections, focus after failure and resets. Without JavaScript, browser validation remains active. No submission handling or business-rule validator is included; the application provides server errors.

### Tabs

```astro
---
import * as Tabs from '@/components/ui/tabs';
---

<Tabs.Root defaultPanel="product-overview">
  <Tabs.List label="Product information">
    <Tabs.Trigger panel="product-overview">Overview</Tabs.Trigger>
    <Tabs.Trigger panel="product-details">Details</Tabs.Trigger>
  </Tabs.List>
  <Tabs.Panel id="product-overview">
    <h2>Overview</h2>
  </Tabs.Panel>
  <Tabs.Panel id="product-details">
    <h2>Details</h2>
  </Tabs.Panel>
</Tabs.Root>
```

Identifiers are **unique across the page**, with no spaces. One Trigger for each Panel and one List per Root. Without JS: anchor links and visible sections. With JS: ARIA roles and relationships, one visible panel, roving tabindex. Left/right arrows move focus (respecting RTL), Home/End move to the ends, Enter/Space activate. Activation is manual. Direct links and fragment changes targeting a panel reveal it. Nested groups remain independent.

The `ui:tab-change` event bubbles from `ui-tabs`, with `event.detail.panel` (the active ID). `data-active-panel` exposes state for inspection; it is not a write API. Child structure is established on connection: reconnect the root after a structural change, or explicitly extend the component for this need.

### Dialog

```astro
---
import * as Dialog from '@/components/ui/dialog';
---

<Dialog.Root>
  <Dialog.Trigger dialog="contact-dialog">Contact the team</Dialog.Trigger>
  <Dialog.Content id="contact-dialog" labelledby="contact-title">
    <div class="stack">
      <Dialog.Title id="contact-title">Contact</Dialog.Title>
      <p>Your content.</p>
      <Dialog.Close>Close</Dialog.Close>
    </div>
  </Dialog.Content>
</Dialog.Root>
```

One Content per Root, placed directly inside the root. Triggers point to its ID. `labelledby` must reference an existing heading; IDs must remain unique. Without JS: open inline content and an anchor link; the close button is hidden. With JS: `showModal()`, top layer, inert background, native Escape handling and focus restored to the trigger link. The `ui:dialog-open` and `ui:dialog-close` events bubble; the latter provides `detail.returnValue`.

Light DOM lets the cascade and utilities work within components. Shadow DOM could serve a widget that needs to isolate its styles; it would then require a documented `::part` / token API. Purely structural HTML elements are not wrapped in custom elements without behavior.

Definitions are guarded by `customElements.get()`. Each instance uses an `AbortController`, cleaned up on disconnection. Behavior modules that access the DOM are imported only in Astro component scripts: never in frontmatter executed at build time. Server utilities, such as JSON-LD serialization, may be imported in frontmatter. No `client:*` is required. Navigation is handled by the browser; an Astro client router is neither configured nor covered by this base.

## SEO and structured data

`BaseLayout` delegates its metadata to [Metadata](../src/components/seo/metadata/README.md). The component renders HTML, Open Graph and Twitter/X tags at build time. Public URLs use `SITE_URL`, never the request origin. The social image is optional and configurable per site or per page; the layout props form the customization API.

`src/config/seo.ts` shares indexing exclusions between the component and the filter for the official `@astrojs/sitemap` integration. The integration discovers static routes at build time when `SITE_URL` exists. The `src/pages/robots.txt.ts` endpoint generates a static text file that allows crawling and advertises the configured sitemap. The integration does not read `noindex` tags on their own: also register these paths in the exclusion list.

[JsonLd](../src/components/seo/json-ld/README.md) lives in `components/seo/json-ld/`, with its serialization and tests. It renders only an `application/ld+json` block at build time or on the server. `schema-dts` provides types through `type` imports, with no client code. An object receives the Schema.org context; an array becomes an `@graph`. Serialization escapes HTML delimiters before `set:html` is used.

Each page declares its data in the layout's `head` slot. The home page includes `WebSite` if `SITE_URL` is set; no business schema or fictitious domain is inferred from the boilerplate. Keep data consistent with the displayed content and check it with the appropriate validators.

## CookieConsent

The shared layout initializes the `cookie-consent` component on every page. Its third-party CSS is isolated in `@layer vendor`, after `base` and before compositions; local `--cc-*` tokens are declared in `blocks`. This layer prevents a dependency's unlayered rules from overriding the project's styles.

The banner uses opt-in consent. Optional integrations must use the library's conditional scripts or callbacks; the banner's presence alone does not intercept ordinary scripts. See the [local README](../src/components/ui/cookie-consent/README.md) to add a service.

The [Google Tag Manager](../src/components/integrations/google-tag-manager/README.md) integration lives in `components/integrations/google-tag-manager/`, with its script, tests and documentation. The Astro component sets consent defaults synchronously in the `<head>`; CookieConsent callbacks pass on the approved categories. The container loads only after optional consent. A change after startup reloads the document to stop scripts in memory. The project makes no connection to Google while `PUBLIC_GTM_ID` is empty. Every future container must configure its tags with the additional consent checks described in the README.

## Test boundaries

Node unit tests (`*.unit.test.ts` / `*.unit.test.mjs`) cover pure logic and internal contracts; `npm test` runs only this layer. Browser tests use real Astro compositions from `tests/fixtures/`. The conditional integration in `astro.config.mjs` injects `tests/fixtures/Route.astro` to expose `/__tests__/components/` and `/__tests__/forms/` only when `TEST_FIXTURES=1`. `build:test` enables them and writes `.test-dist/`, served by the component preview; the development test server enables the same fixtures without a build. Keep fixture content local and stable, independent of the replaceable public catalog. The public forms demo reuses its example composition; removing that route requires updating representative production accessibility coverage, not removing form contracts.

Production `dist/` contains no fixture routes. `npm run verify` combines static checks and Node units with one production build and site smoke/accessibility/SEO checks; component/integration suites are selected separately. Dual-origin SEO builds also use `.test-dist/` so they cannot overwrite deployable output. For cadence and release coverage, follow the [testing policy](testing.md) rather than treating every suite as a routine gate.

## Deliberate limitations

- Themes and interactive behavior require a modern browser; PostCSS provides CSS transformations, without browser-side JavaScript polyfills.
- The SEO foundation generates metadata and the sitemap; supply the domain, social image, exclusions and schemas for the project's actual content. Adapt robots rules and hosting to the deployment environments.
- For SSR or specific hosting requirements, add the appropriate Astro adapter.
- Tests protect behavior and accessibility, not demo copy or page arrangement. Keep checks proportional to the change; the [testing policy](testing.md) defines check selection, commands, cadence, hooks and path-based CI.
- Automated axe checks do not certify accessibility: check keyboard use, zoom and screen readers on the final content.
