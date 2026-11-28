# JsonLd

Generates a `<script type="application/ld+json">` tag containing [Schema.org](https://schema.org/) structured data. Rendering takes place at build time or on the server: no JavaScript to run in the browser, no hydration and no CSS.

## Usage

```astro
---
import BaseLayout from '@/layouts/base/BaseLayout.astro';
import JsonLd from '@/components/seo/json-ld/JsonLd.astro';
import type { WebPage } from 'schema-dts';

const pageSchema = {
  '@type': 'WebPage',
  name: 'About',
  description: 'Meet our team.',
  ...(Astro.site && {
    url: new URL(Astro.url.pathname, Astro.site).href,
  }),
} satisfies WebPage;
---

<BaseLayout title="About" description="Meet our team.">
  <JsonLd slot="head" data={pageSchema} />
  <h1>About</h1>
  <p>Meet our team.</p>
</BaseLayout>
```

The component adds `"@context": "https://schema.org"`. The types from `schema-dts` provide autocompletion for `WebSite`, `WebPage`, `Article`, `Organization`, `LocalBusiness`, `Product`, `BreadcrumbList`, etc. Use `satisfies` to check properties without losing the object's precise type.

## API

| Property | Type                                    | Purpose                                                                |
| -------- | --------------------------------------- | ---------------------------------------------------------------------- |
| `data`   | `JsonLdNode` or `readonly JsonLdNode[]` | Schema.org object or list of objects. Required.                        |
| `id`     | `string`                                | Optional HTML identifier for the tag. Separate from an entity's `@id`. |

`JsonLdNode` retains the object variants of Schema.org's `Thing` type. An array produces an `@graph` document with a shared context. An empty array produces no tag. Supply objects, not an already serialized JSON string. The component manages the context.

```astro
---
import JsonLd from '@/components/seo/json-ld/JsonLd.astro';
import type { Thing } from 'schema-dts';

// Example URLs and content: replace with those of the actual page.
const graph = [
  {
    '@type': 'WebPage',
    '@id': 'https://example.test/a-propos/#page',
    url: 'https://example.test/a-propos/',
    name: 'About',
    breadcrumb: { '@id': 'https://example.test/a-propos/#breadcrumb' },
  },
  {
    '@type': 'BreadcrumbList',
    '@id': 'https://example.test/a-propos/#breadcrumb',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: 'https://example.test/',
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'About',
        item: 'https://example.test/a-propos/',
      },
    ],
  },
] satisfies readonly Thing[];
---

<JsonLd data={graph} />
```

In `BaseLayout`, place this example in the `head` slot. If multiple elements populate this slot, use `<Fragment slot="head">…</Fragment>`. The component does not automatically create identifiers or deduplicate entities: reuse stable `@id` values and avoid conflicting descriptions of the same object.

## Boilerplate integration

The home page includes a `WebSite` schema based on `src/config/site.ts` **only when `SITE_URL` is configured**. Set the real origin in `.env` or the build environment, then restart/rebuild the site. No development or fictitious domain is generated automatically. The 404 page does not include this schema.

The `WebSite` schema belongs on the home page; internal pages add data that matches their content. The layout therefore does not automatically duplicate the same schema on every page. When replacing the demo page, keep or adapt this integration.

The data must describe the page's content: supply real absolute URLs, authors, dates, prices or business details as appropriate for the chosen type. TypeScript types do not validate external CMS data at runtime or the properties required for each Google rich result. Check the final HTML with the [Schema.org validator](https://validator.schema.org/) and the [Rich Results Test](https://search.google.com/test/rich-results) for types supported by Google.

## Serialization and files

- `JsonLd.astro`: API and HTML tag with `is:inline` to preserve the data block.
- `json-ld.ts`: types and server-side serialization. Characters that could close the tag are escaped as JSON Unicode sequences; the original values are preserved when the JSON is parsed.
- [`json-ld.unit.test.ts`](json-ld.unit.test.ts): Node tests for objects, graphs and secure serialization, run with `npm run test:unit -- json-ld`.
- [`json-ld.spec.ts`](json-ld.spec.ts): browser injection regression, no-JavaScript mode and page integration. See the [testing policy](../../../../docs/testing.md) for browser and SEO check selection.

The result of `serializeJsonLd()` can be used with `set:html` here because it escapes characters including `<`, preventing text such as `</script>` from prematurely closing the tag. Do not replace this step with direct injection of CMS content. Circular structures or other values incompatible with JSON cause serialization to fail and must be corrected at the source.

References: [Google structured data](https://developers.google.com/search/docs/appearance/structured-data/intro-structured-data), [WebSite schema and site names](https://developers.google.com/search/docs/appearance/site-names), [schema-dts types](https://github.com/google/schema-dts).
