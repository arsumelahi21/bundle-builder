import { useEffect } from 'react';
import { useBundle } from '../state/BundleContext';
import { CloseIcon } from './icons';
import styles from './Toast.module.css';

const AUTO_DISMISS_MS = 4500;

/** A polite status message (save confirmation, restore notice, checkout placeholder). */
export function Toast() {
  const { toast, dismissToast } = useBundle();

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(dismissToast, AUTO_DISMISS_MS);
    return () => window.clearTimeout(t);
  }, [toast, dismissToast]);

  return (
    <div className={styles.region} role="status" aria-live="polite">
      {toast && (
        <div key={toast.id} className={styles.toast}>
          <span>{toast.message}</span>
          <button type="button" className={styles.close} onClick={dismissToast} aria-label="Dismiss">
            <CloseIcon />
          </button>
        </div>
      )}
    </div>
  );
}
