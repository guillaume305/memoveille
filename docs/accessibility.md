# Accessibility — WCAG 2.2 AA

```sh
npx playwright install chromium  # once
npm run test:a11y
```

This command builds the production site, then runs its tests tagged `@a11y` in Chromium; these checks are also included in `npm run verify`. Component-state audits run separately with the affected fixture suites (`npm run test:dev:run -- <file.spec.ts>` or `npm run test:browser`), not with `test:a11y`. `npm test` runs Node unit tests only. CI selects checks by changed paths; see the [testing policy](testing.md) for cadence and release checks. A violation confirmed by axe fails the test.

## Automated coverage

- Production suite: home page, 404 page and `/formulaires/` demo, plus the skip link to the main content.
- Component suites: open dialog, each tab panel, each expanded accordion item, and CookieConsent banner/preferences; consent tests simulate a visitor to avoid the library's bot filtering.
- Native interaction checks: keyboard navigation through tabs and accordions, dialog focus, Escape and focus return.
- Fixture reflow at 320 px and no-JavaScript component fallbacks in `tests/site.spec.ts`; form suites also cover their no-JavaScript behavior.

Routine axe audits use two profiles: desktop/light (1280 px) and mobile/dark (320 px). Release audits with `PLAYWRIGHT_FULL=1`, including `npm run verify:full`, cover all four theme/viewport combinations. Axe runs only in Chromium; `npm run test:full` checks native component keyboard/focus contracts in Chromium, Firefox and WebKit (install all browsers first).

The [`tests/helpers/accessibility.ts`](../tests/helpers/accessibility.ts) helper configures axe with `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa` and `wcag22aa`. Tags are cumulative: `wcag22aa` alone selects only the additions in that version, including the minimum target size rule. No rules or elements are excluded from audits.

Audits evaluate the page in its displayed state. They wait for components to open; for CookieConsent, they also wait for the fade to finish before measuring contrast.

The [Form](../src/components/ui/form/README.md) family also checks label, help and error associations, summary links and focus, native keyboard behavior, disabled groups, read-only fields, validation, resets, independent instances and operation without JavaScript. The composable primitives also cover messages based on native validity, updates after corrections, focus on the first invalid field, canceled resets, reconnections and nested fields. Filled states and states with static or dynamic errors use the same routine/release profiles, with no horizontal overflow.

## Adding a page or component

Add the route to `routes` in [`tests/accessibility.spec.ts`](../tests/accessibility.spec.ts). For pages from a CMS or dynamic routes, provide representative content, including long headings, images, links and forms.

Keep component-specific tests in the component's directory, using stable compositions in [`tests/fixtures/`](../tests/fixtures/) through `/__tests__/components/` or `/__tests__/forms/`. These routes exist only with `TEST_FIXTURES=1`; `build:test` emits `.test-dist/` without adding them to production `dist/`. The development test server also enables them. Removing the public forms demo must not remove its fixture contracts; update the representative production routes instead. Use the `@a11y` tag, import `accessibilityProfiles` and `expectAccessible` from the shared helper, then reveal the content to test before the audit. The Dialog, Tabs, Accordion and CookieConsent tests provide examples.

Cover distinct interactive states and risks: form errors, expanded menus, notifications, loading, etc. Reuse representative coverage for sections with the same structure rather than multiplying audits for every static section or copy change. Auditing the initial page does not check hidden content. Tests protect accessibility and behavior, not exact wording or page arrangement.

## Images and icons

Follow the [image and icon conventions](images-and-icons.md#accessible-names) for text alternatives, decorative or informative SVGs and controls without visible text. During audits, manually check that the name accurately describes the information or action; the presence of an attribute alone does not guarantee its relevance.

## Results and manual checks

If axe detects a violation or an indeterminate result (`incomplete`), its JSON report is attached to the Playwright result. The affected selectors, explanations and rule links help identify the problem. Indeterminate results require review; they are considered neither passes nor confirmed violations. CI retains available reports in the `site-results` and `component-results` artifacts for the selected jobs.

To view attachments in a local HTML report:

```sh
npm run test:a11y -- --reporter=html
npx playwright show-report
```

A green suite means no violations were detected in the pages, states and browsers tested; it does not certify full WCAG 2.2 AA compliance. Complete the evaluation on the final content using a keyboard and screen reader, with 200%/400% zoom and increased text spacing. In particular, check focus order and visibility, that no control is entirely obscured by a banner or fixed element, that alternatives and labels are meaningful, and errors and authentication if the project includes them.

References: [Playwright accessibility testing](https://playwright.dev/docs/accessibility-testing), [axe tags](https://www.deque.com/axe/core-documentation/api-documentation/), [minimum target size — WCAG 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), [focus not obscured — WCAG 2.4.11](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html).
