# Button and LinkButton

Two native HTML elements share the same appearance and [`button.css`](button.css). No JavaScript is added.

```astro
---
import { Button, LinkButton } from '@/components/ui/button';
---

<Button type="submit">Send</Button>
<Button variant="secondary" disabled>
  Unavailable
</Button>
<LinkButton href="/contact" variant="quiet">
  Contact us
</LinkButton>
```

`Button` produces a `<button>` with `type="button"` by default. Specify `type="submit"` to submit a form. `LinkButton` produces an `<a>` and requires `href`. Use Button for an action and LinkButton for navigation.

## API and styles

Both accept `variant="primary|secondary|quiet"` (default: `primary`), their HTML element's attributes, `class`, `style`, and an unrestricted slot. `disabled` belongs to the button; a link has no native disabled state.

The `--button-background`, `--button-color`, `--button-border`, and `--button-radius` tokens can be overridden on the instance. Variants use `data-variant` in `@layer exceptions`; shared rules are in `@layer blocks`. Focus styling comes from the global styles.

Dialog uses Button for its close control; its interaction test lives with Dialog and runs against component fixtures. Production accessibility coverage lives in `tests/accessibility.spec.ts`; variant examples and their audits live in the stories below, not in catalog-page assertions. See the [testing policy](../../../../docs/testing.md) for check selection.

[`button.stories.ts`](button.stories.ts) presents the primary, secondary, quiet, and disabled variants in Storybook. An assertion checks the disabled state; each story also receives an accessibility audit. Run `npm run storybook` to explore the properties.

[`link-button.stories.ts`](link-button.stories.ts) completes the catalog with the native link's three variants and a check of its destination.
