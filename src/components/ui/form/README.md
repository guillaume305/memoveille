# Form

Native HTML fields with a visible label, help text, and error associated with the correct control. Ready-to-use fields remain JavaScript-free. Composable primitives add progressively enhanced validation messages through a Light DOM Web Component, with no additional dependency. Import the family with `import * as Form from '@/components/ui/form'`.

## Composing a form

```astro
---
import * as Form from '@/components/ui/form';
import { Button } from '@/components/ui/button';
---

<Form.Root action="/contact" method="post" aria-labelledby="contact-title">
  <h2 id="contact-title">Contact us</h2>
  <Form.Input
    id="contact-email"
    name="email"
    type="email"
    label="Email"
    autocomplete="email"
    required
    hint="Example: camille@example.com."
  />
  <Form.Select id="contact-subject" name="subject" label="Subject" required>
    <option value="">Choose a subject</option>
    <option value="website">Website</option>
    <option value="other">Other request</option>
  </Form.Select>
  <Form.Textarea id="contact-message" name="message" label="Message" required />
  <Form.Fieldset id="contact-response" legend="Preferred response method">
    <Form.Radio
      id="response-email"
      name="response"
      value="email"
      label="By email"
      checked
    />
    <Form.Radio
      id="response-phone"
      name="response"
      value="phone"
      label="By phone"
    />
  </Form.Fieldset>
  <Form.Checkbox
    id="contact-copy"
    name="copy"
    value="yes"
    label="Receive a copy"
  />
  <Button type="submit">Send</Button>
</Form.Root>
```

The `/contact` action is an example: the static boilerplate does not provide any processing or sending. Configure a real destination and validate the data on the server. `Root` preserves native attributes (`action`, `method`, `enctype`, `autocomplete`, etc.) and does not intercept submission. For files, use `method="post"` and `enctype="multipart/form-data"` with a suitable destination.

## Parts and attributes

| Part           | HTML                              | Specific properties                                                                             |
| -------------- | --------------------------------- | ----------------------------------------------------------------------------------------------- |
| `Root`         | `form`                            | Unrestricted slot, `.stack` layout                                                              |
| `Input`        | `input` with label                | `id`, `label` required; `type="text"` by default                                                |
| `Textarea`     | `textarea` with label             | `id`, `label`; `rows=5`; initial value through `value` or the default slot                      |
| `Select`       | `select` with label               | `id`, `label`; slot for `option` and `optgroup`                                                 |
| `Checkbox`     | `input[type=checkbox]` with label | `id`, `label`; native `checked`, `value`                                                        |
| `Radio`        | `input[type=radio]` with label    | `id`, `label`, `name`, `value` required                                                         |
| `Fieldset`     | `fieldset`, `legend`              | `id`, `legend` required; optional `hint`, `error`                                               |
| `ErrorSummary` | `section`, heading, link list     | `id`, `errors: { id, message }[]` required; `title`, `headingLevel="h2\|h3\|h4"` (default `h2`) |

`Input` accepts `text`, `email`, `password`, `search`, `tel`, `url`, `number`, `date`, `datetime-local`, `month`, `week`, `time`, and `file`. Buttons use the Button family. Range sliders and color pickers are not part of this API.

All five fields accept `hint`, `error`, and their control's HTML attributes, including `required`, `disabled`, `readonly` where applicable, `form`, `autocomplete`, `inputmode`, constraints, ARIA attributes, and `data-*`. `class`, `class:list`, and `style` target the **native control**, not its wrapper. Other parts pass their attributes to their root. Fields and groups can be used without `Root` in an existing HTML form; each loads its own styles. The layout must load `@/styles/global.css` for tokens, focus styling, and compositions.

The `label` slot supports richer labels for all five fields; `label` remains the required fallback text. The `legend` slot enriches the `Fieldset` legend. Slots are rendered as ordinary Astro content, without raw HTML insertion.

```astro
<Form.Checkbox id="terms" name="terms" label="I accept the terms" required>
  <span slot="label">
    I accept the <a href="/conditions">terms</a>
  </span>
</Form.Checkbox>
```

`Select` uses `selected` on options for its initial value; a `value` prop on the select is not an HTML selection API. `multiple` and `size` remain available. `Textarea` gives priority to `value` when defined, otherwise to its default slot. Values are escaped by Astro. `FieldLayout.astro` and `fieldAccessibility()` are internal details, not exported by the public entry point.

## Accessible relationships for ready-to-use fields

