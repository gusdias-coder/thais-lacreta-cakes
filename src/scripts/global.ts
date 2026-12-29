import {
  INSPIRATIONS_EVENT,
  MAX_INSPIRATIONS,
  getSavedInspirations,
  toggleInspiration,
} from '../lib/inspirations-store';

/* ------------------------------------------------------------------ */
/* Aviso flutuante (toast) acessível                                   */
/* ------------------------------------------------------------------ */

let toastTimer: number | undefined;

function showToast(message: string): void {
  const toast = document.querySelector<HTMLElement>('[data-toast]');
  if (!toast) return;
  toast.textContent = message;
  toast.hidden = false;
  window.requestAnimationFrame(() => toast.classList.add('is-visible'));
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toast.classList.remove('is-visible');
    window.setTimeout(() => {
      toast.hidden = true;
    }, 280);
  }, 3400);
}

/* ------------------------------------------------------------------ */
/* Botões “Salvar inspiração” (delegados, funcionam em qualquer página) */
/* ------------------------------------------------------------------ */

function syncSaveButtons(): void {
  const ids = getSavedInspirations();
  document.querySelectorAll<HTMLButtonElement>('[data-save-inspiration]').forEach((button) => {
    const id = button.dataset.saveInspiration;
    if (!id) return;
    const saved = ids.includes(id);
    const title = button.dataset.saveTitle || 'inspiração';
    button.setAttribute('aria-pressed', String(saved));
    button.classList.toggle('is-saved', saved);
    const label = button.querySelector<HTMLElement>('[data-save-label]');
    if (label) label.textContent = saved ? 'Salva' : 'Salvar';
    button.setAttribute(
      'aria-label',
      saved ? `Salva · remover das inspirações: ${title}` : `Salvar nas minhas inspirações: ${title}`,
    );
  });
}

function setupSaveButtons(): void {
  document.addEventListener('click', (event) => {
    const target = event.target as HTMLElement | null;
    const button = target?.closest<HTMLButtonElement>('[data-save-inspiration]');
    if (!button) return;
    const id = button.dataset.saveInspiration;
    if (!id) return;
    const result = toggleInspiration(id);
    if (result.limitReached) {
      showToast(`Você já salvou ${MAX_INSPIRATIONS} inspirações. Remova uma para adicionar outra.`);
      return;
    }
    const title = button.dataset.saveTitle || 'inspiração';
    if (!result.persisted) {
      showToast('Não foi possível gravar neste navegador; a seleção vale só nesta aba.');
    } else {
      showToast(result.saved ? `“${title}” salva nas suas inspirações.` : `“${title}” removida das suas inspirações.`);
    }
  });
}

/* ------------------------------------------------------------------ */
/* Cabeçalho, menu mobile e contador de inspirações                    */
/* ------------------------------------------------------------------ */

function updateSavedCounts(): void {
  const count = getSavedInspirations().length;
  document.querySelectorAll<HTMLElement>('[data-saved-count]').forEach((el) => {
    el.textContent = String(count);
    el.hidden = count === 0;
  });
  document.querySelectorAll<HTMLElement>('[data-saved-label]').forEach((el) => {
    el.textContent = count === 0 ? 'Nenhuma inspiração salva' : `${count} ${count > 1 ? 'inspirações' : 'inspiração'} salva${count > 1 ? 's' : ''}`;
  });
}

function setupHeader(): void {
  const header = document.querySelector<HTMLElement>('[data-header]');
  if (header) {
    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  const toggle = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
  const menu = document.querySelector<HTMLElement>('[data-mobile-menu]');
  const closeBtn = document.querySelector<HTMLButtonElement>('[data-menu-close]');
  if (!toggle || !menu) return;

  let lastFocused: HTMLElement | null = null;

  const focusables = (): HTMLElement[] =>
    Array.from(
      menu.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ),
    ).filter((el) => el.offsetParent !== null || el === document.activeElement);

  const open = () => {
    lastFocused = toggle;
    menu.hidden = false;
    toggle.setAttribute('aria-expanded', 'true');
    document.documentElement.classList.add('menu-open');
    window.requestAnimationFrame(() => menu.classList.add('is-open'));
    const first = menu.querySelector<HTMLElement>('[data-menu-close]');
    first?.focus();
  };

  const close = (restoreFocus = true) => {
    menu.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    document.documentElement.classList.remove('menu-open');
    window.setTimeout(() => {
      if (toggle.getAttribute('aria-expanded') !== 'true') menu.hidden = true;
    }, 260);
    if (restoreFocus) (lastFocused || toggle).focus();
  };

  toggle.addEventListener('click', () => {
    if (toggle.getAttribute('aria-expanded') === 'true') close();
    else open();
  });
  closeBtn?.addEventListener('click', () => close());
  menu.querySelectorAll<HTMLAnchorElement>('a[href]').forEach((link) => {
    link.addEventListener('click', () => {
      // Navegação normal entre páginas estáticas; apenas limpa o estado visual.
      menu.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      document.documentElement.classList.remove('menu-open');
    });
  });
  menu.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
      return;
    }
    if (event.key !== 'Tab') return;
    const items = focusables();
    if (items.length === 0) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth >= 960 && toggle.getAttribute('aria-expanded') === 'true') close(false);
  });
}

