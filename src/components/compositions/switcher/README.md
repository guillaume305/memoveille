# Switcher

Switches all children together from a row of columns to a vertical stack based on the container width.

```astro
---
import { Switcher } from '@/components/compositions';
// Direct import also available: @/components/compositions/switcher/Switcher.astro
---

<Switcher style="--switcher-threshold: 35rem">
  <section>First part</section>
  <section>Second part</section>
</Switcher>
```

## API

`as` selects the HTML element (`div` by default; `section`, `article`, `aside`, `header`, `footer`, `nav`, `ul` or `ol`). `class`, `style`, HTML attributes and the default slot are passed through. No `kind` prop or browser JavaScript.

| Variable               | Default          | Purpose                |
| ---------------------- | ---------------- | ---------------------- |
| `--switcher-threshold` | `42rem`          | Switching threshold    |
| `--switcher-space`     | `var(--space-l)` | Space between children |

## How it works

The threshold applies to the container, not the viewport. Choose a threshold suited to the width the content needs.

The component renders its own element and applies the global `.switcher` class. Its CSS is defined in [`src/styles/compositions.css`](../../../styles/compositions.css), in the `compositions` layer, as an exception to the local CSS convention. The class can be used directly in HTML without importing the component. `BaseLayout` loads these styles through `src/styles/global.css`; other layouts must also load `global.css`.

[`switcher.stories.ts`](switcher.stories.ts) provides two examples in Storybook. Use the controls to adjust layout settings; reduce the preview width to observe the responsive behavior.
