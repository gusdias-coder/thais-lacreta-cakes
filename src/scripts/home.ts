import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const desktopQuery = window.matchMedia('(min-width: 1024px)');

/* ------------------------------------------------------------------ */
/* Hero: entrada suave + parallax leve                                 */
/* ------------------------------------------------------------------ */

function initHero(): void {
  if (reducedMotion.matches) return;

  const copy = document.querySelector<HTMLElement>('[data-hero-copy]');
  if (copy) {
    const children = Array.from(copy.children) as HTMLElement[];
    gsap.fromTo(
      children,
      { y: 20, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.9,
        stagger: 0.085,
        ease: 'power3.out',
        delay: 0.28,
        clearProps: 'transform,opacity',
      },
    );
  }

  const figure = document.querySelector<HTMLElement>('[data-hero-figure]');
  const img = figure?.querySelector('img');
  if (figure && img) {
    gsap.fromTo(img, { scale: 1.06 }, { scale: 1, duration: 1.9, ease: 'power2.out', delay: 0.1 });
    if (desktopQuery.matches) {
      gsap.to(img, {
        yPercent: 6,
        ease: 'none',
        scrollTrigger: { trigger: figure, start: 'top top', end: 'bottom top', scrub: true },
      });
    }
  }

  const branch = document.querySelector<HTMLElement>('.hero__branch');
  if (branch && desktopQuery.matches) {
    gsap.to(branch, {
      yPercent: 10,
      rotate: 2,
      ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
    });
  }
}

/* ------------------------------------------------------------------ */
/* “Em três gestos”: ativa a textura conforme o bloco entra em foco    */
/* ------------------------------------------------------------------ */

function initGestures(): void {
  const steps = Array.from(document.querySelectorAll<HTMLElement>('[data-gesture-step]'));
  const images = Array.from(document.querySelectorAll<HTMLElement>('[data-gesture-img]'));
  if (steps.length === 0 || images.length === 0) return;

  const setActive = (index: number) => {
    steps.forEach((step, i) => step.classList.toggle('is-active', i === index));
    images.forEach((img, i) => img.classList.toggle('is-active', i === index));
  };
  setActive(0);

  if (!('IntersectionObserver' in window)) return;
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
  let lastWidth = window.innerWidth;
  let wasPinned = false;

  const canPin = () => desktopQuery.matches && !reducedMotion.matches;
  const maxScroll = () => Math.max(0, Math.round(track.scrollWidth - track.clientWidth));
  const headerHeight = () => header?.offsetHeight || 72;

  const updateUI = () => {
    const max = maxScroll();
    const progress = max <= 0 ? 0 : Math.min(1, Math.max(0, track.scrollLeft / max));
    if (fill) fill.style.transform = `scaleX(${Math.max(0.05, progress)})`;

    if (counter && slides.length > 0) {
      const first = slides[0];
      const gap = parseFloat(getComputedStyle(track).columnGap || '0') || 0;
      const step = first.getBoundingClientRect().width + gap;
      const index = Math.min(slides.length, Math.max(1, Math.round(track.scrollLeft / step) + 1));
      counter.textContent = `${String(index).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
    }

    if (prev) prev.setAttribute('aria-disabled', track.scrollLeft <= 2 ? 'true' : 'false');
    if (next) next.setAttribute('aria-disabled', track.scrollLeft >= max - 2 ? 'true' : 'false');
  };

  const teardown = () => {
    trigger?.kill();
    trigger = null;
    section.style.height = '';
    section.classList.remove('is-pinned');
    pin.style.removeProperty('--pin-offset');
  };

  const build = () => {
    teardown();
    if (!canPin()) {
      updateUI();
      return;
    }
    const max = maxScroll();
    if (max <= 0) {
      updateUI();
      return;
    }
    const h = headerHeight();
    pin.style.setProperty('--pin-offset', `${h}px`);
    const pinHeight = pin.offsetHeight;
    // altura total = painel fixo + distância horizontal percorrida
    section.style.height = `${pinHeight + max}px`;
    section.classList.add('is-pinned');

    trigger = ScrollTrigger.create({
      trigger: section,
      start: () => `top ${headerHeight()}px`,
      end: () => `+=${maxScroll()}`,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        track.scrollLeft = self.progress * maxScroll();
        updateUI();
      },
      onRefresh: (self) => {
        track.scrollLeft = self.progress * maxScroll();
        updateUI();
      },
    });
    ScrollTrigger.refresh();
    updateUI();
  };

  const step = () => {
    const first = slides[0];
    const gap = parseFloat(getComputedStyle(track).columnGap || '0') || 0;
    return (first?.getBoundingClientRect().width || 320) + gap;
  };

  const go = (direction: 1 | -1) => {
    const max = maxScroll();
    if (max <= 0) return;
    const targetLeft = Math.min(max, Math.max(0, Math.round(track.scrollLeft + direction * step())));
    const behavior: ScrollBehavior = reducedMotion.matches ? 'auto' : 'smooth';

    if (section.classList.contains('is-pinned')) {
      const startY = section.offsetTop - headerHeight();
      window.scrollTo({ top: startY + targetLeft, behavior });
    } else {
      track.scrollBy({ left: direction * step(), behavior });
    }
  };

  prev?.addEventListener('click', () => go(-1));
  next?.addEventListener('click', () => go(1));
  track.addEventListener('scroll', updateUI, { passive: true });

  track.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    // Deixa a rolagem nativa do trilho acontecer; apenas atualiza o indicador depois.
    window.setTimeout(updateUI, 120);
  });

  // Primeiro cálculo após fontes/imagens e em cada mudança relevante de layout.
  build();
  wasPinned = section.classList.contains('is-pinned');
  if (document.fonts?.ready) {
    document.fonts.ready.then(() => {
      if (section.classList.contains('is-pinned')) ScrollTrigger.refresh();
      updateUI();
    });
  }
  window.addEventListener('load', () => {
    if (section.classList.contains('is-pinned')) ScrollTrigger.refresh();
    updateUI();
  });

  let resizeTimer: number | undefined;
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      const widthChanged = Math.abs(window.innerWidth - lastWidth) > 24;
      const nowPinned = canPin();
      if ((nowPinned || wasPinned) && widthChanged) {
        build();
      } else if (wasPinned && !nowPinned) {
        teardown();
        updateUI();
      } else {
        updateUI();
      }
      wasPinned = section.classList.contains('is-pinned');
      lastWidth = window.innerWidth;
    }, 180);
  });

  desktopQuery.addEventListener('change', () => build());
  reducedMotion.addEventListener('change', () => build());
}

function init(): void {
  initHero();
  initGestures();
  initHorizon();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
