# Center

Centers content and limits its width, with gutters on either side.

```astro
---
import { Center } from '@/components/compositions';
// Direct import also available: @/components/compositions/center/Center.astro
---

<Center style="--center-max: 65ch">
  <p>Text with a comfortable line length.</p>
</Center>
```

## API

`as` selects the HTML element (`div` by default; `section`, `article`, `aside`, `header`, `footer`, `nav`, `ul` or `ol`). `class`, `style`, HTML attributes and the default slot are passed through. No `kind` prop or browser JavaScript.

| Variable          | Default               | Purpose               |
| ----------------- | --------------------- | --------------------- |
| `--center-max`    | `var(--content-max)`  | Maximum content width |
| `--center-gutter` | `var(--space-gutter)` | Gutters on each side  |

## How it works

The `content-box` model keeps the gutters in addition to the maximum content width. This component does not center the text.

The component renders its own element and applies the global `.center` class. Its CSS is defined in [`src/styles/compositions.css`](../../../styles/compositions.css), in the `compositions` layer, as an exception to the local CSS convention. The class can be used directly in HTML without importing the component. `BaseLayout` loads these styles through `src/styles/global.css`; other layouts must also load `global.css`.

[`center.stories.ts`](center.stories.ts) provides two examples in Storybook. Use the controls to adjust layout settings; reduce the preview width to observe the responsive behavior.
