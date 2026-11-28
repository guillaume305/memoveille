type Theme = 'light' | 'dark' | 'system';
const storageKey = 'ui-theme';
const normalize = (value: string | null | undefined): Theme =>
  value === 'light' || value === 'dark' ? value : 'system';

function applyTheme(theme: Theme) {
  if (theme === 'system') delete document.documentElement.dataset['theme'];
  else document.documentElement.dataset['theme'] = theme;
  document.dispatchEvent(
    new CustomEvent('ui:theme-change', { detail: { theme } }),
  );
}

export class UITheme extends HTMLElement {
  #controller?: AbortController;

  connectedCallback() {
    this.#controller?.abort();
    this.#controller = new AbortController();
    const { signal } = this.#controller;
    const select = this.querySelector('select');
    if (!select) return;
    const sync = () => {
      select.value = normalize(document.documentElement.dataset['theme']);
    };
    sync();
    this.hidden = false;
    select.addEventListener(
      'change',
      () => {
        const theme = normalize(select.value);
        applyTheme(theme);
        try {
          if (theme === 'system') localStorage.removeItem(storageKey);
          else localStorage.setItem(storageKey, theme);
        } catch {
          /* The in-memory preference still works when storage is blocked. */
        }
      },
      { signal },
    );
    document.addEventListener('ui:theme-change', sync, { signal });
    window.addEventListener(
      'storage',
      (event) => {
        if (event.key === storageKey || event.key === null)
          applyTheme(normalize(event.newValue));
      },
      { signal },
    );
  }

  disconnectedCallback() {
    this.#controller?.abort();
  }
}

if (!customElements.get('ui-theme')) customElements.define('ui-theme', UITheme);