/* ------------------------------------------------------------------ */
/* Revelações progressivas (IntersectionObserver, uma vez)             */
/* ------------------------------------------------------------------ */

function setupReveals(): void {
  const items = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
  if (items.length === 0) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || !('IntersectionObserver' in window)) {
    items.forEach((item) => item.classList.add('is-visible'));
    return;
  }
  document.documentElement.classList.add("revealing");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0, rootMargin: '0px 0px -6% 0px' },
  );
  items.forEach((item) => observer.observe(item));
}

/* ------------------------------------------------------------------ */
/* Fallback de imagens: mantém o layout e avisa que a ilustração faltou */
/* ------------------------------------------------------------------ */

function setupImageFallbacks(): void {
  const markFailed = (img: HTMLImageElement) => {
    const frame = img.closest<HTMLElement>('[data-img-frame]');
    if (!frame || frame.classList.contains('is-failed')) return;
    frame.classList.add('is-failed');
    frame.setAttribute('data-failed', 'true');
  };
  const watch = (img: HTMLImageElement) => {
    if (img.complete) {
      if (img.naturalWidth === 0) markFailed(img);
      return;
    }
    img.addEventListener('error', () => markFailed(img), { once: true });
  };
  document.querySelectorAll<HTMLImageElement>('[data-img-frame] img').forEach(watch);
  // Imagens clonadas no lightbox também recebem o listener via MutationObserver simples.
  const dialog = document.querySelector<HTMLDialogElement>('[data-lightbox]');
  if (dialog) {
    new MutationObserver(() => {
      dialog.querySelectorAll<HTMLImageElement>('img:not([data-watched])').forEach((img) => {
        img.dataset.watched = 'true';
        watch(img);
      });
    }).observe(dialog, { childList: true, subtree: true });
  }
}

/* ------------------------------------------------------------------ */
/* Botões genéricos de copiar valor (ex.: telefone)                    */
/* ------------------------------------------------------------------ */

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* tenta fallback abaixo */
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '-1000px';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

function setupCopyValueButtons(): void {
  document.querySelectorAll<HTMLButtonElement>('[data-copy-value]').forEach((button) => {
    const label = button.querySelector<HTMLElement>('[data-copy-label]');
    const original = label?.textContent || 'Copiar';
    let timer: number | undefined;
    button.addEventListener('click', async () => {
      const value = button.getAttribute('data-copy-value') || '';
      const ok = await copyText(value);
      button.classList.toggle('is-copied', ok);
      if (label) label.textContent = ok ? 'Copiado' : 'Não foi possível copiar';
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (label) label.textContent = original;
        button.classList.remove('is-copied');
      }, 2600);
    });
  });
}

export { copyText, showToast };

export function initGlobal(): void {
  updateSavedCounts();
  syncSaveButtons();
  setupSaveButtons();
  window.addEventListener(INSPIRATIONS_EVENT, () => {
    updateSavedCounts();
    syncSaveButtons();
  });
  window.addEventListener('storage', (event) => {
    if (!event.key || event.key.startsWith('tlc.preview.')) {
      updateSavedCounts();
      syncSaveButtons();
    }
  });
  setupHeader();
  setupReveals();
  setupImageFallbacks();
  setupCopyValueButtons();
  const yearEls = document.querySelectorAll<HTMLElement>('[data-current-year]');
  yearEls.forEach((el) => (el.textContent = '2026'));
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initGlobal);
} else {
  initGlobal();
}
