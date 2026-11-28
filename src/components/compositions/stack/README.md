# Stack

Stacks children vertically with Flexbox and `gap`.

```astro
---
import { Stack } from '@/components/compositions';
// Direct import also available: @/components/compositions/stack/Stack.astro
---

<Stack style="--stack-space: var(--space-xl)">
  <h2>A heading</h2>
  <p>Some content.</p>
</Stack>
```

## API

`as` selects the HTML element (`div` by default; `section`, `article`, `aside`, `header`, `footer`, `nav`, `ul` or `ol`). `class`, `style`, HTML attributes and the default slot are passed through. No `kind` prop or browser JavaScript.

| Variable        | Default          | Purpose                    |
| --------------- | ---------------- | -------------------------- |
| `--stack-space` | `var(--space-l)` | Space between two children |

## How it works

Use Stack to organize interface blocks. For paragraphs, lists or Markdown content, `.flow` preserves normal flow; do not apply both to the same element.

The component renders its own element and applies the global `.stack` class. Its CSS is defined in [`src/styles/compositions.css`](../../../styles/compositions.css), in the `compositions` layer, as an exception to the local CSS convention. The class can be used directly in HTML without importing the component. `BaseLayout` loads these styles through `src/styles/global.css`; other layouts must also load `global.css`.

[`stack.stories.ts`](stack.stories.ts) provides two examples in Storybook. Use the controls to adjust layout settings; reduce the preview width to observe the responsive behavior.
