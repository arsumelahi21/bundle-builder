import type { Product } from '../types';

/**
 * A "line" is one independently counted thing in the system:
 * a product without variants, or one specific variant of a product.
 */
export function lineKey(productId: string, variantId?: string | null): string {
  return variantId ? `${productId}:${variantId}` : productId;
}

export function parseLineKey(key: string): { productId: string; variantId: string | null } {
  const i = key.indexOf(':');
  return i === -1
    ? { productId: key, variantId: null }
    : { productId: key.slice(0, i), variantId: key.slice(i + 1) };
}

export function hasVariants(product: Product): boolean {
  return (product.variants?.length ?? 0) > 0;
}

/** Every line key a product can produce, in display order. */
export function lineKeysFor(product: Product): string[] {
  return hasVariants(product)
    ? product.variants!.map((v) => lineKey(product.id, v.id))
    : [lineKey(product.id)];
}
