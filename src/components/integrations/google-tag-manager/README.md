# Google Tag Manager

GTM integration with CookieConsent and **Google Consent Mode v2 in basic mode**. `BaseLayout` already includes `GoogleTagManager.astro` at the start of the `<head>`. The component has no visual output or CSS.

## Enabling it in a project

Copy `.env.example` to `.env`, then enter a real **web** container ID:

```dotenv
PUBLIC_GTM_ID=GTM-YOURID
```

The value is **empty by default**: in that case, this integration creates no remote container, `dataLayer` or `gtag` function. The ID is public and embedded in the HTML at build time. Restart the development server or rebuild the site after a change. An invalid format causes rendering/the build to fail. `.env` is neither tracked in version control nor copied by the project generator.

For a custom layout, place `<GoogleTagManager />` at the start of the `<head>` and also include [CookieConsent](../../ui/cookie-consent/README.md) in the document. Do not add a second GTM installation, `gtag.js` or a GTM `noscript` iframe.

## Consent lifecycle

The inline script sets the defaults **synchronously**, before the `head` slot. It preserves any existing `dataLayer`. No Google request is made at this stage.

| CookieConsent choice     | Google signal                                      | Initial value |
| ------------------------ | -------------------------------------------------- | ------------- |
| `analytics`              | `analytics_storage`                                | `denied`      |
| `marketing`              | `ad_storage`, `ad_user_data`, `ad_personalization` | `denied`      |
| No corresponding service | `functionality_storage`, `personalization_storage` | `denied`      |
| Necessary                | `security_storage`                                 | `granted`     |

The three advertising signals follow the same **“Publicité” (Advertising)** choice. The descriptions and this grouping must match the project's actual usage. `ads_data_redaction` is enabled and `url_passthrough` is disabled.

CookieConsent calls `updateGoogleConsent()` on the first choice and on each page with valid consent (`onConsent`), then on changes (`onChange`). An expired value or one from an older revision does not authorize loading.

Once at least one optional category is allowed, the order is: `consent default` → `consent update` → `gtm.js` event → asynchronous container loading. Rejecting all optional categories does not load GTM. No fallback iframe bypasses the choice in no-JavaScript mode.

If GTM has already started, changing categories sends the new state and then **reloads the page**. This removes SDKs from memory and lets newly allowed tags start with the correct state. Consent is saved before reloading; this does not depend on a final event being sent over the network before the page closes. Unsaved interactions on the page may therefore be lost when preferences change. Saving without changes does not reload anything.

## Settings in the GTM container

The site code cannot configure tags in a future container. Before using its ID:

1. Enable **Admin → Container Settings → Enable consent overview**.
2. Under **Advanced Settings → Consent Settings → Additional Consent Checks**, choose **Require additional consent for tag to fire** for optional tags.
3. Require `analytics_storage` for analytics. For advertising tags in this grouped configuration, require `ad_storage`, `ad_user_data` and `ad_personalization`. Apply these checks to third-party and Custom HTML tags as well.
4. Use page triggers suited to the tags (for example **Initialization – All Pages** for the Google tag). Reserve **Consent Initialization** for consent templates; do not place a measurement tag there. This integration already provides the defaults from the site: do not add a second, conflicting configuration in GTM.
5. Check the scenarios with **Preview / Tag Assistant**: reject all, analytics only, advertising only, accept all, a new page and consent withdrawal. Publish the container after validation.

Some Google tags' built-in checks adapt their behavior but may allow cookieless measurement. The **additional checks** above block them from firing when their category is denied, even if another category has allowed the container to load. No custom consent event is required to retrigger tags: a change after loading uses a new page.

GTM is a tag manager; supplying its ID does not create a GA4 property or a Google Ads campaign. Describe only the services actually installed in the banner text and the project's cookie policy.

## Withdrawal and cookies

The CookieConsent configuration deletes common cookie names `_ga`, `_ga_*`, `_gid`, `_gat`, `_gat_*` and `_gcl_*` when their category is withdrawn. Adjust the `autoClear.cookies` lists to the cookies actually used by the tags, including their **domains and paths**. For a cookie set on the parent domain when the site uses a subdomain, explicitly provide `domain` in its entry. Third-party and `HttpOnly` cookies cannot be deleted by this JavaScript code.

## Files and tests

- `GoogleTagManager.astro`: public ID, validation and synchronous initial state.
- `google-tag-manager.ts`: category mapping, updates, one-time loading and reloading on a change.
- `google-tag-manager.spec.ts`: missing ID, rejection, command order, partial consent, navigation, withdrawal, cookie cleanup and no-JavaScript mode.

The browser tests inject a dummy `data-gtm-id` into the delivered HTML and exercise the shipped inline bootstrap and consent lifecycle. Requests to the remote container are intercepted and fulfilled with a local mock that records the queue at load; no real request reaches Google. Run the focused suite with `npm run test:dev:run -- google-tag-manager.spec.ts`, or the built integration suites with `npm run test:browser`. These mocks validate the local integration, not tags in a real container: check those separately with Tag Assistant. See the [testing policy](../../../../docs/testing.md) for cadence.

References: [Basic and advanced Consent Mode](https://developers.google.com/tag-platform/security/concepts/consent-mode), [site installation](https://developers.google.com/tag-platform/security/guides/consent), [GTM tag consent checks](https://support.google.com/tagmanager/answer/10718549), [CookieConsent integration](https://cookieconsent.orestbida.com/advanced/google-consent-mode.html).
