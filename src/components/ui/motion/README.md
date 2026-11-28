# Motion

Scroll animations for the site, built on [GSAP](https://gsap.com) (ScrollTrigger, SplitText) and [Lenis](https://lenis.darkroom.engineering) smooth scrolling. Pages opt in by rendering the component once in the layout head; sections opt in with data attributes. Official GSAP skills for Claude live in `.claude/skills/`.

```astro
---
import BaseLayout from '@/layouts/base/BaseLayout.astro';
import { Motion } from '@/components/ui/motion';
---

<BaseLayout title="Accueil">
  <Motion slot="head" />
  <h2 data-reveal-lines>Une phrase révélée ligne par ligne</h2>
  <p data-reveal>Un bloc qui apparaît au défilement.</p>
  <img data-parallax="0.3" src="…" alt="…" />
</BaseLayout>
```

## Attributes

| Attribute                | Effect                                                                                                                     |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| `data-reveal`            | Fades in and rises 24 px when it enters the viewport (top at 85 %). Neighbours entering together are staggered. Runs once. |
| `data-reveal-lines`      | Splits the text into masked lines that slide up in turn. Re-splits on resize and after fonts load. Runs once.              |
| `data-drop`              | Falls into place like a note: short slide, a tilt that settles, a spring. Combines with `data-parallax`. Runs once.        |
| `data-pop="<selector>"`  | The children matching the selector (photo pills in a sentence) pop in one after another. Runs once.                        |
| `data-magnetic`          | The element leans toward a fine pointer and springs back on leave. Ignored on touch screens and for keyboard use.          |
| `data-spotlight`         | Sets `--spot-x` / `--spot-y` (px) to the pointer position so CSS can paint a light that follows it. Fine pointers only.    |
| `data-parallax="<0..1>"` | Moves the element against the scroll, scrubbed. The value is the speed, clamped to −1…1; default `0.2`.                    |

Animate only `transform` and `opacity`. Put `data-parallax` on a decorative wrapper rather than on text that must stay aligned.

## Accessibility contract

- Everything runs inside `gsap.matchMedia('(prefers-reduced-motion: no-preference)')`. With reduced motion, nothing is hidden, split, moved or smoothed; switching the preference while the page is open reverts every animation and Lenis.
- Content is visible without JavaScript. The inline head script only sets `html[data-motion="pending"]` when motion is allowed. If `motion.ts` has not started within 3 s, the attribute is removed and the page shows without entrances.
- Entrance states use opacity only, never `visibility` or `display`, so links in content not yet revealed stay in the tab order. Focusing them scrolls them into view and reveals them.
- SplitText keeps an accessible label on split text (`aria: 'auto'`), so screen readers read the sentence, not the fragments.
- Lenis keeps native scrolling: keyboard, anchors (`anchors: true`), find-in-page and the scrollbar keep working. Add `data-lenis-prevent` to a nested scroll area that must scroll on its own.

Auto-playing motion longer than 5 s (such as the header video loop) is not handled here and still needs its own pause control (WCAG 2.2.2).

## Files

- `Motion.astro`: inline pre-paint script, module script and styles.
- `motion.ts`: GSAP and Lenis setup.
- `motion.css`: Lenis base styles (`vendor` layer) and entrance states.
- `motion.spec.ts`: entrance, reduced motion, no-JavaScript and preference switch, on the `/__tests__/motion/` fixture.

The script weighs about 53 kB gzipped and loads only on pages that render `Motion`.
