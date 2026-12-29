import { INSPIRATIONS_EVENT } from '../lib/inspirations-store';
import { occasionLabels, portfolioItems, styleLabels } from '../data/portfolio';

type FilterGroup = 'occasion' | 'style';

const state: Record<FilterGroup, string> = { occasion: 'todos', style: 'todos' };

function setupFilters(): void {
  const root = document.querySelector<HTMLElement>('[data-portfolio]');
  if (!root) return;

  const cards = Array.from(root.querySelectorAll<HTMLElement>('[data-work]'));
  const countEl = root.querySelector<HTMLElement>('[data-portfolio-count]');
  const clearBtn = root.querySelector<HTMLButtonElement>('[data-portfolio-clear]');
  const empty = root.querySelector<HTMLElement>('[data-portfolio-empty]');
  const grid = root.querySelector<HTMLElement>('.portfolio__grid');
  if (!grid) return;

  const matches = (card: HTMLElement): boolean => {
    const occasionOk = state.occasion === 'todos' || card.dataset.occasion === state.occasion;
    const styles = (card.dataset.styles || '').split(' ').filter(Boolean);
    const styleOk = state.style === 'todos' || styles.includes(state.style);
    return occasionOk && styleOk;
  };

  const apply = (announce = true): void => {
    let visible = 0;
    cards.forEach((card) => {
      const show = matches(card);
      card.hidden = !show;
      if (show) visible += 1;
    });

    const isFiltered = state.occasion !== 'todos' || state.style !== 'todos';
    if (countEl) {
      countEl.textContent = `${visible} ${visible === 1 ? 'referência' : 'referências'}`;
    }
    if (clearBtn) clearBtn.hidden = !isFiltered;
    if (empty) empty.hidden = visible !== 0;
    grid.hidden = visible === 0;

    root.querySelectorAll<HTMLButtonElement>('[data-filter-group]').forEach((button) => {
      const group = button.dataset.filterGroup as FilterGroup;
      const active = button.dataset.filterValue === state[group];
      button.setAttribute('aria-pressed', String(active));
    });

    if (announce && countEl) {
      // O próprio contador tem aria-live="polite"; o texto já anuncia o total.
    }
  };

  const reset = (): void => {
    state.occasion = 'todos';
    state.style = 'todos';
    apply();
    const first = root.querySelector<HTMLButtonElement>('[data-filter-group="occasion"][data-filter-value="todos"]');
    first?.focus();
  };

  root.addEventListener('click', (event) => {
    const target = event.target as HTMLElement | null;
    const filterBtn = target?.closest<HTMLButtonElement>('[data-filter-group]');
    if (filterBtn) {
      const group = filterBtn.dataset.filterGroup as FilterGroup;
      const value = filterBtn.dataset.filterValue || 'todos';
      state[group] = value;
      apply();
      return;
    }
    if (target?.closest('[data-portfolio-clear], [data-portfolio-clear-empty]')) {
      reset();
    }
  });

  apply(false);
}

