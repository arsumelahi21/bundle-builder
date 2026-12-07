import { forwardRef, useEffect, useRef, type ReactNode } from 'react';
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
  const panelRef = useRef<HTMLDivElement>(null);

  // Collapsed panels stay mounted so they can slide; `inert` keeps their controls out of
  // the tab order and away from assistive tech while closed.
  useEffect(() => {
    if (panelRef.current) panelRef.current.inert = !open;
  }, [open]);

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
      <div
        ref={panelRef}
        id={panelId}
        role="region"
        aria-labelledby={headerId}
        aria-hidden={!open}
        className={styles.panel}
      >
        <div className={styles.panelInner}>
          <div className={styles.panelContent}>
            {children}
            <div className={styles.footer}>
              <button type="button" className={styles.next} onClick={onNext}>
                {nextLabel}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});
