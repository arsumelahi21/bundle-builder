import { MinusIcon, PlusIcon } from './icons';
import styles from './QuantityStepper.module.css';

interface Props {
  value: number;
  min: number;
  max: number;
  onChange: (next: number) => void;
  /** Human name of what is being counted, used for accessible labels. */
  itemLabel: string;
  /** "card" = product card styling; "review" = review-panel styling. */
  appearance?: 'card' | 'review';
  /** Locked steppers (e.g. a required item) render disabled on both sides. */
  locked?: boolean;
}

export function QuantityStepper({
  value,
  min,
  max,
  onChange,
  itemLabel,
  appearance = 'card',
  locked = false,
}: Props) {
  const canDecrement = !locked && value > min;
  const canIncrement = !locked && value < max;

  return (
    <div
      className={`${styles.stepper} ${styles[appearance]}`}
      role="group"
      aria-label={`Quantity of ${itemLabel}`}
    >
      <button
        type="button"
        className={styles.button}
        onClick={() => onChange(value - 1)}
        disabled={!canDecrement}
        aria-label={`Decrease quantity of ${itemLabel}`}
      >
        <MinusIcon className={styles.icon} />
      </button>
      <output className={styles.value} aria-live="polite" aria-label={`${itemLabel} quantity`}>
        {value}
      </output>
      <button
        type="button"
        className={styles.button}
        onClick={() => onChange(value + 1)}
        disabled={!canIncrement}
        aria-label={`Increase quantity of ${itemLabel}`}
      >
        <PlusIcon className={styles.icon} />
      </button>
    </div>
  );
}
