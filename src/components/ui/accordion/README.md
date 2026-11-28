# Accordion

An accordion built from `<details>` and `<summary>` elements. The browser handles expansion, keyboard interaction, and accessible state, even without JavaScript.

```astro
---
import * as Accordion from '@/components/ui/accordion';
---

<Accordion.Root>
  <Accordion.Item name="faq" open>
    <Accordion.Trigger>How do I get started?</Accordion.Trigger>
    <Accordion.Content>
      <p>Install the dependencies, then start Astro.</p>
    </Accordion.Content>
  </Accordion.Item>
  <Accordion.Item name="faq">
    <Accordion.Trigger>How do I customize the colors?</Accordion.Trigger>
    <Accordion.Content>
      <p>Edit the semantic tokens.</p>
    </Accordion.Content>
  </Accordion.Item>
</Accordion.Root>
```

## Parts and contract

`Root` renders the container and imports [`accordion.css`](accordion.css). `Item` renders `<details>` and accepts attributes including `open` and `name`. `Trigger` is the first child of Item and renders `<summary>`. `Content` holds arbitrary content in a `<div class="accordion__content flow">`.

Using the same `name` makes expansion exclusive within the group; choose a unique name for each group. Omit `name` to allow multiple items to remain open. Browsers without `details[name]` support retain usable, independent items.

Each part accepts its element's HTML attributes and a default slot. The local `--accordion-padding` token controls vertical spacing. `.flow` preserves the normal flow of paragraphs in Content; do not add `.stack` on top of it.

Opening and closing combine a CSS expansion and fade, without JavaScript. `::details-content` animates a grid track between `0fr` and `1fr`, with a duration of twice `--duration-fast` and the `--ease-out` easing curve. Keep a single `Content` directly after `Trigger` so the track contains the entire panel. The `prefers-reduced-motion: reduce` preference disables the animation; browsers without support retain instant native expansion.

[`accordion.spec.ts`](accordion.spec.ts) checks keyboard behavior and each expanded item's axe WCAG 2.2 AA audit against `/__tests__/components/`, independent of the public catalog. Its `@a11y` checks use `tests/helpers/accessibility.ts` and the routine/release profiles in the [testing policy](../../../../docs/testing.md). Run `npm run test:dev:run -- accordion.spec.ts` or `npm run test:browser`; production-only `test:a11y` does not include this suite. The no-JavaScript fallback is also checked on the fixture in `tests/site.spec.ts`.

[`accordion.stories.ts`](accordion.stories.ts) presents the closed, open, and exclusive states in Storybook, using the [`AccordionStory.astro`](AccordionStory.astro) composition. The exclusive scenario checks that opening the second item closes the first.
