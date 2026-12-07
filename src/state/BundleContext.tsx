import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { BundleState, Catalog } from '../types';
import { createBundleReducer, type BundleAction } from './bundleReducer';
import { loadSavedSystem, saveSystem } from './persistence';
import { sanitizeState } from './sanitize';

export interface Toast {
  id: number;
  message: string;
}

interface BundleContextValue {
  catalog: Catalog;
  state: BundleState;
  dispatch: (action: BundleAction) => void;
  /** Saves the current configuration to localStorage and shows feedback. */
  save: () => void;
  toast: Toast | null;
  notify: (message: string) => void;
  dismissToast: () => void;
}

const BundleContext = createContext<BundleContextValue | null>(null);

function initialState(catalog: Catalog): { state: BundleState; restored: boolean } {
  const saved = loadSavedSystem(catalog);
  if (saved) return { state: saved.state, restored: true };
  return { state: sanitizeState(catalog, catalog.initialState), restored: false };
}

export function BundleProvider({ catalog, children }: { catalog: Catalog; children: ReactNode }) {
  const reducer = useMemo(() => createBundleReducer(catalog), [catalog]);
  const init = useRef<{ state: BundleState; restored: boolean }>();
  if (!init.current) init.current = initialState(catalog);

  const [state, dispatch] = useReducer(reducer, init.current.state);
  const [toast, setToast] = useState<Toast | null>(() =>
    init.current!.restored ? { id: 0, message: 'Welcome back! We restored your saved system.' } : null,
  );
  const toastId = useRef(1);

  const notify = useCallback((message: string) => {
    setToast({ id: toastId.current++, message });
  }, []);
  const dismissToast = useCallback(() => setToast(null), []);

  // Read the latest state inside `save` without re-creating the callback every render.
  const stateRef = useRef(state);
  stateRef.current = state;

  const save = useCallback(() => {
    const ok = saveSystem(stateRef.current);
    notify(
      ok
        ? 'Your system is saved. It will be here when you come back.'
        : "We couldn't save your system — your browser's storage is unavailable.",
    );
  }, [notify]);

  const value = useMemo(
    () => ({ catalog, state, dispatch, save, toast, notify, dismissToast }),
    [catalog, state, save, toast, notify, dismissToast],
  );

  return <BundleContext.Provider value={value}>{children}</BundleContext.Provider>;
}

export function useBundle(): BundleContextValue {
  const ctx = useContext(BundleContext);
  if (!ctx) throw new Error('useBundle must be used inside <BundleProvider>');
  return ctx;
}
