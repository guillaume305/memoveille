/** Used by the demo page and Storybook only; never sends visitor data. */
export function setupValidationExample(form: HTMLFormElement) {
  const button = form.querySelector<HTMLButtonElement>('[data-form-validate]');
  const result = form.querySelector<HTMLElement>('[data-form-result]');
  if (!button || !result) return;
  button.hidden = false;
  form.addEventListener('submit', (event) => event.preventDefault());
  button.addEventListener('click', () => {
    result.textContent = form.reportValidity()
      ? 'Les champs sont valides. Aucune donnée n’a été envoyée.'
      : '';
  });
  for (const event of ['input', 'reset']) {
    form.addEventListener(event, () => {
      result.textContent = '';
    });
  }
}
