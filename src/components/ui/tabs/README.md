# Tabs

Tabs in Light DOM, enhanced by the `<ui-tabs>` Web Component. Without JavaScript, all panels remain readable and links lead to their anchors.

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

## Parts and contract

| Part      | Specific properties | Role                                              |
| --------- | ------------------- | ------------------------------------------------- |
| `Root`    | `defaultPanel?`     | Web Component root; first panel active by default |
| `List`    | `label` required    | Accessible name of the control group              |
| `Trigger` | `panel` required    | Target panel ID; generates a `${panel}-tab` ID    |
| `Panel`   | `id` required       | Section holding arbitrary content                 |

HTML attributes, `class`, `style`, and slots are available. Provide one List and exactly one Trigger per Panel. Panel and control IDs must be unique throughout the page, with no spaces. An invalid structure retains its fallback display.

## Interaction

After enhancement, the component applies the `tablist`, `tab`, and `tabpanel` roles, ARIA relationships, and a roving tabindex. Left/right arrows move focus (accounting for RTL), Home/End move to the ends, and Enter/Space activate. Clicking also activates a panel. Keyboard activation is **manual**.

A URL fragment matching a panel opens it. Nested groups remain independent. `ui:tab-change` bubbles with `detail.panel`, the active ID. `data-active-panel` exposes the state for reading; changing it does not select a panel.

[`tabs.ts`](tabs.ts) installs event listeners on connection and cleans them up with `AbortController` on disconnection. Children must be ready on connection; reconnect the root after a structural change. The custom element definition is protected against duplicates.

[`tabs.css`](tabs.css) defines `--tabs-active-background`. Root imports the styles and script, without a `client:*` directive. Keyboard tests, reconnection tests, and axe WCAG 2.2 AA audits of each active panel are in [`tabs.spec.ts`](tabs.spec.ts). The tests use `/__tests__/components/`, not the public catalog. Accessibility checks have the `@a11y` tag and use `tests/helpers/accessibility.ts` with the routine/release profiles in the [testing policy](../../../../docs/testing.md). Run `npm run test:dev:run -- tabs.spec.ts` or `npm run test:browser`; these component audits are separate from production-only `test:a11y`.

[`tabs.stories.ts`](tabs.stories.ts) uses [`TabsStory.astro`](TabsStory.astro) to present the composition in Storybook. The stories check manual keyboard activation and the selection of an initially active panel. Run `npm run storybook` to explore these examples.
