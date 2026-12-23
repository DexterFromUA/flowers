import Image, { type StaticImageData } from 'next/image';
import type { ReactNode } from 'react';
import styles from './ProductRow.module.css';

type ProductRowProps = {
  image: StaticImageData | string;
  title: string;
} & (
  | { variant: 'cart'; description: ReactNode; price: ReactNode; actions: ReactNode }
  | { variant: 'summary'; description: ReactNode; price: ReactNode }
  | { variant: 'stock'; quantity: string; badge?: ReactNode }
  | {
      variant: 'history';
      description: ReactNode;
      price: ReactNode;
      badge: ReactNode;
      actions: ReactNode;
    }
);

const thumbnails = {
  cart: { size: 80, className: styles.image },
  summary: { size: 64, className: styles.itemImage },
  stock: { size: 40, className: styles.stockImage },
  history: { size: 56, className: styles.orderImage },
};

export function ProductRow(props: ProductRowProps) {
  const { variant, image, title } = props;
  const { size, className } = thumbnails[variant];
  const thumbnail = (
    <Image
      src={image}
      alt=""
      width={size}
      height={size}
      className={className}
      unoptimized={variant !== 'cart'}
    />
  );
  if (variant === 'cart')
    return (
      <li className={styles.item}>
        {thumbnail}
        <div className={styles.details}>
          <div className={styles.itemHeading}>
            <h3>{title}</h3>
            <span>{props.price}</span>
          </div>
          <p className={styles.variant}>{props.description}</p>
          <div className={styles.itemActions}>{props.actions}</div>
        </div>
      </li>
    );
  if (variant === 'summary')
    return (
      <li className={styles.orderItem}>
        {thumbnail}
        <div className={styles.itemDetails}>
          <h3>{title}</h3>
          <p className={styles.metadata}>{props.description}</p>
        </div>
        <span className={styles.itemPrice}>{props.price}</span>
      </li>
    );
  if (variant === 'stock')
    return (
      <li className={styles.stockRow}>
        <div className={styles.stockProduct}>
          {thumbnail}
          <span title={title}>{title}</span>
        </div>
        {props.badge ?? <span className={styles.stockQuantity}>{props.quantity}</span>}
      </li>
    );
  return (
    <li className={styles.orderRow}>
      <div className={styles.orderProduct}>
        {thumbnail}
        <div className={styles.orderCopy}>
          <div className={styles.orderTitle}>
            <h3>{title}</h3>
            {props.badge}
          </div>
          <p className={styles.orderMeta}>{props.description}</p>
        </div>
      </div>
      <div className={styles.orderActions}>
        <span className={styles.orderPrice}>{props.price}</span>
        {props.actions}
      </div>
    </li>
  );
}
