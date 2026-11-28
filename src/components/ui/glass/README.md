# Glass

Frosted glass material for cards, pills and small controls laid over photos or video, after the translucent components of the style reference. It is a class, not a component: add `glass` to any element. `global.css` loads it for every page.

```astro
<div class="bande-photo__card glass">…</div>
<span class="quotidien__card-when glass" data-tone="dark">
  Toutes les 2 h
</span>
<button class="hero__toggle glass" data-tone="dark" aria-label="…">
  …
</button>
```

`Button` and `LinkButton` add the class themselves for `variant="glass"`.

## Tones

| Tone               | Use                                          | Text                   |
| ------------------ | -------------------------------------------- | ---------------------- |
| default (light)    | Light card or button over a photo            | `--color-text` (ink)   |
| `data-tone="dark"` | Pill or control over a bright photo or video | `--color-text-inverse` |

The material sets `border`, `background`, `color`, `box-shadow` and `backdrop-filter`. Shape (`border-radius`, padding) stays with the section. Section rules with higher specificity can still override the background, as the solid header does for its burger.

## Tokens

Public: `--glass-tint`, `--glass-solid`, `--glass-border`, `--glass-color`, `--glass-sheen`, `--glass-highlight`. The blur comes from `--blur-glass`. Primitive tints live in `primitive.css` (`--color-glass-*`).

## Accessibility

- Contrast is computed against the worst backdrop. Dark glass is 62 % ink so white text keeps 4.5:1 even over pure white; light glass is 72 % white so ink text keeps well above 4.5:1 over pure black. Muted text on glass must be checked case by case.
- The glass becomes nearly opaque (`--glass-solid`) when the browser lacks `backdrop-filter`, and with `prefers-reduced-transparency: reduce` or `prefers-contrast: more`. More contrast also draws the border in the text color.
- In forced colors, the border uses `CanvasText` so the shape stays visible.
