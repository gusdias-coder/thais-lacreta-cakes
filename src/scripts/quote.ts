import { whatsappDraft } from '../lib/whatsapp';
import { inspirationsWithMedia, inspirationCategoryLabels } from '../data/inspirations';
import {
  colorPreferenceOptions,
  extraOptions,
  flavorPreferenceOptions,
  occasionOptions,
  quoteSteps,
  stylePreferenceOptions,
  type ExtraId,
} from '../data/quote-options';
import {
  INSPIRATIONS_EVENT,
  MAX_INSPIRATIONS,
  getSavedInspirations,
  removeInspiration,
  toggleInspiration,
} from '../lib/inspirations-store';
import { QUOTE_KEY, canUseLocalStorage, readJson, removeKey, writeJson } from '../lib/storage';

/* ------------------------------------------------------------------ */
/* Tipos                                                               */
/* ------------------------------------------------------------------ */

interface ExtraState {
  checked: boolean;
  qty: string;
}

interface QuoteState {
  occasion: string;
  date: string;
  noDate: boolean;
  city: string;
  guests: string;
  styles: string[];
  colors: string[];
  flavors: string[];
  restrictions: string;
  otherReferences: string;
  extras: Record<ExtraId, ExtraState>;
  name: string;
  contact: string;
  observations: string;
}

type PersistedData = Pick<
  QuoteState,
  'occasion' | 'date' | 'noDate' | 'city' | 'guests' | 'styles' | 'colors' | 'flavors' | 'extras'
>;

interface QuoteDraft {
  version: 1;
  step: number;
  data: PersistedData;
}

interface FieldError {
  field: string;
  message: string;
  focus: HTMLElement | null;
}

interface StepError {
  step: number;
  error: FieldError;
}

/* ------------------------------------------------------------------ */
/* Utilidades                                                          */
/* ------------------------------------------------------------------ */

const pad = (value: number) => String(value).padStart(2, '0');