- Provide page-wide unique IDs, with no spaces. Each field or group also reserves `${id}-hint` and `${id}-error`. The summary reserves `${id}-title`.
- A field always has a visible `<label for="…">`. `required` preserves the native constraint and adds “(obligatoire)” (required) to the label; a placeholder does not replace the label.
- `hint` and `error` are added to `aria-describedby`, preserving author-provided references and removing duplicates. A nonempty error forces `aria-invalid="true"`; without an error, the supplied ARIA value remains unchanged. The text “Erreur :” (error) and the message make the state understandable without relying on color.
- For `Input`, `Textarea`, `Select`, `Checkbox`, `Radio`, and `Fieldset`, messages come from props at render time. They are not computed, cleared, or announced by a script. Typing therefore does not clear a server error on its own. `aria-invalid` does not change native validity or block submission.
- Keep native validation by default. Use the primitives below for messages associated with native constraints. For server errors, the application manages updates and focus. After a failure, preserve entered values and move focus to the summary (`tabindex="-1"`) or the first invalid field. No autofocus or `role="alert"` is added on load.
- Group radio buttons with `Fieldset` and a meaningful legend. A shared `name` links the options; use a different name for another group in the same form. `disabled` on the fieldset natively disables its descendants, including nested groups.
- For a required radio group, state the requirement in `legend` and add `required` to the radio buttons. For a group error, give `error` to the fieldset and pass `aria-describedby="GROUP-ID-error"` and `aria-invalid="true"` to the radio buttons (`GROUP-ID` stands for the group's ID). There is no implicit context between components. The summary link targets the first radio button, which is focusable.
- Controls retain the browser's keyboard behavior: Tab, Space for checkboxes, and arrows for radio buttons and selects. Help text, errors, groups, error links, constraints, and resets work without JavaScript.

```astro
<Form.ErrorSummary
  id="contact-errors"
  errors={[{ id: 'contact-email', message: 'Email: enter a valid address.' }]}
/>
<Form.Input
  id="contact-email"
  name="email"
  type="email"
  label="Email"
  value="camille@"
  error="Enter a valid address."
/>
```

`ErrorSummary` renders nothing for an empty list. The page chooses the heading level. Link targets must exist and be focusable, enabled controls.

## Primitives and custom messages

This API follows the principle of [Radix Form.Message](https://www.radix-ui.com/primitives/docs/components/form#providing-your-own-validation-messages): text depends on a native control's validity state. It is adapted to Astro's static rendering and does not require React.

```astro
<Form.Root action="/contact" method="post">
  <Form.Field>
    <Form.Label for="contact-email" required>
      Email
    </Form.Label>
    <Form.Control
      id="contact-email"
      name="email"
      type="email"
      autocomplete="email"
      aria-describedby="contact-email-help"
      required
    />
    <p id="contact-email-help" class="form-field__hint">
      Example: camille@example.com.
    </p>
    <Form.Message id="contact-email-missing" match="valueMissing">
      Enter your email address.
    </Form.Message>
    <Form.Message id="contact-email-type" match="typeMismatch">
      Enter a complete address.
    </Form.Message>
  </Form.Field>
  <Button type="submit">Send</Button>
</Form.Root>
```

| Part      | Contract                                                                                                                                                                                                           |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Field`   | `ui-form-field` wrapper with `.stack`, `div` attributes, and an unrestricted slot. Contains exactly one Control of its own and its Messages. Loads the validation script.                                          |
| `Label`   | Native `label`, required `for`, and an unrestricted slot. `required` only adds the text “(obligatoire)” (required); also set `required` on the control.                                                            |
| `Control` | `input` by default; `as="textarea"` or `as="select"`. `id` required; native attributes, classes, and styles are passed to the control. The types supported by `Input`, plus `checkbox` and `radio`, are available. |
| `Message` | `p` hidden at render time, required unique `id` and `match`, arbitrary text in the slot, prefixed with “Erreur :” (error). The script displays it and associates it with the control when the constraint matches.  |

`Control as="textarea"` accepts `value` or the slot for its initial value; `Control as="select"` preserves the slot's options/optgroups and their `selected` attribute. Composition and keyboard rules for checkboxes and radio buttons remain those of native HTML. Group radio buttons in `Fieldset` with a shared `name`; if each option uses a `Field`, each has its own control, label, and message. Selecting an option also updates the messages of other already-invalid options in the same group.

Available matches are `valueMissing`, `typeMismatch`, `patternMismatch`, `tooShort`, `tooLong`, `rangeUnderflow`, `rangeOverflow`, `stepMismatch`, `badInput`, and `customError`. They read `control.validity`; no constraint is reimplemented. Provide a message for each expected failure. If multiple states match, their messages appear together. A constraint without a matching message retains the browser's validation interface.

### Behavior and progressive enhancement

- `Label for` / `Control id` relationships and the `name`, `required`, and help text's `aria-describedby` attributes remain explicit. They are usable in the initial HTML, without implicit context or browser-generated IDs.
- Errors are initially hidden. A native submission attempt or `form.reportValidity()` reveals messages for invalid fields and focuses the first invalid control. The library does not submit the form or intercept a valid submission. `novalidate` and `formnovalidate` retain their native effect.
- After an initial failure, `input` and `change` events update messages for the affected field. Typing in a field that has never been reported invalid does not trigger a premature error.
- Only visible messages are added to `aria-describedby`, preserving the author's help text. `aria-invalid="true"` indicates a reported native validation failure; correcting it restores the initial ARIA value. An `aria-live="polite"` region announces message changes during correction without repeating unchanged text.
- An uncanceled native reset hides messages and restores the initial associations. Disconnection cleans up event listeners through `AbortController` and restores fallback rendering. Instances and nested fields remain independent.
- Without JavaScript, conditional messages remain hidden, labels/help text and constraints remain active, and the browser displays its own messages. Structural parts and ready-to-use fields add no behavior.
- `data-enhanced`, `data-invalid`, and `data-valid` on `Field` expose state for styling or inspection; they are not command attributes. `data-valid` appears only after a previously reported invalid field has been corrected. The control, its messages, and its owning form are identified on connection: reconnect the `Field` after a structural or ownership change.

### Custom rules and server errors

A business rule integrates with the application's script through `control.setCustomValidity(message)` and a `Message match="customError"`. Use `setCustomValidity('')` to clear this constraint. After a programmatic value or validity change, emit `input` or `change` to update messages already displayed; call `reportValidity()` to request a new explicit validation. The application remains responsible for this rule: even `form.reset()` does not clear an error set with `setCustomValidity()`.

Radix's React validation functions, `asChild`, `forceMatch`, `serverInvalid`, and `ValidityState` are not part of this Astro API. For server errors, keep the ready-to-use fields' `error` props with `ErrorSummary`, or provide a visible HTML message explicitly associated with the control. Server-side validation still needs to be configured with the form's action.

## Styles and verification

The rules in [`form.css`](form.css) live in `blocks` and `exceptions`. Controls use the semantic tokens `--color-border-control` (contrasting border) and `--color-error` (errors in light/dark themes). The `--form-control-background`, `--form-control-border`, and `--form-control-radius` tokens are defined on each control; override them with `style`. `Root`, field wrappers, and group content reuse `.stack`; choices reuse `.cluster`.

Text controls and choice labels have a minimum height of 2.75 rem; checkboxes/radio buttons retain their native appearance and a 1.5 rem target. Focus styling comes from the base styles, textareas remain resizable, and styles respect the browser's forced colors.

The [demonstration page](../../../pages/formulaires.astro) covers primitives and their messages, ready-to-use fields, server errors, read-only states, and disabled states. Its validation buttons call `reportValidity()` and do not send anything. `ValidationExample.astro` and `validation-example.ts` are reused by this demonstration, Storybook and test fixtures; they are not exported by the family. The tests in [`form.spec.ts`](form.spec.ts) check relationships, focus, keyboard interaction, native validation, form data, resetting, independent instances, and no-JavaScript behavior. The browser suites use `/__tests__/forms/`, independent of the public demo, and follow the routine/release accessibility profiles in the [testing policy](../../../../docs/testing.md). Run `npm run test:dev:run -- form.spec.ts form-validation.spec.ts` or `npm run test:browser`. Production-only `test:a11y` audits the public demo, not these fixture states. [`form-validation.spec.ts`](form-validation.spec.ts) also checks dynamic messages, focus on the first invalid field, correction, custom constraints, native submission, canceled resets, reconnections, nested fields, and controls associated with an external form. [`form.stories.ts`](form.stories.ts) and [`form-validation.stories.ts`](form-validation.stories.ts) expose these variants in Storybook.

Supplement automated tests with a screen reader review, 200%/400% zoom, and system contrast settings on the final project's forms.
