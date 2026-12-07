import { useId } from 'react';
import type { Product } from '../types';
import { hasVariants, lineKey } from '../lib/lineKey';
import { maxQuantity, minQuantity, toCents } from '../lib/pricing';
import { QuantityStepper } from './QuantityStepper';
import { VariantSelector } from './VariantSelector';
import { Price } from './Price';
import styles from './ProductCard.module.css';

interface Props {
  product: Product;
  /** Every line quantity for this product, keyed by variant id (or "" when it has none). */
  quantities: Record<string, number>;
  activeVariantId: string | null;
  onQuantityChange: (key: string, quantity: number) => void;
  onVariantSelect: (productId: string, variantId: string) => void;
  locale: string;
  currency: string;
}

export function ProductCard({
  product,
  quantities,
  activeVariantId,
  onQuantityChange,
  onVariantSelect,
  locale,
  currency,
}: Props) {
  const titleId = useId();
  const withVariants = hasVariants(product);
  const activeVariant = withVariants
    ? (product.variants!.find((v) => v.id === activeVariantId) ?? product.variants![0]!)
    : null;

  // The stepper is bound to the active variant's own count.
  const activeKey = lineKey(product.id, activeVariant?.id);
  const activeQty = quantities[activeVariant?.id ?? ''] ?? 0;
  const totalQty = Object.values(quantities).reduce((a, b) => a + b, 0);
  const selected = totalQty > 0;
  const itemLabel = activeVariant ? `${product.name}, ${activeVariant.label}` : product.name;
  const image = activeVariant?.image ?? product.image;

  return (
    <article
      className={`${styles.card} ${selected ? styles.selected : ''}`}
      aria-labelledby={titleId}
      data-selected={selected || undefined}
    >
      {product.badge && <span className={styles.badge}>{product.badge}</span>}

      <div className={styles.layout}>
        <div className={styles.media}>
          <img className={styles.image} src={image} alt="" loading="lazy" decoding="async" />
        </div>

        <div className={styles.body}>
          <h3 id={titleId} className={styles.title}>
            {product.name}
          </h3>
          <p className={styles.description}>
            {product.description}{' '}
            {product.learnMoreUrl && (
              <a className={styles.learnMore} href={product.learnMoreUrl}>
                Learn More<span className="visually-hidden"> about {product.name}</span>
              </a>
            )}
          </p>

          {withVariants && (
            <VariantSelector
              productId={product.id}
              productName={product.name}
              variants={product.variants!}
              activeVariantId={activeVariant!.id}
              quantities={quantities}
              onSelect={(variantId) => onVariantSelect(product.id, variantId)}
            />
          )}

          <div className={styles.purchase}>
            <QuantityStepper
              value={activeQty}
              min={minQuantity(product)}
              max={maxQuantity(product)}
              locked={product.required}
              itemLabel={itemLabel}
              onChange={(q) => onQuantityChange(activeKey, q)}
            />
            <Price
              cents={toCents(product.price)}
              compareAtCents={
                product.compareAtPrice !== undefined ? toCents(product.compareAtPrice) : undefined
              }
              locale={locale}
              currency={currency}
            />
          </div>
        </div>
      </div>
    </article>
  );
}
