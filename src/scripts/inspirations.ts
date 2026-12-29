import { inspirationsWithMedia } from '../data/inspirations';
import {
  INSPIRATIONS_EVENT,
  clearInspirations,
  getSavedInspirations,
  removeInspiration,
} from '../lib/inspirations-store';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/* ------------------------------------------------------------------ */
/* Abas de categoria                                                   */
/* ------------------------------------------------------------------ */

function setupTabs(): void {
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-insp-tab]'));
  const cards = Array.from(document.querySelectorAll<HTMLElement>('[data-insp-card]'));
  const countEl = document.querySelector<HTMLElement>('[data-insp-count]');
  if (tabs.length === 0) return;

  const apply = (category: string, announce: boolean): void => {
    let visible = 0;
    cards.forEach((card) => {
      const show = category === 'todas' || card.dataset.category === category;
      card.hidden = !show;
      if (show) visible += 1;
    });
    tabs.forEach((tab) => tab.setAttribute('aria-pressed', String(tab.dataset.inspTab === category)));
    if (countEl && announce) {
      countEl.textContent = `${visible} ${visible === 1 ? 'direção' : 'direções'}`;
    }
  };

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => apply(tab.dataset.inspTab || 'todas', true));
  });
  apply('todas', false);
}

/* ------------------------------------------------------------------ */
/* Painel “Minhas inspirações”                                         */
/* ------------------------------------------------------------------ */

function setupSavedPanel(): void {
  const panel = document.querySelector<HTMLElement>('[data-saved-panel]');
  if (!panel) return;
  const chips = panel.querySelector<HTMLElement>('[data-saved-chips]');
  const word = panel.querySelector<HTMLElement>('[data-saved-panel-word]');

  const render = (): void => {
    const ids = getSavedInspirations();
    const items = ids
      .map((id) => inspirationsWithMedia.find((entry) => entry.id === id))
      .filter((entry): entry is (typeof inspirationsWithMedia)[number] => Boolean(entry));

    panel.hidden = items.length === 0;
    if (word) word.textContent = items.length === 1 ? 'direção salva' : 'direções salvas';
    if (!chips) return;

    chips.innerHTML = items
      .map((item) => {
        const title = escapeHtml(item.title);
        const id = escapeHtml(item.id);
        const thumb = document.querySelector<HTMLTemplateElement>('[data-saved-thumbs]')?.content
          .querySelector<HTMLImageElement>('[data-thumb="' + id + '"]')?.src;
        return `
          <li class="saved-chip">
            <img class="saved-chip__thumb" src="${escapeHtml(thumb || item.media.image.src)}" alt="" width="44" height="52" loading="lazy" decoding="async" />
            <span class="saved-chip__name">${title}</span>
            <button class="saved-chip__remove" type="button" data-remove-inspiration="${id}" aria-label="Remover ${title} das inspirações salvas">
              <svg class="icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M6 6l12 12"/><path d="M18 6L6 18"/></svg>
            </button>
          </li>`;
      })
      .join('');

    const count = panel.querySelector<HTMLElement>('[data-saved-count]');
    if (count) count.textContent = String(items.length);
  };

  panel.addEventListener('click', (event) => {
    const target = event.target as HTMLElement | null;
    const removeBtn = target?.closest<HTMLButtonElement>('[data-remove-inspiration]');
    if (removeBtn) {
      removeInspiration(removeBtn.dataset.removeInspiration || '');
      render();
      return;
    }
    if (target?.closest('[data-clear-inspirations]')) {
      clearInspirations();
      render();
    }
  });

  window.addEventListener(INSPIRATIONS_EVENT, render);
  window.addEventListener('storage', (event) => {
    if (!event.key || event.key.startsWith('tlc.preview.')) render();
  });
  render();
}

function init(): void {
  setupTabs();
  setupSavedPanel();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
