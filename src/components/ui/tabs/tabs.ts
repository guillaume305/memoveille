/** Light DOM, manual activation: arrows move focus; Enter/Space select. */
export class UITabs extends HTMLElement {
  #controller?: AbortController;

  connectedCallback() {
    this.#controller?.abort();
    this.#controller = new AbortController();
    const { signal } = this.#controller;
    const owned = <T extends HTMLElement>(selector: string) =>
      [...this.querySelectorAll<T>(selector)].filter(
        (node) => node.closest('ui-tabs') === this,
      );
    const list = owned<HTMLElement>('[data-tab-list]')[0];
    const triggers = owned<HTMLAnchorElement>('[data-tab-trigger]');
    const panels = owned<HTMLElement>('[data-tab-panel]');
    const pairs = triggers.map((trigger) => ({
      trigger,
      panel: panels.find(
        (panel) => `#${panel.id}` === trigger.getAttribute('href'),
      ),
    }));

    // Invalid markup retains its readable, linked HTML fallback.
    if (
      !list ||
      !pairs.length ||
      pairs.some(({ panel }) => !panel) ||
      new Set(pairs.map(({ panel }) => panel)).size !== panels.length ||
      pairs.length !== panels.length
    )
      return;

    list.setAttribute('role', 'tablist');
    pairs.forEach(({ trigger, panel }) => {
      trigger.setAttribute('role', 'tab');
      trigger.setAttribute('aria-controls', panel!.id);
      panel!.setAttribute('role', 'tabpanel');
      panel!.setAttribute('aria-labelledby', trigger.id);
      panel!.tabIndex = 0;
    });

    const select = (index: number, emit = true) => {
      pairs.forEach(({ trigger, panel }, current) => {
        trigger.setAttribute('aria-selected', String(current === index));
        trigger.tabIndex = current === index ? 0 : -1;
        panel!.hidden = current !== index;
      });
      this.dataset['activePanel'] = pairs[index]!.panel!.id;
      if (emit)
        this.dispatchEvent(
          new CustomEvent('ui:tab-change', {
            bubbles: true,
            detail: { panel: this.dataset['activePanel'] },
          }),
        );
    };

    let requested = this.dataset['activePanel'] ?? this.dataset['defaultPanel'];
    // A direct URL to a panel should expose its content after enhancement.
    const hashPanel = panels.find((panel) => `#${panel.id}` === location.hash);
    if (hashPanel) requested = hashPanel.id;
    select(
      Math.max(
        0,
        pairs.findIndex(({ panel }) => panel!.id === requested),
      ),
      false,
    );
    this.dataset['enhanced'] = '';

    pairs.forEach(({ trigger }, index) => {
      trigger.addEventListener(
        'click',
        (event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
            return;
          event.preventDefault();
          select(index);
        },
        { signal },
      );
      trigger.addEventListener(
        'keydown',
        (event) => {
          const rtl = getComputedStyle(list).direction === 'rtl';
          let next: number | undefined;
          if (event.key === 'ArrowRight') next = index + (rtl ? -1 : 1);
          if (event.key === 'ArrowLeft') next = index + (rtl ? 1 : -1);
          if (event.key === 'Home') next = 0;
          if (event.key === 'End') next = pairs.length - 1;
          if (next !== undefined) {
            event.preventDefault();
            const target =
              ((next % pairs.length) + pairs.length) % pairs.length;
            pairs.forEach(({ trigger }, current) => {
              trigger.tabIndex = current === target ? 0 : -1;
            });
            pairs[target]!.trigger.focus();
          } else if (event.key === ' ' || event.key === 'Enter') {
            event.preventDefault();
            select(index);
          }
        },
        { signal },
      );
    });

    window.addEventListener(
      'hashchange',
      () => {
        const index = pairs.findIndex(
          ({ panel }) => `#${panel!.id}` === location.hash,
        );
        if (index >= 0) select(index);
      },
      { signal },
    );
  }

  disconnectedCallback() {
    this.#controller?.abort();
  }
}

if (!customElements.get('ui-tabs')) customElements.define('ui-tabs', UITabs);
