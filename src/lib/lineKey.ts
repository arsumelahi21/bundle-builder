import type { Product } from '../types';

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

export function lineKeysFor(product: Product): string[] {
  return hasVariants(product)
    ? product.variants!.map((v) => lineKey(product.id, v.id))
    : [lineKey(product.id)];
}
