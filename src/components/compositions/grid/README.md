# Grid

Creates a grid whose column count adapts to the available width.

```astro
---
import { Grid } from '@/components/compositions';
// Direct import also available: @/components/compositions/grid/Grid.astro
---

<Grid style="--grid-min: 18rem">
  <article>First item</article>
  <article>Second item</article>
</Grid>
```

## API

`as` selects the HTML element (`div` by default; `section`, `article`, `aside`, `header`, `footer`, `nav`, `ul` or `ol`). `class`, `style`, HTML attributes and the default slot are passed through. No `kind` prop or browser JavaScript.

| Variable       | Default          | Purpose                      |
| -------------- | ---------------- | ---------------------------- |
| `--grid-min`   | `16rem`          | Desired minimum column width |
| `--grid-space` | `var(--space-l)` | Space between cells          |

## How it works

`auto-fit` uses the available space; `min(100%, …)` prevents a column from overflowing a small container.

The component renders its own element and applies the global `.grid` class. Its CSS is defined in [`src/styles/compositions.css`](../../../styles/compositions.css), in the `compositions` layer, as an exception to the local CSS convention. The class can be used directly in HTML without importing the component. `BaseLayout` loads these styles through `src/styles/global.css`; other layouts must also load `global.css`.

[`grid.stories.ts`](grid.stories.ts) provides two examples in Storybook. Use the controls to adjust layout settings; reduce the preview width to observe the responsive behavior.
