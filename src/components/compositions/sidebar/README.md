# Sidebar

Places a sidebar beside the main content, then stacks them when space runs out.

```astro
---
import { Sidebar } from '@/components/compositions';
// Direct import also available: @/components/compositions/sidebar/Sidebar.astro
---

<Sidebar>
  <aside>Secondary navigation</aside>
  <section>Main content</section>
</Sidebar>
```

## API

`as` selects the HTML element (`div` by default; `section`, `article`, `aside`, `header`, `footer`, `nav`, `ul` or `ol`). `class`, `style`, HTML attributes and the default slot are passed through. No `kind` prop or browser JavaScript.

| Variable                | Default           | Purpose                            |
| ----------------------- | ----------------- | ---------------------------------- |
| `--sidebar-size`        | `18rem`           | Desired sidebar width              |
| `--sidebar-content-min` | `60%`             | Minimum share for the main content |
| `--sidebar-space`       | `var(--space-xl)` | Space between the two children     |

## How it works

Provide exactly two direct children: the first is the sidebar, the second is the flexible content. No artificial visual reordering changes the reading order.

The component renders its own element and applies the global `.sidebar` class. Its CSS is defined in [`src/styles/compositions.css`](../../../styles/compositions.css), in the `compositions` layer, as an exception to the local CSS convention. The class can be used directly in HTML without importing the component. `BaseLayout` loads these styles through `src/styles/global.css`; other layouts must also load `global.css`.

[`sidebar.stories.ts`](sidebar.stories.ts) provides two examples in Storybook. Use the controls to adjust layout settings; reduce the preview width to observe the responsive behavior.
