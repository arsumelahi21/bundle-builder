import { formatCents } from '../lib/format';
import styles from './Price.module.css';

interface Props {
  cents: number;
  compareAtCents?: number;
  appearance?: 'card' | 'review';
  suffix?: string;
  freeLabel?: string;
  locale?: string;
  currency?: string;
}

export function Price({
  cents,
  compareAtCents,
  appearance = 'card',
  suffix = '',
  freeLabel = 'FREE',
  locale,
  currency,
}: Props) {
  const showCompare = compareAtCents !== undefined && compareAtCents > cents;
  const current = cents === 0 && freeLabel ? freeLabel : `${formatCents(cents, locale, currency)}${suffix}`;

  return (
    <div className={`${styles.price} ${styles[appearance]}`}>
      {showCompare && (
        <s className={styles.compare}>
          <span className="visually-hidden">Regular price </span>
          {formatCents(compareAtCents, locale, currency)}
          {suffix}
        </s>
      )}
      <span className={styles.current}>
        {showCompare && <span className="visually-hidden">Sale price </span>}
        {current}
      </span>
    </div>
  );
}
