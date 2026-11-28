# Cover

Distributes space within a minimum height and vertically centers a designated child.

```astro
---
import { Cover } from '@/components/compositions';
// Direct import also available: @/components/compositions/cover/Cover.astro
---

<Cover>
  <header>Header</header>
  <div data-cover-center>Central content</div>
  <footer>Footer</footer>
</Cover>
```

## API

`as` selects the HTML element (`div` by default; `section`, `article`, `aside`, `header`, `footer`, `nav`, `ul` or `ol`). `class`, `style`, HTML attributes and the default slot are passed through. No `kind` prop or browser JavaScript.

| Variable          | Default          | Purpose        |
| ----------------- | ---------------- | -------------- |
| `--cover-min`     | `70svh`          | Minimum height |
| `--cover-padding` | `var(--space-l)` | Padding        |

## How it works

Mark exactly one direct child with `data-cover-center`. Auto margins absorb the available space; larger content can increase the height.

The component renders its own element and applies the global `.cover` class. Its CSS is defined in [`src/styles/compositions.css`](../../../styles/compositions.css), in the `compositions` layer, as an exception to the local CSS convention. The class can be used directly in HTML without importing the component. `BaseLayout` loads these styles through `src/styles/global.css`; other layouts must also load `global.css`.

[`cover.stories.ts`](cover.stories.ts) provides two examples in Storybook. Use the controls to adjust layout settings; reduce the preview width to observe the responsive behavior.
