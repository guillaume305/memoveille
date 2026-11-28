# Frame

Gives an image or video an aspect ratio and crops its content.

```astro
---
import { Image } from 'astro:assets';
import equipe from '@/assets/images/atelier-equipe.jpg';
import { Frame } from '@/components/compositions';
// Direct import also available: @/components/compositions/frame/Frame.astro
---

<Frame style="--frame-ratio: 4 / 3">
  <Image
    src={equipe}
    alt="The team gathered around the worktable"
    width={800}
    widths={[400, 800]}
    sizes="(min-width: 50rem) 50rem, 100vw"
  />
</Frame>
```

## API

`as` selects the HTML element (`div` by default; `section`, `article`, `aside`, `header`, `footer`, `nav`, `ul` or `ol`). `class`, `style`, HTML attributes and the default slot are passed through. No `kind` prop or browser JavaScript.

| Variable        | Default  | Purpose              |
| --------------- | -------- | -------------------- |
| `--frame-ratio` | `16 / 9` | Width / height ratio |

## How it works

The media must be a direct `<img>` or `<video>` child. Astro's `Image` renders a compatible `<img>`; `Picture` renders a `<picture>`, which the current cropping rules do not support. `object-fit: cover` may crop the edges; adjust `object-position` if the subject needs to remain visible. You must supply the photo file used in the example; adjust `sizes` to the container's actual width. See the [image and icon conventions](../../../../docs/images-and-icons.md) for sources, loading and text alternatives.

The component renders its own element and applies the global `.frame` class. Its CSS is defined in [`src/styles/compositions.css`](../../../styles/compositions.css), in the `compositions` layer, as an exception to the local CSS convention. The class can be used directly in HTML without importing the component. `BaseLayout` loads these styles through `src/styles/global.css`; other layouts must also load `global.css`.

[`frame.stories.ts`](frame.stories.ts) provides two examples in Storybook. Use the controls to adjust layout settings; reduce the preview width to observe the responsive behavior.
