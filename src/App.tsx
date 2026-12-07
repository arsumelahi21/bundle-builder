import { useRef } from 'react';
import type { Catalog } from './types';
import { BundleProvider } from './state/BundleContext';
import { useCatalog } from './hooks/useCatalog';
import { Builder } from './components/Builder';
import { ReviewPanel } from './components/ReviewPanel';
import { Toast } from './components/Toast';
import styles from './App.module.css';

/** The bundle builder for a given catalog (exported separately so tests can pass data directly). */
export function BundleBuilder({ catalog }: { catalog: Catalog }) {
  const reviewHeading = useRef<HTMLHeadingElement>(null);

  const goToReview = () => {
    const heading = reviewHeading.current;
    heading?.focus({ preventScroll: true });
    heading?.closest('aside')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <BundleProvider catalog={catalog}>
      <main className={styles.layout}>
        <Builder onReview={goToReview} />
        <ReviewPanel ref={reviewHeading} />
      </main>
      <Toast />
    </BundleProvider>
  );
}

export default function App() {
  const result = useCatalog();

  if (result.status === 'loading') {
    return (
      <div className={styles.loading} role="status">
        <span className={styles.spinner} aria-hidden="true" />
        <span className="visually-hidden">Loading products…</span>
      </div>
    );
  }

  return <BundleBuilder catalog={result.catalog} />;
}
