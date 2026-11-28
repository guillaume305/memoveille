# Skills Claude du projet

## GSAP (officiels, GreenSock)

Copiés sans modification depuis https://github.com/greensock/gsap-skills (commit `aed9cfd`, licence MIT, voir `GSAP-SKILLS-LICENSE`).

- `gsap-core` : API de base, easing, stagger, `gsap.matchMedia()` pour `prefers-reduced-motion`.
- `gsap-timeline` : séquences.
- `gsap-scrolltrigger` : animations liées au défilement, épinglage, scrub.
- `gsap-plugins` : SplitText, Flip, Observer, ScrollToPlugin, etc. (tous gratuits).
- `gsap-utils` : utilitaires `gsap.utils`.
- `gsap-performance` : transform et opacity, batch, will-change.
- `gsap-frameworks` : cycle de vie et nettoyage hors React (utile pour les scripts Astro).

`gsap-react` n'est pas inclus : le site n'utilise pas React.

Règles propres au projet, qui priment sur les skills : animations seulement sous `prefers-reduced-motion: no-preference`, contenu visible sans JavaScript, et conventions de `AGENTS.md`.

Pour mettre à jour : recopier les dossiers depuis le dépôt GreenSock et changer le commit ci-dessus.
