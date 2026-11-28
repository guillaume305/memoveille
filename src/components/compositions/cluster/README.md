# Cluster

Aligns items in a row and allows them to wrap.

```astro
---
import { Cluster } from '@/components/compositions';
// Direct import also available: @/components/compositions/cluster/Cluster.astro
---

<Cluster as="nav" aria-label="Navigation">
  <a href="/">Home</a>
  <a href="/contact">Contact</a>
</Cluster>
```

## API

`as` selects the HTML element (`div` by default; `section`, `article`, `aside`, `header`, `footer`, `nav`, `ul` or `ol`). `class`, `style`, HTML attributes and the default slot are passed through. No `kind` prop or browser JavaScript.

| Variable            | Default          | Purpose                |
| ------------------- | ---------------- | ---------------------- |
| `--cluster-space`   | `var(--space-m)` | Space between items    |
| `--cluster-align`   | `center`         | Cross-axis alignment   |
| `--cluster-justify` | `flex-start`     | Main-axis distribution |

## How it works

Useful for actions, tags and navigation. The number of rows depends on the available space.

The component renders its own element and applies the global `.cluster` class. Its CSS is defined in [`src/styles/compositions.css`](../../../styles/compositions.css), in the `compositions` layer, as an exception to the local CSS convention. The class can be used directly in HTML without importing the component. `BaseLayout` loads these styles through `src/styles/global.css`; other layouts must also load `global.css`.

[`cluster.stories.ts`](cluster.stories.ts) provides two examples in Storybook. Use the controls to adjust layout settings; reduce the preview width to observe the responsive behavior.
