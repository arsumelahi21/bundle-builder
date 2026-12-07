import { useContext } from 'react';
import { BundleContext, type BundleContextValue } from './context';

export function useBundle(): BundleContextValue {
  const ctx = useContext(BundleContext);
  if (!ctx) throw new Error('useBundle must be used inside <BundleProvider>');
  return ctx;
}
