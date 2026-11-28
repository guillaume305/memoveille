# Container

Defines a CSS container named `layout` for size queries on its descendants.

```astro
---
import { Container } from '@/components/compositions';
// Direct import also available: @/components/compositions/container/Container.astro
---

<Container>
  <article class="product-summary">A product</article>
</Container>
```

## API

`as` selects the HTML element (`div` by default; `section`, `article`, `aside`, `header`, `footer`, `nav`, `ul` or `ol`). `class`, `style`, HTML attributes and the default slot are passed through. No `kind` prop or browser JavaScript.

No component-specific variables. The container name is `layout` and its type is `inline-size`.

## How it works

Rules such as `@container layout (inline-size > 35rem)` target descendants. The container cannot respond to its own size with this query; it needs a width supplied by its parent.

The component renders its own element and applies the global `.container` class. Its CSS is defined in [`src/styles/compositions.css`](../../../styles/compositions.css), in the `compositions` layer, as an exception to the local CSS convention. The class can be used directly in HTML without importing the component. `BaseLayout` loads these styles through `src/styles/global.css`; other layouts must also load `global.css`.

[`container.stories.ts`](container.stories.ts) provides two examples in Storybook. Use the controls to adjust layout settings; reduce the preview width to observe the responsive behavior.
