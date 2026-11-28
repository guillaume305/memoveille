# BaseLayout

The site's shared HTML document. It loads `global.css`, the local skip-link styles in [`base-layout.css`](base-layout.css) and the `ThemeInit` script in the `<head>`. It also includes [CookieConsent](../../components/ui/cookie-consent/README.md) after the footer to display the banner and keep the preferences button accessible.

The `Font` component from `astro:assets` exposes the `--font-inter` variable configured with the Fontsource provider in `astro.config.mjs`. It preloads the normal Latin style of variable Inter; italics remain available on demand. The `--font-sans` and then `--font-body` tokens apply this font to the site. See [the guide to adding a font](../../../README.md#adding-a-font-with-fontsource).

[GoogleTagManager](../../components/integrations/google-tag-manager/README.md) appears at the start of the `<head>` to set consent before other scripts. It remains disabled while `PUBLIC_GTM_ID` is empty. Container loading then waits for valid optional consent from CookieConsent.

```astro
---
import BaseLayout from '@/layouts/base/BaseLayout.astro';
---

<BaseLayout title="About" description="Meet our team.">
  <header slot="header">Navigation</header>
  <h1>About</h1>
  <p>The main content.</p>
  <footer slot="footer">Footer</footer>
</BaseLayout>
```

## API

Keep the `global.css` import before component imports: it establishes the CSS layer order before component and third-party library styles.

`title` is required. `description` and `lang` default to the values in `src/config/site.ts`. `canonical`, `image`, `locale` and `ogType` let you customize a page's metadata. `image={null}` removes the default social image. `noindex` defaults to `false`; pages excluded in `src/config/seo.ts` are also automatically marked `noindex`. These pages publish neither a canonical URL nor `og:url`.

`SITE_URL` defines the public origin for canonical links and enables the sitemap at build time. See [SEO metadata](../../components/seo/metadata/README.md) for the full API, images, indexing exclusions and `robots.txt`.

The default slot goes inside `<main id="main">`. The named `header`, `footer` and `head` slots let you extend the document. Do not add a second `<main>` or reuse its ID. The “Aller au contenu” (Skip to content) link appears on keyboard focus.

Insert the [JsonLd](../../components/seo/json-ld/README.md) component with `<JsonLd slot="head" data={schema} />` to publish a page's structured data. The home page's `WebSite` schema is declared in `src/pages/index.astro` when `SITE_URL` is set.

The layout delegates HTML, Open Graph and Twitter/X metadata to `Metadata.astro`. The `head` slot extends these tags without duplicating them. Production smoke, accessibility/skip-link and SEO checks are in `tests/smoke.spec.ts`, `tests/accessibility.spec.ts` and `tests/seo.spec.ts`, included in `npm run verify`. `tests/site.spec.ts` covers component fixture reflow and no-JavaScript fallbacks, not the public catalog layout. See the [testing policy](../../../docs/testing.md) for check selection and cadence.
