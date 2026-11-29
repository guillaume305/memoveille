import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText);

// Keep in sync with the inline script in Motion.astro.
const MOTION_QUERY = '(prefers-reduced-motion: no-preference)';
const ENTRANCE_START = 'top 85%';
const EASE = 'power3.out';

const root = document.documentElement;

function parallaxSpeed(element: HTMLElement): number {
  const speed = Number(element.dataset['parallax']);
  return Number.isFinite(speed) && speed !== 0
    ? gsap.utils.clamp(-1, 1, speed)
    : 0.2;
}

function smoothScroll(): () => void {
  const lenis = new Lenis({ autoRaf: false, anchors: true });
  const tick = (time: number) => lenis.raf(time * 1000);
  lenis.on('scroll', () => ScrollTrigger.update());
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  return () => {
    gsap.ticker.remove(tick);
    gsap.ticker.lagSmoothing(500, 33);
    lenis.destroy();
  };
}

// After a jump (anchor link, restored scroll), every element scrolled past
// enters in the same batch. Settle those at once so the stagger only plays
// for what is actually on screen.
function splitOnScreen(batch: Element[]): {
  onScreen: Element[];
  passed: Element[];
} {
  const onScreen: Element[] = [];
  const passed: Element[] = [];
  for (const element of batch) {
    const box = element.getBoundingClientRect();
    (box.bottom > 0 && box.top < window.innerHeight ? onScreen : passed).push(
      element,
    );
  }
  return { onScreen, passed };
}

// Entrances normally cover every element. When the module loads late (slow
// mobile network) the inline fallback has already shown the page: elements
// on screen or scrolled past stay as they are, and only those still below
// the fold get their entrance, so nothing visible disappears.
let lateStart = false;

function pending(selector: string): HTMLElement[] {
  const elements = gsap.utils.toArray<HTMLElement>(selector);
  if (!lateStart) return elements;
  return elements.filter(
    (element) => element.getBoundingClientRect().top > window.innerHeight,
  );
}

function reveals() {
  const elements = pending('[data-reveal]');
  if (elements.length === 0) return;
  // Opacity only, never autoAlpha: hidden content must stay focusable.
  gsap.set(elements, { opacity: 0, y: 24 });
  ScrollTrigger.batch(elements, {
    start: ENTRANCE_START,
    once: true,
    onEnter: (batch) => {
      const { onScreen, passed } = splitOnScreen(batch);
      if (passed.length > 0)
        gsap.set(passed, { opacity: 1, y: 0, overwrite: true });
      if (onScreen.length === 0) return;
      gsap.to(onScreen, {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: EASE,
        stagger: 0.08,
        overwrite: true,
      });
    },
  });
}

function revealLines() {
  pending('[data-reveal-lines]').forEach((element) => {
    let entrance: gsap.core.Tween | undefined;
    let played = false;
    SplitText.create(element, {
      type: 'lines',
      mask: 'lines',
      // Re-splits after fonts load and on resize; replay only if not seen yet.
      autoSplit: true,
      onSplit: (split) => {
        entrance?.revert();
        gsap.set(element, { opacity: 1 });
        if (played) return;
        entrance = gsap.from(split.lines, {
          yPercent: 100,
          duration: 0.9,
          ease: EASE,
          stagger: 0.08,
          scrollTrigger: {
            trigger: element,
            start: ENTRANCE_START,
            once: true,
          },
          onComplete: () => {
            played = true;
          },
        });
      },
    });
  });
}

function drops() {
  // Notes fall into place: a short slide, a tilt that settles and a spring.
  // yPercent and rotation stay independent from data-parallax, which uses y.
  const elements = pending('[data-drop]');
  if (elements.length === 0) return;
  gsap.set(elements, { opacity: 0, yPercent: -18, rotation: 7, scale: 0.96 });
  ScrollTrigger.batch(elements, {
    start: ENTRANCE_START,
    once: true,
    onEnter: (batch) => {
      const settled = { opacity: 1, yPercent: 0, rotation: 0, scale: 1 };
      const { onScreen, passed } = splitOnScreen(batch);
      if (passed.length > 0) gsap.set(passed, { ...settled, overwrite: true });
      if (onScreen.length === 0) return;
      gsap.to(onScreen, {
        ...settled,
        duration: 1.1,
        ease: 'back.out(1.6)',
        stagger: 0.12,
        overwrite: true,
      });
    },
  });
}

