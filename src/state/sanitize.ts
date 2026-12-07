import type { BundleState, Catalog, Quantities } from '../types';
import { hasVariants, lineKey, parseLineKey } from '../lib/lineKey';
import { clampQuantity, findProduct, minQuantity } from '../lib/pricing';

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

/**
 * Turns any (possibly stale or hand-edited) state into one that is valid for the
 * current catalog: unknown products/variants are dropped, quantities are clamped,
 * required items are present, and every variant product has an active variant.
 * Used for the JSON seed and for anything read back from localStorage.
 */
export function sanitizeState(catalog: Catalog, raw: unknown): BundleState {
  const input = isRecord(raw) ? raw : {};

  const quantities: Quantities = {};
  const rawQuantities = isRecord(input.quantities) ? input.quantities : {};
  for (const [key, value] of Object.entries(rawQuantities)) {
    if (typeof value !== 'number') continue;
    const { productId, variantId } = parseLineKey(key);
    const product = findProduct(catalog, productId);
    if (!product) continue;
    if (hasVariants(product)) {
      if (!product.variants!.some((v) => v.id === variantId)) continue;
    } else if (variantId !== null) {
      continue;
    }
    const quantity = clampQuantity(product, value);
    if (quantity > 0) quantities[key] = quantity;
  }

  const rawActive = isRecord(input.activeVariants) ? input.activeVariants : {};
  const activeVariants: Record<string, string> = {};
  for (const product of catalog.products) {
    if (!hasVariants(product)) {
      const min = minQuantity(product);
      if (min > 0 && (quantities[product.id] ?? 0) < min) quantities[product.id] = min;
      continue;
    }
    const wanted = rawActive[product.id];
    const valid = product.variants!.find((v) => v.id === wanted);
    activeVariants[product.id] = (valid ?? product.variants![0]!).id;

    // Required products with variants: make sure the active variant meets the minimum.
    const min = minQuantity(product);
    if (min > 0) {
      const total = product.variants!.reduce(
        (sum, v) => sum + (quantities[lineKey(product.id, v.id)] ?? 0),
        0,
      );
      if (total < min) quantities[lineKey(product.id, activeVariants[product.id])] = min;
    }
  }

  const planId =
    typeof input.planId === 'string' && catalog.plans.some((p) => p.id === input.planId)
      ? input.planId
      : null;

  const openStepId =
    typeof input.openStepId === 'string' && catalog.steps.some((s) => s.id === input.openStepId)
      ? input.openStepId
      : null;

  return { openStepId, quantities, activeVariants, planId };
}
