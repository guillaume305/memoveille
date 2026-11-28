# Reel

Places children in a horizontally scrolling row with proximity scroll snapping.

```astro
---
import { Reel } from '@/components/compositions';
// Direct import also available: @/components/compositions/reel/Reel.astro
---

<Reel role="region" aria-label="Recent projects" tabindex="0">
  <article>Project A</article>
  <article>Project B</article>
</Reel>
```

## API

`as` selects the HTML element (`div` by default; `section`, `article`, `aside`, `header`, `footer`, `nav`, `ul` or `ol`). `class`, `style`, HTML attributes and the default slot are passed through. No `kind` prop or browser JavaScript.

| Variable           | Default          | Purpose             |
| ------------------ | ---------------- | ------------------- |
| `--reel-item-size` | `18rem`          | Item width          |
| `--reel-space`     | `var(--space-l)` | Space between items |

## How it works

Name the region and provide keyboard access if it contains non-interactive content. Check keyboard navigation and avoid placing essential content here if it would be hard to discover.

The component renders its own element and applies the global `.reel` class. Its CSS is defined in [`src/styles/compositions.css`](../../../styles/compositions.css), in the `compositions` layer, as an exception to the local CSS convention. The class can be used directly in HTML without importing the component. `BaseLayout` loads these styles through `src/styles/global.css`; other layouts must also load `global.css`.

[`reel.stories.ts`](reel.stories.ts) provides two examples in Storybook. Use the controls to adjust layout settings; reduce the preview width to observe the responsive behavior.
