import type { ScrollTrigger } from 'gsap/ScrollTrigger';

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const desktopQuery = matchMedia('(min-width: 1024px) and (min-height: 750px) and (pointer: fine)');

function initGestures(): void {
  const steps = Array.from(document.querySelectorAll<HTMLElement>('[data-gesture-step]'));
  const images = Array.from(document.querySelectorAll<HTMLElement>('[data-gesture-img]'));
  if (steps.length === 0 || images.length === 0) return;

  const setActive = (index: number) => {
    steps.forEach((step, i) => step.classList.toggle('is-active', i === index));
    images.forEach((img, i) => img.classList.toggle('is-active', i === index));
  };
  setActive(0);

  if (!('IntersectionObserver' in window) || reducedMotion.matches) return;
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const index = Number((entry.target as HTMLElement).dataset.gestureStep || 0);
          setActive(index);
        }
      });
    },
    { rootMargin: '-42% 0px -42% 0px', threshold: 0 },
  );
  steps.forEach((step) => observer.observe(step));
}

/* ------------------------------------------------------------------ */
/* Galeria editorial com sticky horizontal scrub                      */
/* ------------------------------------------------------------------ */

function initHorizon(): void {
  const section = document.querySelector<HTMLElement>('[data-horizon]');
  const pin = section?.querySelector<HTMLElement>('[data-horizon-pin]');
  const track = section?.querySelector<HTMLElement>('[data-horizon-track]');
  if (!section || !pin || !track) return;

  const prev = section.querySelector<HTMLButtonElement>('[data-horizon-prev]');
  const next = section.querySelector<HTMLButtonElement>('[data-horizon-next]');
  const fill = section.querySelector<HTMLElement>('[data-horizon-progress]');
  const header = document.querySelector<HTMLElement>('[data-header]');
  const counter = section.querySelector<HTMLElement>('[data-horizon-counter]');
  const slides = Array.from(track.querySelectorAll<HTMLElement>('[data-horizon-slide]'));

  let trigger: ScrollTrigger | null = null;
  let context: gsap.Context | undefined;
  let generation = 0;

  const maxScroll = () => Math.max(0, Math.round(track.scrollWidth - track.clientWidth));
  const headerHeight = () => header?.offsetHeight || 72;

  const updateUI = () => {
    const max = maxScroll();
    const progress = max <= 0 ? 0 : Math.min(1, Math.max(0, track.scrollLeft / max));
    if (fill) fill.style.transform = `scaleX(${Math.max(0.05, progress)})`;

    if (counter && slides.length > 0) {
      const index = 1 + Math.round(progress * (slides.length - 1));
      counter.textContent = `${String(index).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
    }

    if (prev) prev.setAttribute('aria-disabled', track.scrollLeft <= 2 ? 'true' : 'false');
    if (next) next.setAttribute('aria-disabled', track.scrollLeft >= max - 2 ? 'true' : 'false');
  };

  const build = async () => {
    const revision = ++generation;
    context?.revert();
    trigger?.kill();
    trigger = null;
    section.style.height = '';
    section.classList.remove('is-pinned');
    pin.style.removeProperty('--pin-offset');
    updateUI();
    if (!desktopQuery.matches || reducedMotion.matches) return;

    const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
      import('gsap'), import('gsap/ScrollTrigger'), document.fonts.ready
    ]);
    if (generation !== revision) return;
    gsap.registerPlugin(ScrollTrigger);
    context = gsap.context(() => {
      gsap.to('.hero__branch', {
        yPercent: 8, rotation: 2, ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
      });
      gsap.fromTo('[data-hero-figure] img', { scale: 1.035, yPercent: -1.5 }, {
        yPercent: 1.5, ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
      });
    });
    section.classList.add('is-pinned');
    pin.style.setProperty('--pin-offset', headerHeight() + 'px');
    const distance = maxScroll();
    if (!distance || track.scrollHeight > track.clientHeight + 2) {
      section.classList.remove('is-pinned');
      return;
    }
    section.style.height = pin.offsetHeight + distance + 'px';
    const sync = (self: ScrollTrigger) => {
      track.scrollLeft = self.progress * distance;
      updateUI();
    };
    trigger = ScrollTrigger.create({
      trigger: section, start: () => 'top ' + headerHeight() + 'px',
      end: '+=' + distance, onUpdate: sync, onRefresh: sync,
    });
    updateUI();
  };

  const go = (direction: 1 | -1) => {
    const max = maxScroll();
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    const step = trigger ? max / (slides.length - 1) : slides[0].offsetWidth + gap;
    const position = trigger ? (direction > 0 ? Math.floor(track.scrollLeft / step + .02) : Math.ceil(track.scrollLeft / step - .02)) * step : track.scrollLeft;
    const left = Math.min(max, Math.max(0, position + direction * step));
    if (Math.abs(left - track.scrollLeft) < 2) return;
    const behavior = reducedMotion.matches ? 'instant' : 'smooth';
    if (trigger) window.scrollTo({ top: trigger.start + left, behavior });
    else track.scrollTo({ left, behavior });
  };

  prev?.addEventListener('click', () => go(-1));
  next?.addEventListener('click', () => go(1));
  track.addEventListener('scroll', updateUI, { passive: true });

  track.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    go(event.key === 'ArrowRight' ? 1 : -1);
  });

  void build();
  let resizeTimer: number;
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(build, 150);
  });

  desktopQuery.addEventListener('change', () => build());
  reducedMotion.addEventListener('change', () => build());
}

function init(): void {
  initGestures();
  initHorizon();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
