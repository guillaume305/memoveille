# ThemeSelect and ThemeInit

A native theme selector, enhanced by `<ui-theme>`, and an initialization script that runs in the `<head>` before colors are rendered.

```astro
---
import ThemeSelect from '@/components/ui/theme/ThemeSelect.astro';
---

<ThemeSelect id="header-theme" />
```

`BaseLayout` already includes `ThemeInit`. A custom layout must place it in its `<head>` and load `global.css`. `ThemeSelect` accepts `id`, defaulting to `theme`; provide a unique ID when multiple selectors appear on the page. Its label is “Thème” (theme), and its choices are Système (system), Clair (light), and Sombre (dark).

## How it works

`ThemeInit.astro` restores the `ui-theme` storage key. [`theme.ts`](theme.ts) applies `data-theme="light|dark"` to `<html>`; the `system` choice removes this attribute and the stored preference. Colors come from semantic tokens using `light-dark()` and `color-scheme`.

Unavailable storage does not prevent theme changes within the page. The document's `ui:theme-change` event, with `detail.theme`, synchronizes selectors; the native `storage` event synchronizes browser tabs. Event listeners are cleaned up on every disconnection.

Without JavaScript, the selector remains hidden and CSS follows the system preference. No component CSS is needed: the native control uses `src/styles/base.css`, and themes use `src/styles/tokens/semantic.css`.

[`theme.spec.ts`](theme.spec.ts) checks persistence, returning to the system theme, and operation with blocked storage.

[`theme.stories.ts`](theme.stories.ts) presents the light and dark themes and returning to the system preference. Each story restores the previous stored preference and theme attribute during cleanup. `ThemeInit` remains tested in the context of page loading, without a standalone visual story.
