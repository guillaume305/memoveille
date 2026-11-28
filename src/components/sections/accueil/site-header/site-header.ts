// En-tête : collant et clair dès qu'on quitte le hero ; ferme le menu
// « Comment ça marche » au clic extérieur, avec Échap ou après un choix.
const header = document.querySelector<HTMLElement>('[data-site-header]');
const hero = document.querySelector<HTMLElement>('[data-hero]');

if (header) {
  header.dataset['sticky'] = '';

  if (hero && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      ([entry]) => {
        header.dataset['state'] = entry?.isIntersecting ? 'over' : 'solid';
      },
      { rootMargin: `-${header.offsetHeight}px 0px 0px 0px` },
    );
    observer.observe(hero);
  } else {
    header.dataset['state'] = 'solid';
  }

  const menu = header.querySelector<HTMLDetailsElement>('[data-site-menu]');
  if (menu) {
    document.addEventListener('click', (event) => {
      if (menu.open && !menu.contains(event.target as Node)) menu.open = false;
    });
    menu.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menu.open) {
        menu.open = false;
        menu.querySelector('summary')?.focus();
      }
    });
    menu.addEventListener('click', (event) => {
      if ((event.target as Element).closest('a')) menu.open = false;
    });
  }
}
