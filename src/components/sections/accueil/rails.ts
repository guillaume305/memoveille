/**
 * Étapes « à rails » au clic (sections D et F). Chaque titre porte un bouton
 * qui ouvre son étape et replie les autres ; la section reçoit
 * `data-etape` pour que la scène suive. Sans script, tout reste ouvert.
 */
export function initRails(
  section: HTMLElement,
  onChange?: (index: number) => void,
): (index: number) => void {
  const etapes = [
    ...section.querySelectorAll<HTMLElement>('[data-rails-etape]'),
  ];
  const boutons = etapes.map((etape) =>
    etape.querySelector<HTMLButtonElement>('[data-rails-bouton]'),
  );

  const select = (index: number) => {
    section.dataset['etape'] = String(index);
    etapes.forEach((etape, position) =>
      etape.toggleAttribute('data-actif', position === index),
    );
    boutons.forEach((bouton, position) =>
      bouton?.setAttribute('aria-expanded', String(position === index)),
    );
    onChange?.(index);
  };

  boutons.forEach((bouton, index) => {
    if (!bouton) return;
    bouton.disabled = false;
    bouton.addEventListener('click', () => select(index));
  });
  section.setAttribute('data-rails-clic', '');
  return select;
}