function setupLightbox(): void {
  const dialog = document.querySelector<HTMLDialogElement>('[data-lightbox]');
  const root = document.querySelector<HTMLElement>('[data-portfolio]');
  if (!dialog || !root) return;

  const frame = dialog.querySelector<HTMLElement>('[data-lightbox-frame]');
  const titleEl = dialog.querySelector<HTMLElement>('[data-lightbox-title]');
  const metaEl = dialog.querySelector<HTMLElement>('[data-lightbox-meta]');
  const captionEl = dialog.querySelector<HTMLElement>('[data-lightbox-caption]');
  const altEl = dialog.querySelector<HTMLElement>('[data-lightbox-alt]');
  const counterEl = dialog.querySelector<HTMLElement>('[data-lightbox-counter]');
  const sourceEl = dialog.querySelector<HTMLAnchorElement>('[data-lightbox-source]');
  const saveBtn = dialog.querySelector<HTMLButtonElement>('[data-lightbox-save]');
  const prevBtn = dialog.querySelector<HTMLButtonElement>('[data-lightbox-prev]');
  const nextBtn = dialog.querySelector<HTMLButtonElement>('[data-lightbox-next]');
  const closeBtn = dialog.querySelector<HTMLButtonElement>('[data-lightbox-close]');

  let visibleIndexes: number[] = [];
  let currentPos = 0;
  let lastTrigger: HTMLElement | null = null;

  const visibleCards = (): HTMLElement[] =>
    Array.from(root.querySelectorAll<HTMLElement>('[data-work]:not([hidden])'));

  const render = (): void => {
    if (visibleIndexes.length === 0) return;
    currentPos = Math.max(0, Math.min(visibleIndexes.length - 1, currentPos));
    const itemIndex = visibleIndexes[currentPos];
    const item = portfolioItems[itemIndex];
    const card = root.querySelector<HTMLElement>(`[data-work][data-index="${itemIndex}"]`);
    if (!item || !card || !frame) return;

    const originalFrame = card.querySelector<HTMLElement>('[data-img-frame]');
    const originalPicture = originalFrame?.querySelector('picture');
    if (originalPicture) {
      frame.innerHTML = '';
      const clone = originalPicture.cloneNode(true) as HTMLPictureElement;
      const img = clone.querySelector('img');
      if (img) {
        img.setAttribute('loading', 'eager');
        img.setAttribute('decoding', 'async');
      }
      frame.appendChild(clone);
      const fallback = document.createElement('span');
      fallback.className = 'img-fallback';
      fallback.setAttribute('aria-hidden', 'true');
      fallback.textContent = 'Imagem ilustrativa indisponível';
      frame.appendChild(fallback);
      frame.classList.remove('is-failed');
    }
    frame.style.aspectRatio = card.dataset.ratio || '4 / 5';

    if (titleEl) titleEl.textContent = item.title;
    if (metaEl) {
      metaEl.textContent = `${occasionLabels[item.occasion]} · ${item.styles.map((s) => styleLabels[s]).join(' · ')}`;
    }
    if (captionEl) captionEl.textContent = item.caption;
    if (altEl) altEl.textContent = `Descrição da imagem: ${item.alt}`;
    if (counterEl) {
      counterEl.textContent = `${String(currentPos + 1).padStart(2, '0')} / ${String(visibleIndexes.length).padStart(2, '0')}`;
    }
    if (sourceEl) sourceEl.href = item.sourceUrl;
    if (saveBtn) {
      saveBtn.dataset.saveInspiration = item.id;
      saveBtn.dataset.saveTitle = item.title;
      // Sincroniza rótulo e aria-pressed com o estado atual (sem alternar).
      window.dispatchEvent(new CustomEvent(INSPIRATIONS_EVENT, { detail: { ids: null, persisted: true } }));
    }

    const single = visibleIndexes.length <= 1;
    if (prevBtn) prevBtn.disabled = single;
    if (nextBtn) nextBtn.disabled = single;
  };

  const open = (trigger: HTMLElement): void => {
    lastTrigger = trigger;
    visibleIndexes = visibleCards().map((card) => Number(card.dataset.index));
    const card = trigger.closest<HTMLElement>('[data-work]');
    const index = Number(card?.dataset.index ?? 0);
    currentPos = Math.max(0, visibleIndexes.indexOf(index));
    render();
    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
    document.documentElement.classList.add('modal-open');
  };

  const close = (): void => {
    if (dialog.open && typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
  };

  const step = (direction: 1 | -1): void => {
    if (visibleIndexes.length <= 1) return;
    currentPos = (currentPos + direction + visibleIndexes.length) % visibleIndexes.length;
    render();
  };

  root.addEventListener('click', (event) => {
    const target = event.target as HTMLElement | null;
    const openBtn = target?.closest<HTMLElement>('[data-lightbox-open]');
    if (openBtn) open(openBtn);
  });

  closeBtn?.addEventListener('click', close);
  prevBtn?.addEventListener('click', () => step(-1));
  nextBtn?.addEventListener('click', () => step(1));

  dialog.addEventListener('click', (event) => {
    // Clique no fundo (fora do painel) fecha.
    if (event.target === dialog) close();
  });

  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      step(1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      step(-1);
    }
  });

  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('modal-open');
    if (lastTrigger && document.contains(lastTrigger)) lastTrigger.focus();
  });

  // Se os filtros mudarem com o diálogo fechado, nada precisa ser feito;
  // visibleIndexes é recalculado a cada abertura.
}

function setupSavedBand(): void {
  const band = document.querySelector<HTMLElement>('[data-saved-band]');
  if (!band) return;
  const countEls = band.querySelectorAll<HTMLElement>('[data-saved-count]');
  const word = band.querySelector<HTMLElement>('[data-saved-band-word]');

  const update = (): void => {
    const count = Number(countEls[0]?.textContent || '0');
    band.hidden = count === 0;
    if (word) word.textContent = count === 1 ? 'referência salva' : 'referências salvas';
  };

  update();
  // O contador global atualiza o texto; o evento é disparado antes da atualização
  // global em alguns casos, então observamos também as mudanças de atributo/texto.
  window.addEventListener(INSPIRATIONS_EVENT, () => window.setTimeout(update, 0));
  window.addEventListener('storage', () => window.setTimeout(update, 0));
  const labels = band.querySelector<HTMLElement>('[data-saved-label]');
  if (labels) {
    new MutationObserver(update).observe(labels, { childList: true, characterData: true, subtree: true });
  }
  const headerCount = document.querySelector<HTMLElement>('.site-header [data-saved-count]');
  if (headerCount) {
    new MutationObserver(update).observe(headerCount, { childList: true, characterData: true, subtree: true });
  }
}

function init(): void {
  setupFilters();
  setupLightbox();
  setupSavedBand();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
