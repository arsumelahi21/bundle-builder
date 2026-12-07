import type { BundleState, Catalog } from '../types';
import { sanitizeState } from './sanitize';

export const STORAGE_KEY = 'bundle-builder:saved-system';
const VERSION = 1;

interface SavedSystem {
  version: number;
  savedAt: string;
  state: BundleState;
}

function storage(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    // Access can throw (e.g. blocked third-party storage, some private modes).
    return null;
  }
}

/** Persists the shopper's configuration. Returns false if storage is unavailable or full. */
export function saveSystem(state: BundleState, now: Date = new Date()): boolean {
  const store = storage();
  if (!store) return false;
  const payload: SavedSystem = { version: VERSION, savedAt: now.toISOString(), state };
  try {
    store.setItem(STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

/**
 * Reads a saved configuration back and validates it against the current catalog.
 * Returns null when nothing (usable) was saved.
 */
export function loadSavedSystem(catalog: Catalog): { state: BundleState; savedAt: string } | null {
  const store = storage();
  if (!store) return null;
  try {
    const raw = store.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedSystem>;
    if (parsed.version !== VERSION || !parsed.state) return null;
    return {
      state: sanitizeState(catalog, parsed.state),
      savedAt: typeof parsed.savedAt === 'string' ? parsed.savedAt : '',
    };
  } catch {
    return null;
  }
}

export function clearSavedSystem(): void {
  try {
    storage()?.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}