function pops() {
  // data-pop="<selector>": the matching children pop in, one after another.
  pending('[data-pop]').forEach((container) => {
    const selector = container.dataset['pop'];
    if (!selector) return;
    const children = gsap.utils.toArray<HTMLElement>(selector, container);
    if (children.length === 0) return;
    gsap.from(children, {
      scale: 0.4,
      opacity: 0,
      duration: 0.7,
      ease: 'back.out(2)',
      stagger: 0.15,
      scrollTrigger: { trigger: container, start: ENTRANCE_START, once: true },
    });
  });
}

function magnetic(): () => void {
  // Buttons lean slightly toward a fine pointer. Touch and keyboard are left
  // untouched, and the button always returns to its place.
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches)
    return () => {};
  const controller = new AbortController();
  const { signal } = controller;
  gsap.utils.toArray<HTMLElement>('[data-magnetic]').forEach((element) => {
    const strength = 0.25;
    // CSS variables, not x/y: GSAP transforms would reset the button's own
    // translate and scale (hover lift, press spring).
    const options = { duration: 0.4, ease: 'power3' };
    gsap.set(element, { '--magnet-x': 0, '--magnet-y': 0 });
    const x = gsap.quickTo(element, '--magnet-x', options);
    const y = gsap.quickTo(element, '--magnet-y', options);
    element.addEventListener(
      'pointermove',
      (event) => {
        const box = element.getBoundingClientRect();
        x((event.clientX - box.left - box.width / 2) * strength);
        y((event.clientY - box.top - box.height / 2) * strength);
      },
      { signal },
    );
    element.addEventListener(
      'pointerleave',
      () => {
        x(0);
        y(0);
      },
      { signal },
    );
  });
  return () => {
    controller.abort();
    gsap.set('[data-magnetic]', { clearProps: '--magnet-x,--magnet-y' });
  };
}

function spotlight(): () => void {
  // data-spotlight: exposes the pointer position as --spot-x/--spot-y so CSS
  // can paint a light that follows it. Fine pointers only.
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches)
    return () => {};
  const controller = new AbortController();
  const { signal } = controller;
  gsap.utils.toArray<HTMLElement>('[data-spotlight]').forEach((element) => {
    element.addEventListener(
      'pointermove',
      (event) => {
        const box = element.getBoundingClientRect();
        element.style.setProperty('--spot-x', `${event.clientX - box.left}px`);
        element.style.setProperty('--spot-y', `${event.clientY - box.top}px`);
      },
      { signal },
    );
  });
  return () => controller.abort();
}

function parallax() {
  gsap.utils.toArray<HTMLElement>('[data-parallax]').forEach((element) => {
    const distance = () => parallaxSpeed(element) * window.innerHeight * 0.5;
    gsap.fromTo(
      element,
      { y: () => distance() },
      {
        y: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: element,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
          invalidateOnRefresh: true,
        },
      },
    );
  });
}

gsap.matchMedia().add(MOTION_QUERY, () => {
  // If the inline fallback already revealed the page, only what is still
  // below the fold gets an entrance (see pending()).
  lateStart = root.dataset['motion'] !== 'pending';
  root.dataset['motion'] = lateStart ? 'on' : 'entrances';
  const stopSmoothScroll = smoothScroll();
  reveals();
  revealLines();
  drops();
  pops();
  parallax();
  const stopMagnetic = magnetic();
  const stopSpotlight = spotlight();

  // matchMedia reverts the tweens, ScrollTriggers and splits created above.
  return () => {
    stopSmoothScroll();
    stopMagnetic();
    stopSpotlight();
    delete root.dataset['motion'];
  };
});
