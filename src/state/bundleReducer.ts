import type { BundleState, Catalog } from '../types';
import { parseLineKey } from '../lib/lineKey';
import { clampQuantity, findProduct } from '../lib/pricing';

export type BundleAction =
  | { type: 'setQuantity'; key: string; quantity: number }
  | { type: 'selectVariant'; productId: string; variantId: string }
  | { type: 'selectPlan'; planId: string | null }
  | { type: 'toggleStep'; stepId: string }
  | { type: 'openStep'; stepId: string }
  | { type: 'replace'; state: BundleState };

/**
 * One source of truth for every quantity. Card steppers and review-panel steppers both
 * dispatch `setQuantity` on the same line key, which is what keeps them in sync.
 */
export function createBundleReducer(catalog: Catalog) {
  return function bundleReducer(state: BundleState, action: BundleAction): BundleState {
    switch (action.type) {
      case 'setQuantity': {
        const product = findProduct(catalog, parseLineKey(action.key).productId);
        if (!product || product.required) return state;
        const quantity = clampQuantity(product, action.quantity);
        if ((state.quantities[action.key] ?? 0) === quantity) return state;
        const quantities = { ...state.quantities };
        if (quantity > 0) quantities[action.key] = quantity;
        else delete quantities[action.key];
        return { ...state, quantities };
      }
      case 'selectVariant': {
        // Only changes which variant the card's stepper is bound to; counts are untouched.
        const product = findProduct(catalog, action.productId);
        if (!product?.variants?.some((v) => v.id === action.variantId)) return state;
        if (state.activeVariants[action.productId] === action.variantId) return state;
        return {
          ...state,
          activeVariants: { ...state.activeVariants, [action.productId]: action.variantId },
        };
      }
      case 'selectPlan': {
        if (action.planId !== null && !catalog.plans.some((p) => p.id === action.planId)) {
          return state;
        }
        return { ...state, planId: action.planId };
      }
      case 'toggleStep':
        return { ...state, openStepId: state.openStepId === action.stepId ? null : action.stepId };
      case 'openStep':
        return { ...state, openStepId: action.stepId };
      case 'replace':
        return action.state;
      default:
        return state;
    }
  };
}
