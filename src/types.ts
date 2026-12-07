export type StepIcon = 'camera' | 'shield' | 'sensor' | 'keypad';

export interface Step {
  id: string;
  title: string;
  icon: StepIcon;
  kind: 'products' | 'plans';
}

export interface Category {
  id: string;
  label: string;
  mobileLabel?: string;
}

export interface Variant {
  id: string;
  label: string;
  swatch: string;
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

export type Quantities = Record<string, number>;

export interface BundleState {
  openStepId: string | null;
  quantities: Quantities;
  activeVariants: Record<string, string>;
  planId: string | null;
}
