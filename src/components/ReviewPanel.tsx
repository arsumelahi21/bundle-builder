import { forwardRef, useMemo } from 'react';
import { useBundle } from '../state/BundleContext';
import {
  buildReviewGroups,
  computeTotals,
  findPlan,
  lineImage,
  maxQuantity,
  minQuantity,
  toCents,
} from '../lib/pricing';
import { formatCents } from '../lib/format';
import { QuantityStepper } from './QuantityStepper';
import { Price } from './Price';
import { TruckIcon } from './icons';
import styles from './ReviewPanel.module.css';

export const ReviewPanel = forwardRef<HTMLHeadingElement>(function ReviewPanel(_props, headingRef) {
  const { catalog, state, dispatch, save, notify } = useBundle();
  const { locale, currency } = catalog;
  const money = (cents: number) => formatCents(cents, locale, currency);

  const groups = useMemo(() => buildReviewGroups(catalog, state), [catalog, state]);
  const totals = useMemo(() => computeTotals(catalog, state), [catalog, state]);
  const plan = findPlan(catalog, state.planId);
  const planCategory = catalog.categories.find((c) => c.id === 'plan');

  // Name the color only when it's needed to tell two lines of the same product apart.
  const linesPerProduct = new Map<string, number>();
  for (const g of groups)
    for (const l of g.lines) {
      linesPerProduct.set(l.product.id, (linesPerProduct.get(l.product.id) ?? 0) + 1);
    }

  const isEmpty = groups.length === 0 && !plan;

  const checkout = () =>
    notify(`Checkout isn't connected in this prototype — your system total is ${money(totals.totalCents)}.`);

  return (
    <aside className={styles.panel} aria-labelledby="review-title">
      <div className={styles.main}>
        <p className={styles.eyebrow}>Review</p>
        <h2 id="review-title" ref={headingRef} tabIndex={-1} className={styles.title}>
          Your security system
        </h2>
        <p className={styles.subtitle}>
          Review your personalized protection system designed to keep what matters most safe.
        </p>

        {isEmpty && (
          <p className={styles.empty}>Your system is empty. Add a camera or sensor to get started.</p>
        )}

        {groups.map(({ category, lines }) => (
          <section key={category.id} className={styles.group} aria-labelledby={`review-${category.id}`}>
            <h3 id={`review-${category.id}`} className={styles.groupLabel}>
              <CategoryLabel label={category.label} mobileLabel={category.mobileLabel} />
            </h3>
            <ul className={styles.lines}>
              {lines.map((line) => {
                const { product, variant } = line;
                const showVariant = !!variant && (linesPerProduct.get(product.id) ?? 0) > 1;
                const name = `${product.name}${product.required ? ' (Required)' : ''}`;
                const a11yName = variant ? `${product.name}, ${variant.label}` : product.name;
                return (
                  <li key={line.key} className={styles.line} data-line={line.key}>
                    <span className={styles.thumb}>
                      <img src={lineImage(product, variant)} alt="" loading="lazy" />
                    </span>
                    <span className={styles.name}>
                      {name}
                      {showVariant && <span className={styles.variant}>{variant!.label}</span>}
                      {!showVariant && variant && <span className="visually-hidden">, {variant.label}</span>}
                    </span>
                    <QuantityStepper
                      appearance="review"
                      value={line.quantity}
                      min={product.required ? minQuantity(product) : 0}
                      max={maxQuantity(product)}
                      locked={product.required}
                      itemLabel={a11yName}
                      onChange={(quantity) => dispatch({ type: 'setQuantity', key: line.key, quantity })}
                    />
                    <span className={styles.linePrice}>
                      <Price
                        appearance="review"
                        cents={line.totalCents}
                        compareAtCents={line.compareAtTotalCents}
                        locale={locale}
                        currency={currency}
                      />
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}

        {plan && (
          <section className={styles.group} aria-labelledby="review-plan">
            <h3 id="review-plan" className={styles.groupLabel}>
              <CategoryLabel label={planCategory?.label ?? 'Plan'} mobileLabel={planCategory?.mobileLabel} />
            </h3>
            <div className={styles.planLine}>
              <span className={styles.planName}>
                <img src="/images/wyze-shield.png" alt="" className={styles.planLogo} />
                {plan.brand} <span className={styles.planTier}>{plan.tier}</span>
              </span>
              <span className={styles.linePrice}>
                <Price
                  appearance="review"
                  cents={toCents(plan.price)}
                  compareAtCents={
                    plan.compareAtPrice !== undefined ? toCents(plan.compareAtPrice) : undefined
                  }
                  suffix={`/${plan.interval}`}
                  locale={locale}
                  currency={currency}
                />
              </span>
            </div>
          </section>
        )}

        <div className={`${styles.line} ${styles.shipping}`}>
          <span className={styles.thumb}>
            <TruckIcon className={styles.truck} />
          </span>
          <span className={styles.name}>{catalog.shipping.label}</span>
          <span className={styles.linePrice}>
            <Price
              appearance="review"
              cents={toCents(catalog.shipping.price)}
              compareAtCents={
                catalog.shipping.compareAtPrice !== undefined
                  ? toCents(catalog.shipping.compareAtPrice)
                  : undefined
              }
              locale={locale}
              currency={currency}
            />
          </span>
        </div>
      </div>

      <div className={styles.summary}>
        <div className={styles.guarantee}>
          <img
            className={styles.guaranteeBadge}
            src={catalog.guarantee.image}
            alt={catalog.guarantee.alt}
            width={80}
            height={80}
          />
          <div className={styles.guaranteeCopy}>
            <p className={styles.guaranteeTitle}>{catalog.guarantee.title}</p>
            <p className={styles.guaranteeBody}>{catalog.guarantee.body}</p>
          </div>
        </div>

        <div className={styles.totals}>
          {totals.monthlyCents > 0 && (
            <p className={styles.financing}>as low as {money(totals.monthlyCents)}/mo</p>
          )}
          <p className={styles.totalRow} aria-live="polite" aria-atomic="true">
            <span className="visually-hidden">Total: </span>
            {totals.compareAtTotalCents > totals.totalCents && (
              <s className={styles.totalCompare}>
                <span className="visually-hidden">was </span>
                {money(totals.compareAtTotalCents)}
              </s>
            )}
            <span className={styles.total} data-testid="total">
              {totals.compareAtTotalCents > totals.totalCents && (
                <span className="visually-hidden">now </span>
              )}
              {money(totals.totalCents)}
            </span>
          </p>
        </div>

        {totals.savingsCents > 0 && (
          <p className={styles.savings}>
            Congrats! You’re saving {money(totals.savingsCents)} on your security bundle!
          </p>
        )}

        <button type="button" className={styles.checkout} onClick={checkout} disabled={isEmpty}>
          Checkout
        </button>
        <button type="button" className={styles.saveLink} onClick={save}>
          Save my system for later
        </button>
      </div>
    </aside>
  );
});

function CategoryLabel({ label, mobileLabel }: { label: string; mobileLabel?: string }) {
  if (!mobileLabel) return <>{label}</>;
  return (
    <>
      <span className={styles.labelDesktop}>{label}</span>
      <span className={styles.labelMobile}>{mobileLabel}</span>
    </>
  );
}
