import type { Variant } from '../types';
import styles from './VariantSelector.module.css';

interface Props {
  productId: string;
  productName: string;
  variants: Variant[];
  activeVariantId: string;
  quantities: Record<string, number>;
  onSelect: (variantId: string) => void;
}

export function VariantSelector({
  productId,
  productName,
  variants,
  activeVariantId,
  quantities,
  onSelect,
}: Props) {
  return (
    <fieldset className={styles.selector}>
      <legend className="visually-hidden">{`${productName} color`}</legend>
      {variants.map((variant) => {
        const active = variant.id === activeVariantId;
        const count = quantities[variant.id] ?? 0;
        return (
          <label key={variant.id} className={`${styles.chip} ${active ? styles.active : ''}`}>
            <input
              type="radio"
              className="visually-hidden"
              name={`variant-${productId}`}
              value={variant.id}
              checked={active}
              onChange={() => onSelect(variant.id)}
            />
            <img className={styles.swatch} src={variant.swatch} alt="" width={16} height={18} />
            <span className={styles.label}>{variant.label}</span>
            {count > 0 && !active && (
              <span className={styles.count} aria-label={`${count} in your system`}>
                {count}
              </span>
            )}
          </label>
        );
      })}
    </fieldset>
  );
}
