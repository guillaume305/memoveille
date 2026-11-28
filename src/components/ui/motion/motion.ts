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

function reveals() {
  const elements = gsap.utils.toArray<HTMLElement>('[data-reveal]');
  if (elements.length === 0) return;
  // Opacity only, never autoAlpha: hidden content must stay focusable.
  gsap.set(elements, { opacity: 0, y: 24 });
  ScrollTrigger.batch(elements, {
    start: ENTRANCE_START,
    once: true,
    onEnter: (batch) =>
      gsap.to(batch, {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: EASE,
        stagger: 0.08,
        overwrite: true,
      }),
  });
}

function revealLines() {
  gsap.utils.toArray<HTMLElement>('[data-reveal-lines]').forEach((element) => {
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
  // If the inline fallback already revealed the page, skip entrances so
  // visible content does not disappear and replay.
  const entrances = root.dataset['motion'] === 'pending';
  root.dataset['motion'] = entrances ? 'entrances' : 'on';
  const stopSmoothScroll = smoothScroll();
  if (entrances) {
    reveals();
    revealLines();
  }
  parallax();

  // matchMedia reverts the tweens, ScrollTriggers and splits created above.
  return () => {
    stopSmoothScroll();
    delete root.dataset['motion'];
  };
});
