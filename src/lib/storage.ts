export const INSPIRATIONS_KEY = 'tlc.preview.inspirations.v1';
export const QUOTE_KEY = 'tlc.preview.quote.v1';
export const VEIL_KEY = 'tlc.preview.veilSeen';

/** Testa se localStorage está disponível (modo privado restrito, cookies etc.). */
export function canUseLocalStorage(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const key = '__tlc_preview_test__';
    window.localStorage.setItem(key, '1');
    window.localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

export function readJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeJson(key: string, value: unknown): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function removeKey(key: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}
