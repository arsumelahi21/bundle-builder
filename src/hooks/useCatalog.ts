import { useEffect, useState } from 'react';
import type { Catalog } from '../types';
import bundledCatalog from '../../data/catalog.json';

type CatalogState = { status: 'loading' } | { status: 'ready'; catalog: Catalog };

const FALLBACK = bundledCatalog as Catalog;

function looksLikeCatalog(value: unknown): value is Catalog {
  const v = value as Partial<Catalog> | null;
  return !!v && Array.isArray(v.steps) && Array.isArray(v.products) && Array.isArray(v.plans);
}

export function useCatalog(endpoint = '/api/catalog', timeoutMs = 3000): CatalogState {
  const [state, setState] = useState<CatalogState>({ status: 'loading' });

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), timeoutMs);
    let cancelled = false;

    fetch(endpoint, { signal: controller.signal, headers: { Accept: 'application/json' } })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then((data: unknown) => {
        if (!looksLikeCatalog(data)) throw new Error('Unexpected catalog shape');
        if (!cancelled) setState({ status: 'ready', catalog: data });
      })
      .catch(() => {
        if (!cancelled) setState({ status: 'ready', catalog: FALLBACK });
      })
      .finally(() => window.clearTimeout(timer));

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [endpoint, timeoutMs]);

  return state;
}