function todayISO(): string {
  const now = new Date();
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

function formatDateBR(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return iso || 'A definir';
  return `${match[3]}/${match[2]}/${match[1]}`;
}

function isValidISODate(iso: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function labelFor<T extends string>(options: readonly { id: string; label: string }[], id: T | string): string {
  return options.find((option) => option.id === id)?.label || id;
}

/* ------------------------------------------------------------------ */
/* Inicialização                                                       */
/* ------------------------------------------------------------------ */

function initQuote(): void {
  const form = document.querySelector<HTMLFormElement>('[data-quote-form]');
  if (!form) return;

  const sheet = document.querySelector<HTMLElement>('[data-quote-sheet]');
  const sections = Array.from(form.querySelectorAll<HTMLElement>('.quote-step'));
  const stepButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-step-target]'));
  const stepLabel = document.querySelector<HTMLElement>('[data-step-label]');
  const progressBar = document.querySelector<HTMLElement>('[data-progress-bar]');
  const draftBanner = document.querySelector<HTMLElement>('[data-draft-banner]');
  const storageWarning = document.querySelector<HTMLElement>('[data-storage-warning]');
  const summary = form.querySelector<HTMLElement>('[data-error-summary]');
  const summaryList = form.querySelector<HTMLElement>('[data-error-list]');
  const nextButtons = Array.from(form.querySelectorAll<HTMLButtonElement>('[data-next]'));
  const dateInput = form.querySelector<HTMLInputElement>('[data-date-input]') as HTMLInputElement;
  const noDateInput = form.querySelector<HTMLInputElement>('[data-no-date]') as HTMLInputElement;
  const cityInput = form.querySelector<HTMLInputElement>('#quote-city') as HTMLInputElement;
  const guestsInput = form.querySelector<HTMLInputElement>('#quote-guests') as HTMLInputElement;
  const otherRefsInput = form.querySelector<HTMLTextAreaElement>('#quote-other-references') as HTMLTextAreaElement;
  const restrictionsInput = form.querySelector<HTMLTextAreaElement>('#quote-restrictions') as HTMLTextAreaElement;
  const nameInput = form.querySelector<HTMLInputElement>('#quote-name') as HTMLInputElement;
  const contactInput = form.querySelector<HTMLInputElement>('#quote-contact') as HTMLInputElement;
  const observationsInput = form.querySelector<HTMLTextAreaElement>('#quote-observations') as HTMLTextAreaElement;
  const custom = form.querySelector<HTMLInputElement>('#custom-color')!;
  const colorField = form.querySelector<HTMLElement>('[data-custom-color]')!;
  const colorNames = (state: QuoteState) => state.colors.map(id =>
    id === 'outras' && custom.value.trim() ? custom.value.trim() : labelFor(colorPreferenceOptions, id));
  const styleChecks = Array.from(form.querySelectorAll<HTMLInputElement>('input[name="styles"]'));
  const savedContainer = form.querySelector<HTMLElement>('[data-quote-saved]');
  const savedEmpty = form.querySelector<HTMLElement>('[data-quote-saved-empty]');
  const addGrid = form.querySelector<HTMLElement>('[data-quote-add-grid]');
  const refsFeedback = form.querySelector<HTMLElement>('[data-quote-refs-feedback]');
  const reviewBlocks = form.querySelector<HTMLElement>('[data-review-blocks]');
  const outputEl = form.querySelector<HTMLElement>('[data-quote-output]');
  const feedbackEl = form.querySelector<HTMLElement>('[data-quote-feedback]');
  const copyBtn = form.querySelector<HTMLButtonElement>('[data-copy-quote]');
  const copyLabel = form.querySelector<HTMLElement>('[data-copy-label]');
  const resetDialog = document.querySelector<HTMLDialogElement>('[data-reset-dialog]');
  const resetCancel = resetDialog?.querySelector<HTMLButtonElement>('[data-reset-cancel]');
  const resetConfirm = resetDialog?.querySelector<HTMLButtonElement>('[data-confirm-reset]');

  if (!dateInput || !noDateInput) return;

  let currentStep = 1;
  let maxReached = 1;
  let storageOK = true;
  let copyResetTimer: number | undefined;

  /* ---------------------------------------------------------------- */
  /* Leitura e aplicação de estado                                    */
  /* ---------------------------------------------------------------- */

  const checkedValues = (name: string): string[] =>
    Array.from(form.querySelectorAll<HTMLInputElement>(`input[name="${name}"]:checked`)).map((input) => input.value);

  const extraCheck = (id: ExtraId): HTMLInputElement =>
    form.querySelector<HTMLInputElement>(`[data-extra-check="${id}"]`) as HTMLInputElement;
  const extraQty = (id: ExtraId): HTMLInputElement | null =>
    form.querySelector<HTMLInputElement>(`#extra-qty-${id}`);
  const extraQtyWrap = (id: ExtraId): HTMLElement | null =>
    form.querySelector<HTMLElement>(`[data-extra-qty="${id}"]`);

  const readState = (): QuoteState => {
    const extras = {} as Record<ExtraId, ExtraState>;
    extraOptions.forEach((option) => {
      const check = extraCheck(option.id);
      const qty = extraQty(option.id);
      extras[option.id] = {
        checked: Boolean(check?.checked),
        qty: qty ? qty.value.trim() : '',
      };
    });
    return {
      occasion: form.querySelector<HTMLInputElement>('input[name="occasion"]:checked')?.value || '',
      date: dateInput.value,
      noDate: noDateInput.checked,
      city: cityInput.value,
      guests: guestsInput.value,
      styles: checkedValues('styles'),
      colors: checkedValues('colors'),
      flavors: checkedValues('flavors'),
      restrictions: restrictionsInput.value,
      otherReferences: otherRefsInput.value,
      extras,
      name: nameInput.value,
      contact: contactInput.value,
      observations: observationsInput.value,
    };
  };

  const syncExtra = (id: ExtraId): void => {
    const check = extraCheck(id);
    const wrap = extraQtyWrap(id);
    const qty = extraQty(id);
    if (!check) return;
    if (wrap) wrap.hidden = !check.checked;
    if (qty) qty.disabled = !check.checked;
    if (!check.checked) {
      const error = form.querySelector<HTMLElement>(`[data-error-for="extra-${id}"]`);
      if (error) {
        error.hidden = true;
        error.textContent = '';
      }
      qty?.removeAttribute('aria-invalid');
      form.querySelector(`[data-extra="${id}"]`)?.classList.remove('has-error');
    }
  };

  const syncNoDate = (): void => {
    dateInput.disabled = noDateInput.checked;
  };

  const applyPersisted = (data: PersistedData): void => {
    form.querySelectorAll<HTMLInputElement>('input[name="occasion"]').forEach((radio) => {
      radio.checked = radio.value === data.occasion;
    });
    dateInput.value = data.date;
    noDateInput.checked = data.noDate;
    syncNoDate();
    cityInput.value = data.city;
    guestsInput.value = data.guests;
    styleChecks.forEach((check) => {
      check.checked = data.styles.includes(check.value);
    });
    form.querySelectorAll<HTMLInputElement>('input[name="colors"]').forEach((check) => {
      check.checked = data.colors.includes(check.value);
    });
    form.querySelectorAll<HTMLInputElement>('input[name="flavors"]').forEach((check) => {
      check.checked = data.flavors.includes(check.value);
    });
    extraOptions.forEach((option) => {
      const check = extraCheck(option.id);
      const qty = extraQty(option.id);
      const saved = data.extras?.[option.id];
      if (check) check.checked = Boolean(saved?.checked);
      if (qty) qty.value = saved?.qty || '';
      syncExtra(option.id);
    });
  };

  const buildDraft = (): QuoteDraft => {
    const state = readState();
    const data: PersistedData = {
      occasion: state.occasion,
      date: state.date,
      noDate: state.noDate,
      city: state.city,
      guests: state.guests,
      styles: state.styles,
      colors: state.colors,
      flavors: state.flavors,
      extras: state.extras,
    };
    return { version: 1, step: Math.min(currentStep, 4), data };
  };

  const showStorageWarning = (): void => {
    if (storageWarning) storageWarning.hidden = false;
  };

  const saveDraft = (): void => {
    if (!storageOK) return;
    const ok = writeJson(QUOTE_KEY, buildDraft());
    if (!ok) {
      storageOK = false;
      showStorageWarning();
    }
  };

  /* ---------------------------------------------------------------- */
  /* Validação                                                        */
  /* ---------------------------------------------------------------- */

  const firstOccasionRadio = (): HTMLElement | null =>
    form.querySelector<HTMLInputElement>('input[name="occasion"]') || null;
  const firstStyleCheck = (): HTMLElement | null => styleChecks[0] || null;

  const parseGuests = (value: string, emptyMessage: string, field: string, focus: HTMLElement | null, input?: HTMLInputElement): FieldError | null => {
    const raw = value.trim();
    if (input?.validity.badInput) {
      return { field, message: 'Informe um número inteiro.', focus };
    }
    if (!raw) return { field, message: emptyMessage, focus };
    const numeric = Number(raw);
    if (!Number.isFinite(numeric) || !Number.isInteger(numeric)) {
      return { field, message: 'Use um número inteiro, sem vírgulas ou casas decimais.', focus };
    }
    if (numeric < 1) {
      return { field, message: 'O número precisa ser maior que zero.', focus };
    }
    if (numeric > 100000) {
      return { field, message: 'Informe no máximo 100 000.', focus };
    }
    return null;
  };

  const validateStep = (step: number, state: QuoteState): FieldError[] => {
    const errors: FieldError[] = [];

    if (step === 1) {
      if (!state.occasion) {
        errors.push({ field: 'occasion', message: 'Escolha a ocasião da celebração.', focus: firstOccasionRadio() });
      }
      if (!state.noDate) {
        if (!state.date) {
          errors.push({
            field: 'date',
            message: 'Informe a data do evento ou marque “Ainda não tenho data definida”.',
            focus: dateInput,
          });
        } else if (!isValidISODate(state.date)) {
          errors.push({ field: 'date', message: 'Informe uma data válida.', focus: dateInput });
        } else if (state.date < todayISO()) {
          errors.push({ field: 'date', message: 'A data precisa ser hoje ou uma data futura.', focus: dateInput });
        }
      }
    }

    if (step === 2) {
      const city = state.city.trim();
      if (!city) {
        errors.push({ field: 'city', message: 'Informe a cidade ou o local da celebração.', focus: cityInput });
      } else if (city.length < 2) {
        errors.push({ field: 'city', message: 'Informe ao menos 2 caracteres.', focus: cityInput });
      }
      const guestError = parseGuests(
        state.guests,
        'Informe o número aproximado de convidados.',
        'guests',
        guestsInput,
        guestsInput,
      );
      if (guestError) errors.push(guestError);
    }

    if (step === 3) {
      if (state.styles.length === 0) {
        errors.push({ field: 'styles', message: 'Escolha ao menos um estilo — ou “Ainda não sei”.', focus: firstStyleCheck() });
      }
    }

    if (step === 4) {
      extraOptions.forEach((option) => {
        if (!option.quantityLabel) return;
        const extra = state.extras[option.id];
        if (!extra.checked) return;
        const qtyInput = extraQty(option.id);
        if (!extra.qty && !qtyInput?.validity.badInput) return;
        const noun = option.id === 'doces' ? 'doces' : 'fatias';
        const error = parseGuests(
          extra.qty,
          `Informe a quantidade aproximada de ${noun}.`,
          `extra-${option.id}`,
          qtyInput,
          qtyInput || undefined,
        );
        if (error) errors.push(error);
      });
    }

    if (step === 5) {
      if (state.name.trim().length < 2) {
        const empty = state.name.trim().length === 0;
        errors.push({
          field: 'name',
          message: empty ? 'Informe como a Thais deve chamar você.' : 'Informe ao menos 2 caracteres no nome.',
          focus: nameInput,
        });
      }

      const contact = state.contact.trim();
      if (!contact) {
        errors.push({
          field: 'contact',
          message: 'Informe um WhatsApp com DDD ou um e-mail para retorno.',
          focus: contactInput,
        });
      } else if (contact.includes('@')) {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(contact)) {
          errors.push({ field: 'contact', message: 'Informe um e-mail válido.', focus: contactInput });
        }
      } else {
        let digits = contact.replace(/\D/g, '');
        if ((digits.length === 12 || digits.length === 13) && digits.startsWith('55')) {
          digits = digits.slice(2);
        }
        if (!/^\+?[\d\s().-]+$/.test(contact) || !/^[1-9]\d{9,10}$/.test(digits)) {
          errors.push({
            field: 'contact',
            message: 'Informe um WhatsApp válido com DDD (10 ou 11 dígitos) ou um e-mail.',
            focus: contactInput,
          });
        }
      }
    }

    return errors;
  };

  const validateAllSteps = (): StepError[] => {
    const state = readState();
    const all: StepError[] = [];
    for (let step = 1; step <= 5; step += 1) {
      validateStep(step, state).forEach((error) => all.push({ step, error }));
    }
    return all;
  };

  /* ---------------------------------------------------------------- */
  /* Erros                                                            */
  /* ---------------------------------------------------------------- */

  const inputsForField = (field: string): HTMLElement[] => {
    if (field === 'occasion') return Array.from(form.querySelectorAll<HTMLElement>('input[name="occasion"]'));
    if (field === 'styles') return styleChecks;
    if (field === 'date') return [dateInput, noDateInput];
    if (field === 'city') return [cityInput];
    if (field === 'guests') return [guestsInput];
    if (field === 'name') return [nameInput];
    if (field === 'contact') return [contactInput];
    if (field.startsWith('extra-')) {
      const id = field.replace('extra-', '') as ExtraId;
      const qty = extraQty(id);
      return qty ? [qty] : [];
    }
    return [];
  };

  const clearErrors = (): void => {
    form.querySelectorAll<HTMLElement>('.field-error').forEach((error) => {
      error.hidden = true;
      error.textContent = '';
    });
    form.querySelectorAll<HTMLElement>('.has-error').forEach((el) => el.classList.remove('has-error'));
    form.querySelectorAll<HTMLElement>('[aria-invalid="true"]').forEach((el) => el.removeAttribute('aria-invalid'));
    if (summary) summary.hidden = true;
    if (summaryList) summaryList.innerHTML = '';
  };

  const showErrors = (errors: FieldError[]): void => {
    clearErrors();
    if (errors.length === 0) return;

    errors.forEach((error) => {
      const errorEl = form.querySelector<HTMLElement>(`[data-error-for="${error.field}"]`);
      if (errorEl) {
        errorEl.textContent = error.message;
        errorEl.hidden = false;
      }
      const wrapper =
        errorEl?.closest<HTMLElement>('.extra') ||
        form.querySelector<HTMLElement>(`[data-field="${error.field}"]`) ||
        errorEl?.closest<HTMLElement>('.field');
      wrapper?.classList.add('has-error');
      inputsForField(error.field).forEach((input) => input.setAttribute('aria-invalid', 'true'));

      if (summaryList) {
        const li = document.createElement('li');
        li.textContent = error.message;
        summaryList.appendChild(li);
      }
    });

    if (summary) {
      summary.hidden = false;
      summary.scrollIntoView({ block: 'nearest' });
    }
    errors[0]?.focus?.focus({ preventScroll: false });
  };

  /* ---------------------------------------------------------------- */
  /* Resumo lateral / mobile                                          */
  /* ---------------------------------------------------------------- */

  const setAll = (selector: string, value: string): void => {
    document.querySelectorAll<HTMLElement>(selector).forEach((el) => {
      el.textContent = value;
    });
  };

  const updateSummary = (): void => {
    const state = readState();
    const occasionLabel = state.occasion ? labelFor(occasionOptions, state.occasion) : 'A definir';
    const dateLabel = state.noDate
      ? 'Ainda não tenho data definida'
      : state.date && isValidISODate(state.date)
        ? formatDateBR(state.date)
        : 'A definir';
    const styleLabels = state.styles.map((style) => labelFor(stylePreferenceOptions, style));
    const guestLabel = state.guests.trim() ? `${state.guests.trim()} convidados` : 'A definir';

    setAll('[data-mini-occasion]', occasionLabel);
    setAll('[data-mini-date]', dateLabel);
    setAll('[data-mini-city]', state.city.trim() || 'A definir');
    setAll('[data-mini-guests]', guestLabel);
    setAll('[data-mini-styles]', styleLabels.length ? styleLabels.join(', ') : 'A definir');
    setAll('[data-mini-saved]', String(getSavedInspirations().length));

    colorField.hidden = !state.colors.includes('outras');
    setAll('[data-mini-colors]', colorNames(state).join(', ') || 'A definir');
    setAll('[data-mini-flavors]', flavorsLabels(state, false).join(', ') || 'A definir');
    setAll('[data-mini-extras]', extrasLabels(state).join(', ') || 'Sem extras');
    updateStepper();
  };

  /* ---------------------------------------------------------------- */
  /* Stepper e navegação                                              */
  /* ---------------------------------------------------------------- */

  const updateStepper = (): void => {
    const allValid = validateAllSteps().length === 0;
    stepButtons.forEach((button) => {
      const target = Number(button.dataset.stepTarget);
      let enabled = target === 1 || target <= maxReached;
      if (target === 6) enabled = maxReached >= 6 && allValid;
      button.disabled = !enabled;
      button.classList.toggle('is-current', target === currentStep);
      if (target === currentStep) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
      button.classList.toggle('is-reached', target < 6 && target <= maxReached && target !== currentStep);
    });
  };

  const focusStep = (step: number, scroll: boolean): void => {
    const section = sections.find((item) => Number(item.dataset.step) === step);
    const heading = section?.querySelector<HTMLElement>('[data-step-title]');
    heading?.focus({ preventScroll: true });
    if (scroll && sheet) {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const top = sheet.getBoundingClientRect().top + window.scrollY - 92;
      window.scrollTo({ top: Math.max(0, top), behavior: reduced ? 'auto' : 'smooth' });
    }
  };

  const goToStep = (step: number, options: { focus?: boolean; scroll?: boolean } = {}): void => {
    const { focus = true, scroll = true } = options;
    currentStep = step;
    sections.forEach((section) => {
      section.classList.toggle('is-active', Number(section.dataset.step) === step);
    });

    const meta = quoteSteps.find((item) => item.id === step);
    if (stepLabel) {
      stepLabel.textContent =
        step === 6 ? 'Revisão final · confira antes de copiar' : `Etapa ${step} de 6 · ${meta?.title || ''}`;
    }
    if (progressBar) {
      progressBar.style.transform = `scaleX(${step / 6})`;
    }

    const isReview = step === 6;
    nextButtons.forEach(button => {
      const label = button.querySelector('[data-next-label]');
      if (label) label.textContent = maxReached === 6 ? 'Voltar à revisão' :
        step === 5 ? 'Revisar pedido' : 'Continuar';
    });
    if (!isReview) {
      reviewBlocks?.replaceChildren();
      outputEl?.replaceChildren();
      form.querySelector('[data-whatsapp]')?.removeAttribute('href');
    }

    if (isReview) renderReview();
    updateSummary();

    if (focus) focusStep(step, scroll);
  };

  const openResetDialog = (): void => {
    if (resetDialog && typeof resetDialog.showModal === 'function') {
      resetDialog.showModal();
      resetCancel?.focus();
      return;
    }
    if (window.confirm('Apagar o rascunho deste pedido? As inspirações salvas continuam guardadas.')) {
      performReset();
    }
  };

  const performReset = (): void => {
    removeKey(QUOTE_KEY);
    form.reset();
    dateInput.disabled = false;
    extraOptions.forEach((option) => {
      const qty = extraQty(option.id);
      if (qty) qty.value = '';
      syncExtra(option.id);
    });
    clearErrors();
    if (draftBanner) draftBanner.hidden = true;
    if (refsFeedback) refsFeedback.textContent = '';
    if (feedbackEl) feedbackEl.textContent = '';
    if (outputEl) outputEl.textContent = '';
    if (reviewBlocks) reviewBlocks.innerHTML = '';
    if (copyLabel) copyLabel.textContent = 'Copiar solicitação';
    currentStep = 1;
    maxReached = 1;
    renderSavedRefs();
    goToStep(1, { focus: true, scroll: true });
    // Não regrava um rascunho vazio: o próximo preenchimento volta a salvar.
  };

  /* ---------------------------------------------------------------- */
  /* Inspirações salvas (etapa 4)                                     */
  /* ---------------------------------------------------------------- */

  const savedIcon = (id: string): string => {
    const saved = getSavedInspirations().includes(id);
    if (saved) {
      return '<svg class="icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
    }
    return '<svg class="icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 5v14"/><path d="M5 12h14"/></svg>';
  };

  function renderSavedRefs(): void {
    if (!savedContainer || !addGrid) return;
    const ids = getSavedInspirations();
    const savedItems = ids
      .map((id) => inspirationsWithMedia.find((item) => item.id === id))
      .filter((item): item is (typeof inspirationsWithMedia)[number] => Boolean(item));

    savedContainer.innerHTML = savedItems
      .map(
        (item) => `
          <span class="quote-chip">
            <span class="quote-chip__name">${escapeHtml(item.title)}</span>
            <button class="quote-chip__remove" type="button" data-quote-remove-ref="${escapeHtml(item.id)}" aria-label="Remover ${escapeHtml(item.title)} das inspirações salvas">
              <svg class="icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M6 6l12 12"/><path d="M18 6L6 18"/></svg>
            </button>
          </span>`,
      )
      .join('');

    if (savedEmpty) savedEmpty.hidden = savedItems.length > 0;

    addGrid.innerHTML = inspirationsWithMedia
      .map((item) => {
        const saved = ids.includes(item.id);
        const atLimit = !saved && ids.length >= MAX_INSPIRATIONS;
        return `
          <button class="quote-add__btn${saved ? ' is-saved' : ''}" type="button" data-quote-add-ref="${escapeHtml(item.id)}" aria-pressed="${saved ? 'true' : 'false'}"${atLimit ? ' aria-disabled="true"' : ''}>
            <span class="quote-add__mark" aria-hidden="true">${savedIcon(item.id)}</span>
            <span class="quote-add__text">
              <span class="quote-add__title">${escapeHtml(item.title)}</span>
              <span class="quote-add__meta">${escapeHtml(inspirationCategoryLabels[item.category])}</span>
            </span>
          </button>`;
      })
      .join('');
    const thumbs = document.querySelector<HTMLTemplateElement>('[data-reference-thumbs]')?.content;
    addGrid.querySelectorAll<HTMLButtonElement>('[data-quote-add-ref]').forEach(button => {
      const photo = thumbs?.querySelector('[data-thumb="' + button.dataset.quoteAddRef + '"]');
      if (photo) button.prepend(photo.cloneNode(true));
    });
  }

  /* ---------------------------------------------------------------- */
  /* Resumo comercial em texto e revisão                                        */
  /* ---------------------------------------------------------------- */

  const getSavedTitles = (): string[] =>
    getSavedInspirations()
      .map((id) => inspirationsWithMedia.find((item) => item.id === id)?.title)
      .filter((title): title is string => Boolean(title));

  const extrasLabels = (state: QuoteState): string[] => {
    const items: string[] = [];
    extraOptions.forEach((option) => {
      const extra = state.extras[option.id];
      if (!extra.checked) return;
      items.push(option.label + (extra.qty ? ' (aprox. ' + extra.qty + ')' : ' (quantidade a definir)'));
    });
    return items;
  };

  const flavorsLabels = (state: QuoteState, detailed: boolean): string[] =>
    state.flavors.map((id) => {
      const option = flavorPreferenceOptions.find((item) => item.id === id);
      if (!option) return id;
      if (detailed && option.historical) return `${option.label} (evento 2026 · disponibilidade a confirmar)`;
      return option.label;
    });

  const buildSummaryText = (): string => {
    const state = readState();
    const occasionLabel = state.occasion ? labelFor(occasionOptions, state.occasion) : 'A definir';
    const dateText = state.noDate
      ? 'Ainda não tenho data definida'
      : `${state.date ? formatDateBR(state.date) : 'A definir'} (disponibilidade a confirmar)`;
    const styles = state.styles.map((style) => labelFor(stylePreferenceOptions, style));
    const colors = colorNames(state);
    const flavors = flavorsLabels(state, true);
    const saves = getSavedTitles();
    const extras = extrasLabels(state);

    const lines = [
      'Olá, Thais! Gostaria de solicitar um orçamento.',
      '',
      'EVENTO',
      occasionLabel + ' · ' + dateText,
      state.city.trim() + ' · cerca de ' + state.guests + ' convidados',
      '',
      'BOLO E MESA',
      'Estilo: ' + styles.join(', '),
      colors.length && 'Cores: ' + colors.join(', '),
      flavors.length && 'Sabores de interesse: ' + flavors.join('; '),
      state.restrictions.trim().length && 'Restrições a avaliar: ' + state.restrictions.trim(),
      saves.length && 'Inspirações ilustrativas: ' + saves.join('; '),
      state.otherReferences.trim().length && 'Referências: ' + state.otherReferences.trim(),
      extras.length && 'Complementos: ' + extras.join('; '),
      state.observations.trim().length && 'Observações: ' + state.observations.trim(),
      '',
      'CONTATO',
      state.name.trim() + ' · ' + state.contact.trim(),
      '',
      'Poderia confirmar a disponibilidade, o valor e as condições?',
      '[Prévia demonstrativa · sem envio ou reserva.]',
    ];
    return lines.filter(line => line !== 0).join('\n');
  };

  const renderReview = (): void => {
    if (!reviewBlocks || !outputEl) return;
    const state = readState();
    const occasionLabel = state.occasion ? labelFor(occasionOptions, state.occasion) : 'A definir';
    const dateText = state.noDate
      ? 'Ainda não tenho data definida'
      : `${state.date ? formatDateBR(state.date) : 'A definir'} · disponibilidade a confirmar`;
    const styleLabels = state.styles.map((style) => labelFor(stylePreferenceOptions, style));
    const colorLabels = colorNames(state);
    const flavorText = flavorsLabels(state, true);
    const saves = getSavedTitles();
    const extras = extrasLabels(state);

    const blocks: { step: number; title: string; rows: [string, string][] }[] = [
      {
        step: 1,
        title: 'A ocasião',
        rows: [
          ['Ocasião', occasionLabel],
          ['Data', dateText],
        ],
      },
      {
        step: 2,
        title: 'O encontro',
        rows: [
          ['Local', state.city.trim() || 'A definir'],
          ['Convidados', `cerca de ${state.guests.trim() || 'a definir'}`],
        ],
      },
      {
        step: 3,
        title: 'O estilo',
        rows: [
          ['Estilo visual', styleLabels.length ? styleLabels.join(', ') : 'A definir'],
          ['Cores', colorLabels.length ? colorLabels.join(', ') : 'A definir'],
          ['Sabores de interesse', flavorText.length ? flavorText.join('; ') : 'A definir'],
          ['Restrições alimentares', state.restrictions.trim() || 'Nenhuma informada'],
        ],
      },
      {
        step: 4,
        title: 'As referências',
        rows: [
          ['Inspirações salvas', saves.length ? saves.join('; ') : 'Nenhuma salva'],
          ['Outras referências', state.otherReferences.trim() || 'Nenhuma informada'],
          ['Complementos', extras.length ? extras.join('; ') : 'Nenhum complemento por enquanto'],
        ],
      },
      {
        step: 5,
        title: 'O contato',
        rows: [
          ['Nome', state.name.trim() || 'A definir'],
          ['Contato', state.contact.trim() || 'A definir'],
          ['Observações', state.observations.trim() || 'Nenhuma'],
        ],
      },
    ];

    reviewBlocks.innerHTML = blocks
      .map(
        (block) => `
          <article class="review-block">
            <header class="review-block__head">
              <h3 class="h3">${String(block.step).padStart(2, '0')} · ${escapeHtml(block.title)}</h3>
              <button class="text-link" type="button" data-edit-step="${block.step}">
                Editar
                <span class="sr-only"> ${escapeHtml(block.title)}</span>
              </button>
            </header>
            <dl class="review-block__list">
              ${block.rows
                .map(
                  ([label, value]) => `
                    <div>
                      <dt>${escapeHtml(label)}</dt>
                      <dd>${escapeHtml(value)}</dd>
                    </div>`,
                )
                .join('')}
            </dl>
          </article>`,
      )
      .join('');

    outputEl.textContent = buildSummaryText();
    const channel = form.querySelector<HTMLAnchorElement>('[data-whatsapp]');
    const destination = whatsappDraft(outputEl.textContent);
    if (channel) {
      channel.hidden = !destination;
      if (destination) channel.href = destination;
      else channel.removeAttribute('href');
    }
    if (feedbackEl) feedbackEl.textContent = '';
    if (copyLabel) copyLabel.textContent = 'Copiar solicitação';
  };

  /* ---------------------------------------------------------------- */
  /* Copiar / baixar (100% local)                                     */
  /* ---------------------------------------------------------------- */

  const selectOutput = (): void => {
    if (!outputEl) return;
    try {
      const range = document.createRange();
      range.selectNodeContents(outputEl);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
    } catch {
      /* seleção manual continua disponível */
    }
  };

  const copyToClipboard = async (text: string): Promise<boolean> => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      /* tenta o fallback abaixo */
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
  };

  const handleCopy = async (): Promise<void> => {
    const text = outputEl?.textContent || '';
    const ok = await copyToClipboard(text);
    window.clearTimeout(copyResetTimer);
    if (ok) {
      if (copyLabel) copyLabel.textContent = 'Solicitação copiada';
      if (feedbackEl) feedbackEl.textContent = 'Solicitação copiada. Ela não foi enviada — cole onde quiser para revisar.';
      if (copyBtn) copyBtn.classList.add('is-copied');
      copyResetTimer = window.setTimeout(() => {
        if (copyLabel) copyLabel.textContent = 'Copiar solicitação';
        if (copyBtn) copyBtn.classList.remove('is-copied');
      }, 2800);
    } else {
      selectOutput();
      if (copyLabel) copyLabel.textContent = 'Selecione e copie';
      if (feedbackEl) {
        feedbackEl.textContent =
          'Não foi possível copiar automaticamente. O texto foi selecionado: use Ctrl+C (Windows) ou Cmd+C (Mac).';
      }
    }
  };

  const handleDownload = (): void => {
    const text = outputEl?.textContent || '';
    try {
      const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'previa-solicitacao-thais-lacreta.txt';
      link.rel = 'noopener';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      if (feedbackEl) {
        feedbackEl.textContent = 'Arquivo previa-solicitacao-thais-lacreta.txt gerado no seu dispositivo. Nada foi enviado.';
      }
    } catch {
      if (feedbackEl) feedbackEl.textContent = 'Não foi possível gerar o arquivo. Selecione o texto e copie manualmente.';
    }
  };

  /* ---------------------------------------------------------------- */
  /* Eventos                                                          */
  /* ---------------------------------------------------------------- */

  const onFormChange = (event: Event): void => {
    const target = event.target as HTMLInputElement | HTMLTextAreaElement | null;
    if (target instanceof HTMLInputElement) {
      if (target.matches('[data-no-date]')) syncNoDate();
      if (target.matches('[data-style-check]')) {
        if (target.value === 'nao_sei' && target.checked) {
          styleChecks.forEach((check) => {
            if (check !== target) check.checked = false;
          });
        } else if (target.checked) {
          const naoSei = styleChecks.find((check) => check.value === 'nao_sei');
          if (naoSei) naoSei.checked = false;
        }
      }
      if (target.name === 'flavors' && target.checked) {
        const exclusive = ['sem_preferencia', 'prefiro_conversar'];
        form.querySelectorAll<HTMLInputElement>('input[name="flavors"]').forEach(item => {
          if (item !== target && (exclusive.includes(target.value) || exclusive.includes(item.value))) item.checked = false;
        });
      }
      if (target.matches('[data-extra-check]')) {
        syncExtra(target.value as ExtraId);
      }
    }
    clearErrors();
    updateSummary();
    saveDraft();
  };

  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('keydown', event => {
    if (event.key !== 'Enter' || event.isComposing || !(event.target instanceof HTMLInputElement)) return;
    event.preventDefault();
    form.querySelector<HTMLButtonElement>('.is-active [data-next]')?.click();
  });
  form.addEventListener('input', onFormChange);
  form.addEventListener('change', onFormChange);

  form.addEventListener('click', (event) => {
    const target = event.target as HTMLElement | null;
    if (!target) return;

    /* Avançar */
    if (target.closest('[data-next]')) {
      const state = readState();
      const errors = validateStep(currentStep, state);
      if (errors.length > 0) {
        showErrors(errors);
        return;
      }
      clearErrors();
      if (currentStep < 5 && maxReached < 6) {
        const next = currentStep + 1;
        maxReached = Math.max(maxReached, next);
        goToStep(next);
        saveDraft();
      } else {
        const allErrors = validateAllSteps();
        if (allErrors.length > 0) {
          const firstStep = allErrors[0].step;
          const stepErrors = allErrors.filter((item) => item.step === firstStep).map((item) => item.error);
          clearErrors();
          goToStep(firstStep, { focus: false, scroll: true });
          showErrors(stepErrors);
          return;
        }
        maxReached = 6;
        goToStep(6);
        saveDraft();
      }
      return;
    }

    /* Voltar */
    if (target.closest('[data-prev]')) {
      if (currentStep > 1) {
        clearErrors();
        goToStep(currentStep - 1);
        saveDraft();
      }
      return;
    }

    /* Editar bloco na revisão */
    const editBtn = target.closest<HTMLElement>('[data-edit-step]');
    if (editBtn) {
      const step = Number(editBtn.dataset.editStep);
      if (step >= 1 && step <= 5) {
        clearErrors();
        goToStep(step);
      }
      return;
    }

    /* Inspirações salvas */
    if (savedContainer) {
      const removeBtn = target.closest<HTMLButtonElement>('[data-quote-remove-ref]');
      if (removeBtn) {
        const removedId = removeBtn.dataset.quoteRemoveRef || '';
        removeInspiration(removedId);
        if (refsFeedback) refsFeedback.textContent = '';
        addGrid?.querySelector<HTMLButtonElement>('[data-quote-add-ref="' + CSS.escape(removedId) + '"]')?.focus();
        return;
      }
    }
    if (addGrid) {
      const addBtn = target.closest<HTMLButtonElement>('[data-quote-add-ref]');
      if (addBtn) {
        const id = addBtn.dataset.quoteAddRef || '';
        const result = toggleInspiration(id);
        if (result.limitReached) {
          if (refsFeedback) {
            refsFeedback.textContent = `Você já salvou ${MAX_INSPIRATIONS} inspirações. Remova uma para adicionar outra.`;
          }
          return;
        }
        if (refsFeedback) {
          refsFeedback.textContent = result.persisted
            ? ''
            : 'Não foi possível gravar neste navegador; a seleção vale só nesta aba.';
        }
        // Mantém o foco no botão equivalente após a regravação da grade.
        const nextBtn = addGrid.querySelector<HTMLButtonElement>(`[data-quote-add-ref="${CSS.escape(id)}"]`);
        nextBtn?.focus();
        return;
      }
    }

    /* Copiar / baixar / recomeçar (revisão) */
    if (target.closest('[data-copy-quote]')) {
      void handleCopy();
      return;
    }
    if (target.closest('[data-download-quote]')) {
      handleDownload();
      return;
    }
  });

  /* Stepper */
  stepButtons.forEach((button) => {
    button.addEventListener('click', () => {
      if (button.disabled) return;
      const target = Number(button.dataset.stepTarget);
      if (target === currentStep) return;
      if (target === 6) {
        const allErrors = validateAllSteps();
        if (allErrors.length > 0) {
          const firstStep = allErrors[0].step;
          clearErrors();
          goToStep(firstStep, { focus: false });
          showErrors(allErrors.filter((item) => item.step === firstStep).map((item) => item.error));
          return;
        }
      }
      clearErrors();
      goToStep(target);
    });
  });

  /* Recomeçar: botão do aviso de rascunho e da revisão */
  document.addEventListener('click', (event) => {
    const target = event.target as HTMLElement | null;
    if (!target) return;
    if (target.closest('[data-quote-reset]')) {
      openResetDialog();
    }
  });

  resetCancel?.addEventListener('click', () => resetDialog?.close());
  resetConfirm?.addEventListener('click', () => {
    resetDialog?.close();
    performReset();
  });
  resetDialog?.addEventListener('click', (event) => {
    if (event.target === resetDialog) resetDialog.close();
  });

  /* Inspirações alteradas em outra parte da página/aba */
  window.addEventListener(INSPIRATIONS_EVENT, () => {
    renderSavedRefs();
    updateSummary();
    if (currentStep === 6) renderReview();
  });

  /* ---------------------------------------------------------------- */
  /* Inicialização                                                    */
  /* ---------------------------------------------------------------- */

  storageOK = canUseLocalStorage();
  if (!storageOK) showStorageWarning();

  form.reset();
  dateInput.min = todayISO();

  const rawDraft = storageOK ? readJson<unknown>(QUOTE_KEY, null) : null;
  if (rawDraft && typeof rawDraft === 'object') {
    const draft = rawDraft as Partial<QuoteDraft>;
    if (draft.version === 1 && draft.data && typeof draft.data === 'object') {
      const data = draft.data as Partial<PersistedData>;
      const restored: PersistedData = {
        occasion: typeof data.occasion === 'string' ? data.occasion : '',
        date: typeof data.date === 'string' ? data.date : '',
        noDate: data.noDate === true,
        city: typeof data.city === 'string' ? data.city : '',
        guests: typeof data.guests === 'string' ? data.guests : '',
        styles: Array.isArray(data.styles) ? data.styles.filter((v): v is string => typeof v === 'string') : [],
        colors: Array.isArray(data.colors) ? data.colors.filter((v): v is string => typeof v === 'string') : [],
        flavors: Array.isArray(data.flavors) ? data.flavors.filter((v): v is string => typeof v === 'string') : [],
        extras: {
          doces: {
            checked: Boolean(data.extras?.doces?.checked),
            qty: typeof data.extras?.doces?.qty === 'string' ? data.extras.doces.qty : '',
          },
          fatias: {
            checked: Boolean(data.extras?.fatias?.checked),
            qty: typeof data.extras?.fatias?.qty === 'string' ? data.extras.fatias.qty : '',
          },
        },
      };
      const hasContent = Boolean(
        restored.occasion ||
          restored.date ||
          restored.noDate ||
          restored.city.trim() ||
          restored.guests.trim() ||
          restored.styles.length ||
          restored.colors.length ||
          restored.flavors.length ||
          restored.extras.doces.checked ||
          restored.extras.fatias.checked ||
          restored.extras.doces.qty ||
          restored.extras.fatias.qty,
      );
      if (hasContent) {
        applyPersisted(restored);
        const savedStep = Number(draft.step);
        currentStep = Number.isInteger(savedStep) ? Math.min(4, Math.max(1, savedStep)) : 1;
        maxReached = currentStep;
        if (draftBanner) draftBanner.hidden = false;
        saveDraft(); // descarta campos livres de rascunhos antigos
      } else {
        removeKey(QUOTE_KEY);
      }
    }
  }

  renderSavedRefs();
  goToStep(currentStep, { focus: false, scroll: false });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initQuote);
} else {
  initQuote();
}

export { initQuote };
