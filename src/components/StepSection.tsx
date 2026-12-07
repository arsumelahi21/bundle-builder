import { forwardRef, type ReactNode } from 'react';
import type { Step } from '../types';
import { TriangleIcon, stepIcons } from './icons';
import styles from './StepSection.module.css';

interface Props {
  step: Step;
  index: number;
  stepCount: number;
  open: boolean;
  selectedCount: number;
  onToggle: () => void;
  nextLabel: string;
  onNext: () => void;
  children: ReactNode;
}

/** One accordion step: "STEP X OF N" label, a header button, and the collapsible panel. */
export const StepSection = forwardRef<HTMLButtonElement, Props>(function StepSection(
  { step, index, stepCount, open, selectedCount, onToggle, nextLabel, onNext, children },
  headerRef,
) {
  const Icon = stepIcons[step.icon];
  const headerId = `step-${step.id}-header`;
  const panelId = `step-${step.id}-panel`;

  return (
    <section className={`${styles.step} ${open ? styles.open : ''}`} data-step={step.id}>
      <p className={styles.eyebrow}>
        Step {index + 1} of {stepCount}
      </p>
      <h2 className={styles.heading}>
        <button
          ref={headerRef}
          id={headerId}
          type="button"
          className={styles.header}
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
        >
          <Icon className={styles.icon} />
          <span className={styles.title}>{step.title}</span>
          <span className={styles.state}>
            <span className={`${styles.count} ${open ? '' : styles.countCollapsed}`}>
              {selectedCount} selected
            </span>
            <TriangleIcon className={styles.chevron} />
          </span>
        </button>
      </h2>
      <div id={panelId} role="region" aria-labelledby={headerId} hidden={!open} className={styles.panel}>
        {open && (
          <>
            {children}
            <div className={styles.footer}>
              <button type="button" className={styles.next} onClick={onNext}>
                {nextLabel}
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
});
