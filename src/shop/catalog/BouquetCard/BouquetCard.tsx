import Image, { type StaticImageData } from 'next/image';
import type { ReactNode } from 'react';
import { Link } from '@/shared/i18n/navigation';
import { Card } from '@/shared/ui/Card';
import { Badge, type BadgeProps } from '@/shared/ui/Badge';
import styles from './BouquetCard.module.css';

interface BouquetCardContent {
  image: StaticImageData | string;
  title: string;
  meta?: string;
  description?: string;
  priceLabel: string;
}

export type BouquetCardProps = BouquetCardContent &
  (
    | { variant?: 'summary'; href?: string }
    | {
        variant: 'catalog';
        href: string;
        availability: { label: string; variant: BadgeProps['variant'] };
        action: ReactNode;
        detailsLabel: string;
      }
  );

export function BouquetCard(props: BouquetCardProps) {
  const { image, title, meta, description, priceLabel, href } = props;
  const catalog = props.variant === 'catalog';

  const media = (
    <>
      <Image
        src={image}
        alt={title}
        width={typeof image === 'string' ? 720 : undefined}
        height={typeof image === 'string' ? 960 : undefined}
        className={styles.image}
        unoptimized
      />
      {catalog && (
        <Badge variant={props.availability.variant} className={styles.availability}>
          {props.availability.label}
        </Badge>
      )}
    </>
  );

  const card = (
    <Card
      interactive={!catalog}
      className={styles.card}
      data-layout={catalog ? 'catalog' : 'summary'}
    >
      {catalog ? (
        <Link href={props.href} aria-label={title} className={styles.media}>
          {media}
        </Link>
      ) : (
        <div className={styles.media}>{media}</div>
      )}
      <div className={styles.details}>
        {catalog ? (
          <div className={styles.catalogHeading}>
            <h2>{title}</h2>
            <span className={styles.catalogPrice}>{priceLabel}</span>
          </div>
        ) : (
          <h3>{title}</h3>
        )}
        {meta && <p className={styles.meta}>{meta}</p>}
        {description && <p className={styles.description}>{description}</p>}
      </div>
      {catalog ? (
        <footer className={styles.cardFooter}>
          {props.action}
          <Link href={props.href} className={styles.detailsLink}>
            {props.detailsLabel}
          </Link>
        </footer>
      ) : (
        <p className={styles.price}>{priceLabel}</p>
      )}
    </Card>
  );

  return !catalog && href ? (
    <Link href={href} className={styles.link} aria-label={title}>
      {card}
    </Link>
  ) : (
    card
  );
}
