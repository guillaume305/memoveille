# Dialog

A native `<dialog>` modal controlled by `<ui-dialog>`, in Light DOM. The browser provides the top layer, an inert background, and closing with Escape.

```astro
---
import * as Dialog from '@/components/ui/dialog';
import { Stack } from '@/components/compositions';
---

<Dialog.Root>
  <Dialog.Trigger dialog="contact-dialog">Contact the team</Dialog.Trigger>
  <Dialog.Content id="contact-dialog" labelledby="contact-title">
    <Stack>
      <Dialog.Title id="contact-title">Contact</Dialog.Title>
      <p>Your content.</p>
      <Dialog.Close>Close</Dialog.Close>
    </Stack>
  </Dialog.Content>
</Dialog.Root>
```

## Parts and contract

`Root` hosts a single `Content`, placed directly under the root. `Trigger` is a link whose `dialog` prop is the Content's ID. `Content` requires `id` and `labelledby`, the ID of an existing heading. `Title` renders an `<h2>` and requires `id`. `Close` is a native button whose type remains `button`. All parts accept their element's attributes and arbitrary content.

IDs must be unique within the page. Without JavaScript, Content appears open in the page flow, Trigger leads to it through an anchor, and Close is hidden. With JavaScript, [`dialog.ts`](dialog.ts) closes this inline content, then uses `showModal()` when a Trigger is activated. Closing returns focus to the trigger. Focus can visit the browser interface, but not the page content that has become inert.

The `ui:dialog-open` and `ui:dialog-close` events bubble from Root. The latter provides `detail.returnValue`, particularly useful with a native `method="dialog"` form. Event listeners are removed on disconnection through `AbortController`.

## Styles and tests

[`dialog.stories.ts`](dialog.stories.ts) uses [`DialogStory.astro`](DialogStory.astro) to present the composition in Storybook. The stories check opening, closing with the button, and focus restoration, with one example left open for inspecting the modal. Run `npm run storybook` to explore them.

Root imports [`dialog.css`](dialog.css) and the script; Trigger and Close use Button's styles. The `--dialog-background`, `--dialog-padding`, and `--dialog-max` tokens can be overridden on Content. No Shadow DOM or `client:*` directive.

[`dialog.spec.ts`](dialog.spec.ts) checks opening, focus, Escape, closing with the button, and axe WCAG 2.2 AA rules with the modal open on `/__tests__/components/`. Its `@a11y` checks use `tests/helpers/accessibility.ts` and the routine/release profiles in the [testing policy](../../../../docs/testing.md). Run `npm run test:dev:run -- dialog.spec.ts` or `npm run test:browser`, separately from production-only `test:a11y`. Content without JavaScript is checked on the fixture in `tests/site.spec.ts`.
