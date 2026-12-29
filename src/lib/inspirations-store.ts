import { INSPIRATIONS_KEY, readJson, writeJson } from './storage';

export const INSPIRATIONS_EVENT = 'tlc:inspirations-change';
export const MAX_INSPIRATIONS = 8;

let memoryFallback: string[] | null = null;

export function getSavedInspirations(): string[] {
  if (memoryFallback) return [...memoryFallback];
  const stored = readJson<unknown>(INSPIRATIONS_KEY, []);
  const list = Array.isArray(stored)
    ? stored.filter((item): item is string => typeof item === 'string').slice(0, MAX_INSPIRATIONS)
    : [];
  memoryFallback = list;
  return [...list];
}

function persist(ids: string[]): boolean {
  memoryFallback = [...ids];
  const ok = writeJson(INSPIRATIONS_KEY, ids);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent(INSPIRATIONS_EVENT, { detail: { ids: [...ids], persisted: ok } }),
    );
  }
  return ok;
}

export function isSavedInspiration(id: string): boolean {
  return getSavedInspirations().includes(id);
}

export interface ToggleResult {
  saved: boolean;
  ids: string[];
  persisted: boolean;
  limitReached: boolean;
}

export function toggleInspiration(id: string): ToggleResult {
  const current = getSavedInspirations();
  const exists = current.includes(id);
  if (!exists && current.length >= MAX_INSPIRATIONS) {
    return { saved: false, ids: current, persisted: true, limitReached: true };
  }
  const next = exists ? current.filter((item) => item !== id) : [...current, id];
  const persisted = persist(next);
  return { saved: !exists, ids: next, persisted, limitReached: false };
}

export function removeInspiration(id: string): string[] {
  const next = getSavedInspirations().filter((item) => item !== id);
  persist(next);
  return next;
}

export function clearInspirations(): void {
  persist([]);
}
