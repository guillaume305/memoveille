# CookieConsent

Local integration of [CookieConsent 3.1](https://cookieconsent.orestbida.com/) through the `vanilla-cookieconsent` package. `BaseLayout` already includes the component on every page, after the footer. The library is served locally, without a CDN.

```astro
---
import CookieConsent from '@/components/ui/cookie-consent/CookieConsent.astro';
---

<!-- Only for a custom layout that does not already include it. -->
<CookieConsent />
```

## Default behavior

The banner appears in French on the first visit. It offers **Tout accepter** (accept all), **Tout refuser** (reject all), and **Personnaliser** (customize), with equal visual weight for accepting and rejecting. The choice is stored in `cc_cookie` for 182 days. The **Gérer les cookies** (manage cookies) button remains available at the bottom of the page to change or withdraw consent.

The `necessary` category is always active. The `analytics` (audience measurement) and `marketing` (advertising) categories are disabled before consent. They control the four Google Consent Mode v2 signals through [Google Tag Manager](../../integrations/google-tag-manager/README.md). `PUBLIC_GTM_ID` remains empty in the boilerplate: no remote service loads until a project configures it. Adapt the categories and their descriptions to the services actually used. Without JavaScript, no banner or inactive button is displayed, and scripts marked as optional remain inert.

`onConsent` forwards the first choice and restores valid choices on subsequent pages; `onChange` forwards changes. Once GTM has started, changing an optional category reloads the page to stop scripts in memory and apply the new choice. Revision `2` requests fresh consent from users of the previous configuration without advertising.

## Files and customization

- [`config.ts`](config.ts): categories, services, French text, retention period, revision, and modal layout.
- [`cookie-consent.ts`](cookie-consent.ts): `<ui-cookie-consent>` Web Component; one-time library initialization and cleanup of the button's event listeners on disconnection.
- [`cookie-consent.css`](cookie-consent.css): official CSS imported into `@layer vendor`, followed by `--cc-*` tokens linked to semantic tokens in `@layer blocks`. Light/dark themes and reduced motion follow the site.
- [`cookie-consent.spec.ts`](cookie-consent.spec.ts): initial display, rejection, persistence, consent withdrawal, conditional scripts, accessibility, mobile, and no-JavaScript behavior.

The library creates its modals in the document's Light DOM. Multiple component mounts share the same initialization. Bots are ignored with `hideFromBots`; this component's tests disable the `navigator.webdriver` signal to exercise a real visitor's journey.

The axe WCAG 2.2 AA audits of the banner and preferences have the `@a11y` tag, use `tests/helpers/accessibility.ts`, and wait for the fade to finish before measuring contrast. They follow the routine/release profiles in the [testing policy](../../../../docs/testing.md). Run `npm run test:dev:run -- cookie-consent.spec.ts` or `npm run test:browser`; these focused audits are separate from production-only `test:a11y`.

The local CSS increases the switches' clickable height to at least 24 px: the library's 23 px height is insufficient in this layout under WCAG criterion 2.5.8.

## Adding an optional service

Adapt the categories and their descriptions to the services actually used. Add a link to the project's policy in `consentModal.footer` when one exists. Increment `revision` if a change requires a new choice.

An optional script must be explicitly linked to its category. In Astro, use `is:inline` to preserve the attributes CookieConsent needs to interpret:

```astro
<!-- Replace this path with the project's actual script. -->
<script
  is:inline
  type="text/plain"
  data-category="analytics"
  data-src="/scripts/analytics.js"
></script>
```

This script is activated only after `analytics` is allowed. Ordinary scripts, pixels, and iframes are not automatically blocked. The banner does not add controls to undeclared integrations.

To withdraw a service that has already started, configure its shutdown through `services.<name>.onReject` and its exact cookie names in `services.<name>.cookies` or `<category>.autoClear.cookies` (where `<name>` and `<category>` stand for the service name and category). The initial lists cover common Google names; adapt the domains, paths, and cookies to the installed services. Deleting a cookie is not enough to stop an SDK in memory. For a service outside GTM that must be reactivated multiple times without reloading, prefer `onAccept`/`onReject` callbacks over script tags, which are activated at most once.

References: [configuration](https://cookieconsent.orestbida.com/reference/configuration-reference.html), [conditional scripts](https://cookieconsent.orestbida.com/advanced/manage-scripts.html), [CSS customization](https://cookieconsent.orestbida.com/advanced/ui-customization.html).

## Storybook

[`cookie-consent.stories.ts`](cookie-consent.stories.ts) shows the first visit, preferences, and reopening after rejection. The examples use the project's real component, configuration, and styles. A separate demonstration cookie for each story isolates consent; it is cleared during cleanup. Bot filtering is disabled for automated Chromium, and script management and deletion of other cookies are disabled only in Storybook. No GTM container is mounted. Assertions and the axe audit include modals added to `body`, outside the canvas.
