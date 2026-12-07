import type { BundleState, Catalog, Category, Plan, Product, Step, Variant } from '../types';
import { hasVariants, lineKeysFor, parseLineKey } from './lineKey';

/** All math is done in integer cents so totals never drift (0.1 + 0.2 problems). */
export const toCents = (amount: number): number => Math.round(amount * 100);
export const fromCents = (cents: number): number => cents / 100;

export interface ReviewLine {
  key: string;
  product: Product;
  variant: Variant | null;
  quantity: number;
  /** Line totals in cents. */
  totalCents: number;
  compareAtTotalCents: number;
}

export interface ReviewGroup {
  category: Category;
  lines: ReviewLine[];
}

export interface Totals {
  totalCents: number;
  compareAtTotalCents: number;
  savingsCents: number;
  monthlyCents: number;
}

export function qtyOf(state: BundleState, key: string): number {
  return state.quantities[key] ?? 0;
}

export function minQuantity(product: Product): number {
  return product.minQuantity ?? 0;
}

export function maxQuantity(product: Product): number {
  return product.maxQuantity ?? 99;
}

export function clampQuantity(product: Product, quantity: number): number {
  const n = Number.isFinite(quantity) ? Math.trunc(quantity) : 0;
  return Math.min(maxQuantity(product), Math.max(minQuantity(product), n));
}

/** Total units of a product across all of its variants. */
export function productQuantity(state: BundleState, product: Product): number {
  return lineKeysFor(product).reduce((sum, key) => sum + qtyOf(state, key), 0);
}

/** "N selected" = number of distinct products in the step with quantity > 0. */
export function selectedCountForStep(catalog: Catalog, state: BundleState, step: Step): number {
  if (step.kind === 'plans') return state.planId ? 1 : 0;
  return catalog.products.filter((p) => p.stepId === step.id && productQuantity(state, p) > 0).length;
}

export function findProduct(catalog: Catalog, productId: string): Product | undefined {
  return catalog.products.find((p) => p.id === productId);
}

export function findPlan(catalog: Catalog, planId: string | null): Plan | undefined {
  return planId ? catalog.plans.find((p) => p.id === planId) : undefined;
}

function buildLine(product: Product, variant: Variant | null, key: string, quantity: number): ReviewLine {
  const unit = toCents(product.price);
  const compareUnit = toCents(product.compareAtPrice ?? product.price);
  return {
    key,
    product,
    variant,
    quantity,
    totalCents: unit * quantity,
    compareAtTotalCents: compareUnit * quantity,
  };
}

/**
 * Product lines with quantity > 0, grouped by category in catalog order.
 * Every variant with a count is its own line.
 */
export function buildReviewGroups(catalog: Catalog, state: BundleState): ReviewGroup[] {
  return catalog.categories
    .map((category) => {
      const lines: ReviewLine[] = [];
      for (const product of catalog.products) {
        if (product.categoryId !== category.id) continue;
        for (const key of lineKeysFor(product)) {
          const quantity = qtyOf(state, key);
          if (quantity <= 0) continue;
          const { variantId } = parseLineKey(key);
          const variant = hasVariants(product)
            ? (product.variants!.find((v) => v.id === variantId) ?? null)
            : null;
          lines.push(buildLine(product, variant, key, quantity));
        }
      }
      return { category, lines };
    })
    .filter((g) => g.lines.length > 0);
}

/** Standard amortized monthly payment. With apr = 0 it's a straight split. */
export function monthlyPaymentCents(totalCents: number, months: number, apr: number): number {
  if (totalCents <= 0 || months <= 0) return 0;
  const r = apr / 12;
  if (r === 0) return Math.ceil(totalCents / months);
  return Math.round((totalCents * r) / (1 - Math.pow(1 + r, -months)));
}

/**
 * Total = every product line + the plan's first period. Shipping is free, so it doesn't
 * change the total, and its compare-at price is shown for information only (matching the
 * design's $238.81 compare-at total, which excludes shipping).
 */
export function computeTotals(catalog: Catalog, state: BundleState): Totals {
  let totalCents = 0;
  let compareAtTotalCents = 0;
  for (const group of buildReviewGroups(catalog, state)) {
    for (const line of group.lines) {
      totalCents += line.totalCents;
      compareAtTotalCents += line.compareAtTotalCents;
    }
  }
  const plan = findPlan(catalog, state.planId);
  if (plan) {
    totalCents += toCents(plan.price);
    compareAtTotalCents += toCents(plan.compareAtPrice ?? plan.price);
  }
  totalCents += toCents(catalog.shipping.price);
  compareAtTotalCents += toCents(catalog.shipping.price);

  return {
    totalCents,
    compareAtTotalCents,
    savingsCents: Math.max(0, compareAtTotalCents - totalCents),
    monthlyCents: monthlyPaymentCents(totalCents, catalog.financing.months, catalog.financing.apr),
  };
}

/** Image to show for a line: the variant's own image, then its swatch, then the product's. */
export function lineImage(product: Product, variant: Variant | null): string {
  return variant?.image ?? variant?.swatch ?? product.image;
}
