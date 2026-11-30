import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

type Choix = 'appel' | 'texto';

function isChoix(value: string | undefined): value is Choix {
  return value === 'appel' || value === 'texto';
}

// Sélecteur Appel / Texto : boutons à bascule, une scène visible à la fois.
function choix(section: HTMLElement) {
  const group = section.querySelector<HTMLElement>('[data-choix]');
  const options = [
    ...section.querySelectorAll<HTMLButtonElement>('[data-choix-option]'),
  ];
  const scenes = [
    ...section.querySelectorAll<HTMLElement>('[data-choix-scene]'),
  ];
  if (!group || options.length === 0) return;

  const select = (value: Choix) => {
    section.dataset['choixActif'] = value;
    options.forEach((option) =>
      option.setAttribute(
        'aria-pressed',
        String(option.dataset['choixOption'] === value),
      ),
    );
    scenes.forEach((scene) =>
      scene.toggleAttribute(
        'data-actif',
        scene.dataset['choixScene'] === value,
      ),
    );
    // Arrêter un enregistrement en cours quand on quitte la scène Appel.
    if (value !== 'appel')
      section
        .querySelectorAll<HTMLAudioElement>('[data-lecteur-audio]')
        .forEach((audio) => audio.pause());
  };

  options.forEach((option) =>
    option.addEventListener('click', () => {
      const value = option.dataset['choixOption'];
      if (isChoix(value)) select(value);
    }),
  );
  group.hidden = false;
  select('appel');
  requestAnimationFrame(() => {
    section.dataset['choixPret'] = '';
  });
}

// Un seul lecteur joue à la fois ; l'onde suit la progression.
function lecteurs(section: HTMLElement) {
  const players = [...section.querySelectorAll<HTMLElement>('[data-lecteur]')];
  const audios = players
    .map((player) =>
      player.querySelector<HTMLAudioElement>('[data-lecteur-audio]'),
    )
    .filter((audio): audio is HTMLAudioElement => audio !== null);

  players.forEach((player) => {
    const audio = player.querySelector<HTMLAudioElement>(
      '[data-lecteur-audio]',
    );
    const button = player.querySelector<HTMLButtonElement>(
      '[data-lecteur-toggle]',
    );
    const wave = player.querySelector<HTMLElement>('.lecteur__wave');
    const label = player.querySelector('[data-lecteur-label]');
    if (!audio || !button || !wave) return;
    const title =
      player.querySelector('.lecteur__title')?.textContent?.trim() ?? '';

    const sync = () => {
      const playing = !audio.paused;
      button.setAttribute('aria-pressed', String(playing));
      player.toggleAttribute('data-playing', playing);
      if (label)
        label.textContent = playing
          ? `Mettre « ${title} » en pause`
          : `Écouter « ${title} »`;
    };

    button.addEventListener('click', () => {
      if (audio.paused) {
        audios.forEach((other) => {
          if (other !== audio) other.pause();
        });
        void audio.play();
      } else {
        audio.pause();
      }
    });
    audio.addEventListener('play', sync);
    audio.addEventListener('pause', sync);
    audio.addEventListener('ended', () => {
      wave.style.setProperty('--progress', '0');
      sync();
    });
    audio.addEventListener('timeupdate', () => {
      if (audio.duration)
        wave.style.setProperty(
          '--progress',
          String(audio.currentTime / audio.duration),
        );
    });
  });
}

// Le fixe sonne deux fois (Figma « Motion · B », 4 s) quand la tuile entre
// dans l'écran. Il ne boucle pas : rien ne bouge plus de 5 secondes.
function sonnerie(section: HTMLElement) {
  const fixe = section.querySelector<HTMLElement>('[data-fixe] .photo');
  if (!fixe) return;
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    const sonne = () =>
      gsap
        .timeline({ defaults: { duration: 0.06, ease: 'sine.inOut' } })
        .to(fixe, { y: -10, duration: 0.3, ease: 'power2.out' })
        .to(fixe, { rotation: 3, repeat: 9, yoyo: true }, '<0.1')
        .to(fixe, { rotation: 0 })
        .to(fixe, { rotation: -3, repeat: 9, yoyo: true }, '+=0.9')
        .to(fixe, { rotation: 0 })
        .to(fixe, { y: 0, duration: 0.5, ease: 'power2.inOut' }, '+=0.2');
    let timeline: gsap.core.Timeline | undefined;
    ScrollTrigger.create({
      trigger: fixe,
      start: 'top 80%',
      end: 'bottom 20%',
      onEnter: () => {
        timeline?.kill();
        timeline = sonne();
      },
      onEnterBack: () => {
        timeline?.kill();
        timeline = sonne();
      },
    });
    return () => {
      timeline?.kill();
      gsap.set(fixe, { clearProps: 'transform' });
    };
  });
}

export function initAppelOuTexto() {
  const section = document.querySelector<HTMLElement>('[data-appel-ou-texto]');
  if (!section) return;
  choix(section);
  lecteurs(section);
  sonnerie(section);
}
