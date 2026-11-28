import type { ValidationMatch } from './types';

type Control = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

function isControl(element: Element): element is Control {
  return (
    element instanceof HTMLInputElement ||
    element instanceof HTMLTextAreaElement ||
    element instanceof HTMLSelectElement
  );
}

function isMatch(value: string | undefined): value is ValidationMatch {
  return (
    value === 'badInput' ||
    value === 'customError' ||
    value === 'patternMismatch' ||
    value === 'rangeOverflow' ||
    value === 'rangeUnderflow' ||
    value === 'stepMismatch' ||
    value === 'tooLong' ||
    value === 'tooShort' ||
    value === 'typeMismatch' ||
    value === 'valueMissing'
  );
}

/** Inline messages enhance native validation; submission stays with the form. */
export class UIFormField extends HTMLElement {
  #controller?: AbortController;
  #restore: (() => void) | undefined;

  connectedCallback() {
    this.disconnectedCallback();
    const owned = <T extends HTMLElement>(selector: string) =>
      [...this.querySelectorAll<T>(selector)].filter(
        (node) => node.closest('ui-form-field') === this,
      );
    const controls = owned<HTMLElement>('[data-form-control]').filter(
      isControl,
    );
    const control = controls[0];
    const messages = owned<HTMLElement>('[data-form-message]');
    const announcement = owned<HTMLElement>('[data-form-announcement]')[0];

    // Incomplete or ambiguous markup retains the browser's validation UI.
    if (
      controls.length !== 1 ||
      !control ||
      !control.id ||
      !announcement ||
      !messages.length ||
      messages.some(
        (message) => !message.id || !isMatch(message.dataset['formMessage']),
      )
    )
      return;

    this.#controller = new AbortController();
    const { signal } = this.#controller;
    const originalInvalid = control.getAttribute('aria-invalid');
    const messageIds = new Set(messages.map((message) => message.id));
    let reported = false;

    const render = (announce = false) => {
      const invalid =
        reported && control.willValidate && !control.validity.valid;
      const visible = messages.filter((message) => {
        const match = message.dataset['formMessage'];
        message.hidden = !(
          invalid &&
          isMatch(match) &&
          control.validity[match]
        );
        return !message.hidden;
      });
      // Preserve descriptions added by the caller, including after connection.
      const descriptions = (control.getAttribute('aria-describedby') ?? '')
        .split(/\s+/)
        .filter((id) => id && !messageIds.has(id));
      descriptions.push(...visible.map((message) => message.id));
      if (descriptions.length)
        control.setAttribute(
          'aria-describedby',
          [...new Set(descriptions)].join(' '),
        );
      else control.removeAttribute('aria-describedby');
      if (invalid) control.setAttribute('aria-invalid', 'true');
      else if (originalInvalid !== null)
        control.setAttribute('aria-invalid', originalInvalid);
      else control.removeAttribute('aria-invalid');
      this.toggleAttribute('data-invalid', invalid);
      this.toggleAttribute(
        'data-valid',
        reported && control.willValidate && !invalid,
      );
      if (announce || !invalid) {
        const text = visible
          .map((message) => message.textContent.trim())
          .join(' ');
        if (announcement.textContent !== text) announcement.textContent = text;
      }
      return visible.length > 0;
    };

    this.#restore = () => {
      reported = false;
      render();
      this.removeAttribute('data-enhanced');
    };
    this.dataset['enhanced'] = '';

    control.addEventListener(
      'invalid',
      (event) => {
        reported = true;
        if (!render(document.activeElement === control)) return;
        event.preventDefault();
        const firstInvalid = control.form
          ? [...control.form.elements].find(
              (element) =>
                isControl(element) &&
                element.willValidate &&
                !element.validity.valid,
            )
          : control;
        if (firstInvalid === control) {
          // All invalid events must finish before focus reads the new descriptions.
          setTimeout(() => {
            if (!signal.aborted) control.focus();
          });
        }
      },
      { signal },
    );

    const update = (event: Event) => {
      const target = event.target;
      const sameRadioGroup =
        control instanceof HTMLInputElement &&
        control.type === 'radio' &&
        target instanceof HTMLInputElement &&
        target.type === 'radio' &&
        !!control.name &&
        target.name === control.name &&
        target.form === control.form;
      if (target !== control && !sameRadioGroup) return;
      if (reported) render(target === control);
    };
    control.addEventListener('input', update, { signal });
    control.addEventListener('change', update, { signal });
    // Radios can share an owner form while living outside its DOM subtree.
    if (control instanceof HTMLInputElement && control.type === 'radio') {
      const updatePeer = (event: Event) => {
        if (event.target !== control) update(event);
      };
      document.addEventListener('input', updatePeer, { signal });
      document.addEventListener('change', updatePeer, { signal });
    }
    control.form?.addEventListener(
      'reset',
      (event) => {
        // A browser-dispatched event can run microtasks between listeners.
        // Wait for later listeners to have a chance to cancel the reset.
        setTimeout(() => {
          if (signal.aborted || event.defaultPrevented) return;
          reported = false;
          render();
        });
      },
      { signal },
    );
  }

  disconnectedCallback() {
    this.#controller?.abort();
    this.#restore?.();
    this.#restore = undefined;
  }
}

if (!customElements.get('ui-form-field'))
  customElements.define('ui-form-field', UIFormField);
