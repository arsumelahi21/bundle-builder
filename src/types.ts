/** Shapes of the catalog JSON (data/catalog.json) and the app state derived from it. */

export type StepIcon = 'camera' | 'shield' | 'sensor' | 'keypad';

export interface Step {
  id: string;
  title: string;
  icon: StepIcon;
  /** "products" renders product cards; "plans" renders the single-choice plan picker. */
  kind: 'products' | 'plans';
}

export interface Category {
  id: string;
  label: string;
  /** Optional longer label used on small screens (the mobile design says "Home monitoring plan"). */
  mobileLabel?: string;
}

export interface Variant {
  id: string;
  label: string;
  /** Small thumbnail shown inside the color chip. */
  swatch: string;
  /** Full-size image for this variant, if one exists. Falls back to the swatch / product image. */
  image?: string;
}

export interface Product {
  id: string;
  stepId: string;
  categoryId: string;
  name: string;
  description: string;
  learnMoreUrl?: string;
  image: string;
  badge?: string;
  price: number;
  compareAtPrice?: number;
  variants?: Variant[];
  /** Required items are locked at their quantity (e.g. the sensor hub). */
  required?: boolean;
  minQuantity?: number;
  maxQuantity?: number;
}

export interface Plan {
  id: string;
  brand: string;
  tier: string;
  description: string;
  badge?: string;
  price: number;
  compareAtPrice?: number;
  interval: string;
}

export interface Catalog {
  currency: string;
  locale: string;
  steps: Step[];
  categories: Category[];
  products: Product[];
  plans: Plan[];
  shipping: { label: string; price: number; compareAtPrice?: number };
  guarantee: { image: string; alt: string; title: string; body: string };
  financing: { months: number; apr: number };
  initialState: BundleState;
}

/**
 * Quantities are keyed by "line key":
 *   - `${productId}` for products without variants
 *   - `${productId}:${variantId}` for products with variants
 * so every variant carries its own independent count.
 */
export type Quantities = Record<string, number>;

export interface BundleState {
  openStepId: string | null;
  quantities: Quantities;
  /** The variant each card's stepper is currently bound to. */
  activeVariants: Record<string, string>;
  planId: string | null;
}
