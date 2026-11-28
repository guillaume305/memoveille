# Card

A card composed of independent parts. No JavaScript behavior or prescribed content structure.

```astro
---
import * as Card from '@/components/ui/card';
---

<Card.Root variant="default">
  <Card.Header>
    <h2>Card title</h2>
  </Card.Header>
  <Card.Body>
    <p>First paragraph.</p>
    <p>More content.</p>
  </Card.Body>
  <Card.Footer>
    <a href="/projet">Explore the project</a>
  </Card.Footer>
</Card.Root>
```

## Parts

| Part     | HTML      | Role                                                                  |
| -------- | --------- | --------------------------------------------------------------------- |
| `Root`   | `article` | Root, `.stack` composition, `default` or `accent` variant             |
| `Header` | `header`  | Stacked header; the author chooses the heading level                  |
| `Body`   | `div`     | Editorial content in normal flow with `.flow`                         |
| `Footer` | `footer`  | Actions in a `.cluster`, pushed to the bottom when space is available |

All parts accept their element's HTML attributes, `class`, `style`, and content through the default slot. Only Root imports [`card.css`](card.css); keep the other parts inside a Root. Use `BaseLayout` to load shared compositions and utilities.

## Tokens

`--card-background`, `--card-color`, `--card-padding`, and `--card-radius` are defined on the root. `variant="accent"` changes the background and color through the `exceptions` layer.

`.flow` spaces Body's children using margins without turning them into flex items. This suits paragraphs and lists. Do not add `.stack` to Body while keeping `.flow`: the two spacing mechanisms would add up.

Variant examples and accessibility audits live in Storybook below; `tests/site.spec.ts` checks component fixture reflow and no-JavaScript fallbacks, not catalog copy or card arrangement. See the [testing policy](../../../../docs/testing.md) for check selection.

[`card.stories.ts`](card.stories.ts) presents the default and accent variants in Storybook. [`CardStory.astro`](CardStory.astro) composes the four parts with an action link.
