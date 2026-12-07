import { createContext } from 'react';
import type { BundleState, Catalog } from '../types';
import type { BundleAction } from './bundleReducer';

export interface Toast {
  id: number;
  message: string;
}

export interface BundleContextValue {
  catalog: Catalog;
  state: BundleState;
  dispatch: (action: BundleAction) => void;
  save: () => void;
  toast: Toast | null;
  notify: (message: string) => void;
  dismissToast: () => void;
}

export const BundleContext = createContext<BundleContextValue | null>(null);
