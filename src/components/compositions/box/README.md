# Box

Adds padding, a border and rounded corners around content.

```astro
---
import { Box } from '@/components/compositions';
// Direct import also available: @/components/compositions/box/Box.astro
---

<Box>
  <p>Content in a box.</p>
</Box>
```

## API

`as` selects the HTML element (`div` by default; `section`, `article`, `aside`, `header`, `footer`, `nav`, `ul` or `ol`). `class`, `style`, HTML attributes and the default slot are passed through. No `kind` prop or browser JavaScript.

| Variable        | Default          | Purpose |
| --------------- | ---------------- | ------- |
| `--box-padding` | `var(--space-l)` | Padding |

## How it works

The border and radius use `--color-border`, `--border-width` and `--radius-m`. Combine with Stack to organize multiple children.

The component renders its own element and applies the global `.box` class. Its CSS is defined in [`src/styles/compositions.css`](../../../styles/compositions.css), in the `compositions` layer, as an exception to the local CSS convention. The class can be used directly in HTML without importing the component. `BaseLayout` loads these styles through `src/styles/global.css`; other layouts must also load `global.css`.

[`box.stories.ts`](box.stories.ts) provides two examples in Storybook. Use the controls to adjust layout settings; reduce the preview width to observe the responsive behavior.
