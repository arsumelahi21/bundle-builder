import { useCallback, useRef } from 'react';
import { useBundle } from '../state/BundleContext';
import { lineKeysFor, parseLineKey } from '../lib/lineKey';
import { selectedCountForStep } from '../lib/pricing';
import { StepSection } from './StepSection';
import { ProductCard } from './ProductCard';
import { PlanPicker } from './PlanPicker';
import styles from './Builder.module.css';

/** Matches --accordion-duration in StepSection.module.css. */
const ACCORDION_MS = 320;

interface Props {
  /** Called by the last step's button to bring the review panel into view. */
  onReview: () => void;
}

export function Builder({ onReview }: Props) {
  const { catalog, state, dispatch } = useBundle();
  const headerRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const { locale, currency } = catalog;

  const setQuantity = useCallback(
    (key: string, quantity: number) => dispatch({ type: 'setQuantity', key, quantity }),
    [dispatch],
  );
  const selectVariant = useCallback(
    (productId: string, variantId: string) => dispatch({ type: 'selectVariant', productId, variantId }),
    [dispatch],
  );

  const goTo = (stepId: string) => {
    dispatch({ type: 'openStep', stepId });
    const header = headerRefs.current[stepId];
    header?.focus({ preventScroll: true });
    // Let the slide (previous step closing, next one opening) settle before scrolling,
    // otherwise the scroll target moves while the panels animate.
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    window.setTimeout(
      () => header?.closest('section')?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
      reduceMotion ? 0 : ACCORDION_MS,
    );
  };

  return (
    <div className={styles.builder}>
      <h1 className={styles.mobileTitle}>Let’s get started!</h1>
      {catalog.steps.map((step, index) => {
        const next = catalog.steps[index + 1];
        const open = state.openStepId === step.id;
        const products = catalog.products.filter((p) => p.stepId === step.id);

        return (
          <StepSection
            key={step.id}
            ref={(el) => {
              headerRefs.current[step.id] = el;
            }}
            step={step}
            index={index}
            stepCount={catalog.steps.length}
            open={open}
            selectedCount={selectedCountForStep(catalog, state, step)}
            onToggle={() => dispatch({ type: 'toggleStep', stepId: step.id })}
            nextLabel={next ? `Next: ${next.title}` : 'Review your system'}
            onNext={() => (next ? goTo(next.id) : onReview())}
          >
            {step.kind === 'plans' ? (
              <PlanPicker
                plans={catalog.plans}
                selectedPlanId={state.planId}
                onSelect={(planId) => dispatch({ type: 'selectPlan', planId })}
                locale={locale}
                currency={currency}
              />
            ) : (
              <div className={styles.grid}>
                {products.map((product) => {
                  const quantities: Record<string, number> = {};
                  for (const key of lineKeysFor(product)) {
                    quantities[parseLineKey(key).variantId ?? ''] = state.quantities[key] ?? 0;
                  }
                  return (
                    <ProductCard
                      key={product.id}
                      product={product}
                      quantities={quantities}
                      activeVariantId={state.activeVariants[product.id] ?? null}
                      onQuantityChange={setQuantity}
                      onVariantSelect={selectVariant}
                      locale={locale}
                      currency={currency}
                    />
                  );
                })}
              </div>
            )}
          </StepSection>
        );
      })}
    </div>
  );
}
