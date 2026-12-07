import type { Plan } from '../types';
import { toCents } from '../lib/pricing';
import { Price } from './Price';
import { CheckIcon } from './icons';
import styles from './PlanPicker.module.css';

interface Props {
  plans: Plan[];
  selectedPlanId: string | null;
  onSelect: (planId: string | null) => void;
  locale: string;
  currency: string;
}

/** Single-choice plan picker. Choosing the selected plan again removes it. */
export function PlanPicker({ plans, selectedPlanId, onSelect, locale, currency }: Props) {
  return (
    <ul className={styles.list} aria-label="Monitoring plans">
      {plans.map((plan) => {
        const selected = plan.id === selectedPlanId;
        return (
          <li key={plan.id} className={`${styles.card} ${selected ? styles.selected : ''}`}>
            {plan.badge && <span className={styles.badge}>{plan.badge}</span>}
            <img className={styles.logo} src="/images/wyze-shield.png" alt="" width={28} height={35} />
            <div className={styles.body}>
              <h3 className={styles.name}>
                {plan.brand} <span className={styles.tier}>{plan.tier}</span>
              </h3>
              <p className={styles.description}>{plan.description}</p>
            </div>
            <div className={styles.aside}>
              <Price
                cents={toCents(plan.price)}
                compareAtCents={plan.compareAtPrice !== undefined ? toCents(plan.compareAtPrice) : undefined}
                suffix={`/${plan.interval}`}
                locale={locale}
                currency={currency}
              />
              <button
                type="button"
                className={styles.choose}
                aria-pressed={selected}
                aria-label={`Select ${plan.brand} ${plan.tier} plan`}
                onClick={() => onSelect(selected ? null : plan.id)}
              >
                {selected ? (
                  <>
                    <CheckIcon className={styles.check} /> Selected
                  </>
                ) : (
                  'Select plan'
                )}
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
