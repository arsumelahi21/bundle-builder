import catalogJson from '../../data/catalog.json';
import type { BundleState, Catalog } from '../types';
import { sanitizeState } from '../state/sanitize';
import {
  buildReviewGroups,
  clampQuantity,
  computeTotals,
  monthlyPaymentCents,
  selectedCountForStep,
} from './pricing';

const catalog = catalogJson as Catalog;
const seed = (): BundleState => sanitizeState(catalog, catalog.initialState);
const step = (id: string) => catalog.steps.find((s) => s.id === id)!;

describe('computeTotals', () => {
  it('totals the seeded system: products + first month of plan, free shipping', () => {
    const totals = computeTotals(catalog, seed());
    // 27.98 + 2×34.98 + 2×29.99 + 0 (hub) + 2×20.98 + 9.99 (plan)
    expect(totals.totalCents).toBe(20987);
    // 35.98 + 2×39.98 + 59.98 + 29.92 + 41.96 + 12.99
    expect(totals.compareAtTotalCents).toBe(26079);
    // Same savings figure the design shows.
    expect(totals.savingsCents).toBe(5092);
  });

  it('has no float drift', () => {
    const state: BundleState = { ...seed(), quantities: { 'cam-v4:white': 3 }, planId: null };
    expect(computeTotals(catalog, state).totalCents).toBe(8394);
  });

  it('is zero for an empty system', () => {
    const state: BundleState = { openStepId: null, quantities: {}, activeVariants: {}, planId: null };
    expect(computeTotals(catalog, state)).toMatchObject({ totalCents: 0, savingsCents: 0, monthlyCents: 0 });
  });
});

describe('buildReviewGroups', () => {
  it('groups lines by category in catalog order', () => {
    const groups = buildReviewGroups(catalog, seed());
    expect(groups.map((g) => g.category.id)).toEqual(['cameras', 'sensors', 'accessories']);
    expect(groups[0]!.lines.map((l) => l.key)).toEqual(['cam-v4:white', 'cam-pan-v3:white']);
  });

  it('gives every variant with a count its own line', () => {
    const state = seed();
    state.quantities['cam-v4:black'] = 2;
    const cameras = buildReviewGroups(catalog, state)[0]!;
    expect(cameras.lines.map((l) => [l.key, l.quantity])).toEqual([
      ['cam-v4:white', 1],
      ['cam-v4:black', 2],
      ['cam-pan-v3:white', 2],
    ]);
  });
});

describe('selectedCountForStep', () => {
  it('counts distinct products, not units or variants', () => {
    const state = seed();
    expect(selectedCountForStep(catalog, state, step('cameras'))).toBe(2);
    state.quantities['cam-v4:grey'] = 4; // same product, another variant
    expect(selectedCountForStep(catalog, state, step('cameras'))).toBe(2);
    expect(selectedCountForStep(catalog, state, step('sensors'))).toBe(2);
    expect(selectedCountForStep(catalog, state, step('protection'))).toBe(1);
    expect(selectedCountForStep(catalog, state, step('plan'))).toBe(1);
  });
});

describe('helpers', () => {
  it('clamps quantities to the product limits', () => {
    const cam = catalog.products.find((p) => p.id === 'cam-v4')!;
    const hub = catalog.products.find((p) => p.id === 'sense-hub')!;
    expect(clampQuantity(cam, -3)).toBe(0);
    expect(clampQuantity(cam, 99)).toBe(10);
    expect(clampQuantity(hub, 0)).toBe(1);
  });

  it('computes an amortized monthly payment', () => {
    expect(monthlyPaymentCents(12000, 12, 0)).toBe(1000);
    expect(monthlyPaymentCents(18789, 12, 0.36)).toBe(1888);
  });
});
