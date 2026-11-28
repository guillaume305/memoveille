# Performance and links

```sh
npx playwright install chromium  # once; the audits reuse this browser
npm run test:links
npm run test:perf
```

These targeted commands build the production site before auditing it; default `npm run verify` does not include them. Path-based CI runs links when site checks are selected, and performance when the relevant configuration changes. `npm run verify:full` includes both in the optional comprehensive check used by weekly/manual release audits, reusing its production build through `test:links:built` and `test:perf:built`. Running a `:built` variant directly requires an up-to-date `dist/`; component and SEO fixture builds use the separate `.test-dist/`. No already running server is reused. See the [testing policy](testing.md) for check selection and cadence.

## Built-site links

[`playwright.links.config.ts`](../playwright.links.config.ts) starts Astro Preview on reserved port `4324`, with a single Chromium worker. [`tests/links/site.spec.ts`](../tests/links/site.spec.ts) recursively discovers all HTML files in `dist/`, including pages with no incoming links and the 404 page. New static pages are therefore included automatically. The output folder and routes assume the current Astro settings (`dist/`, no `base` prefix); adapt discovery and the local origin if these settings change.

The checker analyzes the delivered HTML without executing its scripts. It checks:

- `<a href>` and `<area href>` links that are relative, locally absolute or on the origin configured by `SITE_URL`. Links to the production domain are redirected to the local server. `.env` is loaded as in the Astro configuration, without replacing variables already present.
- HTTP responses, with a limit of ten redirects and loop detection. Targets are cached by URL, including query parameters. A network or HTTP error fails the check. A 404 response is allowed only when analyzing `/404.html` and its links to itself.
- Link fragments targeting an HTML document: IDs, legacy named anchors, encoded characters, same-page and cross-page anchors. `#top`, empty fragments and `:~:text=` text directives receive their native handling; PDF and SVG fragments are not interpreted as HTML IDs.
- HTML resources with `href` on `<link>`, `src` on `<script>`, `<img>`, `<source>`, `<video>`, `<audio>` and `<iframe>`, `poster` on `<video>` and `data` on `<object>`.

External HTTP(S) URLs, including external redirect destinations, are listed in the report without network requests. Protocols such as `mailto:`, `tel:` and `data:` are ignored. This check does not validate links in Markdown documentation, external destinations, `srcset`, URLs within stylesheets or links added only by JavaScript. Component tests remain responsible for their interactive states.

A failure identifies the source page, reference and cause. The `links.json` report is attached to results in `quality-results/links/` and available locally after the audit. When site checks are selected, CI collects it in the `site-results` artifact. To view it in the Playwright interface:

```sh
npm run test:links -- --reporter=html
npx playwright show-report
```

The HTTP fixtures in [`tests/links/check-links.spec.ts`](../tests/links/check-links.spec.ts) also verify that broken links, missing anchors and faulty redirects are actually reported. This suite is isolated from development tests, which do not need a build.

## Performance budgets

[`playwright.performance.config.ts`](../playwright.performance.config.ts) starts Astro Preview on reserved port `4325`. [`tests/performance/config.ts`](../tests/performance/config.ts) defines the pages and budgets for three mobile Lighthouse audits with simulated throttling. Each assertion uses the median of the three values. The Chromium installed by Playwright is used; `CHROME_PATH` allows choosing another executable. `lighthouse` provides measurements and reports; `chrome-launcher` opens and closes the browser that produces them. These two dependencies are used only for development checks.

| Metric                      | Blocking threshold |
| --------------------------- | ------------------ |
| Performance score           | ≥ 90/100           |
| Largest Contentful Paint    | ≤ 2,500 ms         |
| Cumulative Layout Shift     | ≤ 0.1              |
| Total Blocking Time         | ≤ 200 ms           |
| Transferred JavaScript      | ≤ 100,000 bytes    |
| Transferred stylesheets     | ≤ 100,000 bytes    |
| Total transferred resources | ≤ 500,000 bytes    |

Resource budgets are expressed in transferred bytes as measured by Lighthouse. They cover the initial load; scenarios after consent or interaction require their own audits. TBT is a lab metric and does not replace INP from real visitors. The local static server does not reproduce the caches, CDN or latency of the final hosting environment.

The home page is the initial representative page. Add new page families to `routes` in the budget configuration, for example `/contact/` or `/articles/exemple/`. Routes use the local server. Exclude error pages from performance measurements. Revise budgets according to the intended content, documenting the reason for a change rather than raising a threshold after each regression.

Each run attaches its HTML and JSON reports in `quality-results/performance/`. `performance-summary.json` contains individual measurements, medians and budgets. A missing measurement, Lighthouse error or exceeded budget fails the test; all budget overruns are displayed. Reports are retained locally even if an assertion fails. When performance is selected in CI, its reports are collected in the `site-results` artifact for 7 days; weekly/manual release audits also retain available reports. They remain local; no publishing to an external Lighthouse service is configured. `quality-results/` is ignored by Git and source validation tools. It is separate from `test-results/` so a new run of the site tests does not delete previous audits.

References: [Lighthouse Node API](https://github.com/GoogleChrome/lighthouse/blob/main/docs/readme.md#using-programmatically), [Playwright HTTP requests](https://playwright.dev/docs/api/class-apirequestcontext).
