import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

type Ecran = 'redaction' | 'appel-entrant' | 'en-appel' | 'texto-recu';

const MOTION = '(prefers-reduced-motion: no-preference)';
const DESKTOP = '(min-width: 64rem)';
const ETAPES = 3;

const clamp01 = gsap.utils.clamp(0, 1);
// Part de l'étape (0 à 1) entre deux repères.
const between = (value: number, start: number, end: number) =>
  clamp01((value - start) / (end - start));

/**
 * Démo téléphone (section A). Une seule fonction dessine l'état pour une
 * position p entre 0 et 3 : l'entier est l'étape, la décimale l'avancée dans
 * l'étape. Le défilement fournit p : piste épinglée sur grand écran, une
 * étape par bloc sur mobile.
 */
export function initDemo() {
  const section = document.querySelector<HTMLElement>('[data-demo]');
  const telephone = section?.querySelector<HTMLElement>(
    '[data-demo-telephone]',
  );
  if (!section || !telephone) return;

  const etapes = gsap.utils.toArray<HTMLElement>('[data-demo-etape]', section);
  const lettres = gsap.utils.toArray<HTMLElement>(
    '[data-frappe] > span:not([class])',
    telephone,
  );
  const puces = gsap.utils.toArray<HTMLElement>('[data-puce]', telephone);
  const mots = gsap.utils.toArray<HTMLElement>(
    '[data-karaoke] > span',
    telephone,
  );
  const touche = telephone.querySelector<HTMLElement>('[data-touche]');
  const bouton = telephone.querySelector<HTMLElement>('[data-bouton]');
  const notification = telephone.querySelector<HTMLElement>(
    '[data-notification]',
  );

  // N'écrit dans le DOM que ce qui change d'une image à l'autre.
  const toggle = (element: Element | null, name: string, on: boolean) => {
    if (element && element.hasAttribute(name) !== on)
      element.toggleAttribute(name, on);
  };
  const setData = (key: string, value: string) => {
    if (section.dataset[key] !== value) section.dataset[key] = value;
  };

  const render = (position: number) => {
    const p = gsap.utils.clamp(0, ETAPES - 0.0001, position);
    const etape = Math.floor(p);
    const local = p - etape;
    setData('etape', String(etape));

    etapes.forEach((element, index) => {
      toggle(element, 'data-actif', index === etape);
      element.style.setProperty(
        '--fill',
        index === etape ? local.toFixed(3) : '0',
      );
    });

    // Étape 1 : le message se tape, les puces s'allument, on enregistre.
    const tapees =
      etape > 0
        ? lettres.length
        : Math.round(between(local, 0.05, 0.6) * lettres.length);
    lettres.forEach((lettre, index) =>
      toggle(lettre, 'data-cache', index >= tapees),
    );
    puces.forEach((puce, index) =>
      toggle(puce, 'data-cache', etape === 0 && local < 0.65 + index * 0.07),
    );
    toggle(bouton, 'data-appuye', etape === 0 && local > 0.88);

    // Étape 2 : le téléphone sonne, puis l'appel et ses sous-titres.
    const sonne = etape === 1 && local < 0.3;
    toggle(section, 'data-sonne', sonne);
    const lus =
      etape === 1
        ? Math.round(between(local, 0.35, 0.85) * mots.length)
        : mots.length;
    mots.forEach((mot, index) => toggle(mot, 'data-lu', index < lus));
    toggle(touche, 'data-appuye', etape === 1 && local > 0.9);

    // Étape 3 : le texto de confirmation arrive chez l'aidant.
    toggle(notification, 'data-cache', etape === 2 && local < 0.12);

    const ecran: Ecran =
      etape === 0
        ? 'redaction'
        : etape === 2
          ? 'texto-recu'
          : sonne
            ? 'appel-entrant'
            : 'en-appel';
    if (telephone.dataset['ecranActif'] !== ecran)
      telephone.dataset['ecranActif'] = ecran;
  };

  const reset = () => {
    delete section.dataset['etape'];
    delete section.dataset['anime'];
    section.removeAttribute('data-sonne');
    telephone.dataset['ecranActif'] = 'en-appel';
    etapes.forEach((element) => {
      element.removeAttribute('data-actif');
      element.style.removeProperty('--fill');
    });
    [...lettres, ...puces, notification].forEach((element) =>
      element?.removeAttribute('data-cache'),
    );
    mots.forEach((mot, index) =>
      toggle(mot, 'data-lu', index < mots.length / 2),
    );
    touche?.removeAttribute('data-appuye');
    bouton?.removeAttribute('data-appuye');
  };

  const mm = gsap.matchMedia();

  // Grand écran : toute la section est une piste ; la scène reste collée
  // (CSS sticky) et la progression de la piste fait avancer les étapes.
  mm.add(`${MOTION} and ${DESKTOP}`, () => {
    section.dataset['anime'] = '';
    render(0);
    ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: 'bottom bottom',
      // Un court palier au début et à la fin de la piste.
      onUpdate: (self) => render(between(self.progress, 0.04, 0.96) * ETAPES),
      invalidateOnRefresh: true,
    });
    return reset;
  });

  // Mobile : la scène est collée sous l'en-tête, chaque étape qui passe au
  // centre de l'écran fait avancer le téléphone.
  mm.add(`${MOTION} and (max-width: 63.99rem)`, () => {
    section.dataset['anime'] = '';
    render(0);
    etapes.forEach((element, index) => {
      ScrollTrigger.create({
        trigger: element,
        start: 'top 85%',
        end: 'bottom 55%',
        onUpdate: (self) => render(index + self.progress),
        onEnterBack: (self) => render(index + self.progress),
      });
    });
    return reset;
  });
}
