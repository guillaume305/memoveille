export class UIDialog extends HTMLElement {
  #controller?: AbortController;
  #opener?: HTMLElement;

  connectedCallback() {
    this.#controller?.abort();
    this.#controller = new AbortController();
    const { signal } = this.#controller;
    const dialog = [
      ...this.querySelectorAll<HTMLDialogElement>('[data-dialog-content]'),
    ].find((node) => node.closest('ui-dialog') === this);
    if (!dialog || typeof dialog.showModal !== 'function') return;

    // Removing the server-rendered open attribute avoids a synthetic close event.
    dialog.removeAttribute('open');
    this.dataset['enhanced'] = '';
    this.querySelectorAll<HTMLButtonElement>('[data-dialog-close]').forEach(
      (button) => {
        if (button.closest('ui-dialog') === this) button.hidden = false;
      },
    );
    this.querySelectorAll<HTMLAnchorElement>('[data-dialog-trigger]').forEach(
      (trigger) => {
        if (
          trigger.closest('ui-dialog') !== this ||
          trigger.hash !== `#${dialog.id}`
        )
          return;
        trigger.setAttribute('aria-haspopup', 'dialog');
        trigger.setAttribute('aria-controls', dialog.id);
        trigger.addEventListener(
          'click',
          (event) => {
            if (
              event.metaKey ||
              event.ctrlKey ||
              event.shiftKey ||
              event.altKey
            )
              return;
            event.preventDefault();
            this.#opener = trigger;
            dialog.showModal();
            this.dispatchEvent(
              new CustomEvent('ui:dialog-open', { bubbles: true }),
            );
          },
          { signal },
        );
      },
    );
    this.addEventListener(
      'click',
      (event) => {
        const target =
          event.target instanceof Element
            ? event.target.closest('[data-dialog-close]')
            : null;
        if (target?.closest('ui-dialog') === this) dialog.close();
      },
      { signal },
    );
    dialog.addEventListener(
      'close',
      () => {
        this.#opener?.focus();
        this.dispatchEvent(
          new CustomEvent('ui:dialog-close', {
            bubbles: true,
            detail: { returnValue: dialog.returnValue },
          }),
        );
      },
      { signal },
    );
  }

  disconnectedCallback() {
    this.#controller?.abort();
  }
}

if (!customElements.get('ui-dialog'))
  customElements.define('ui-dialog', UIDialog);
