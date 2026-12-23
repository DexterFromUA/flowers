import Image from 'next/image';
import { Link } from '@/shared/i18n/navigation';
import { shopBrand } from '@/shared/config/brand';
import styles from './BrandMark.module.css';

export function BrandMark({
  inverse = false,
  large = false,
  onNavigate,
}: {
  inverse?: boolean;
  large?: boolean;
  onNavigate?: () => void;
}) {
  return (
    <Link
      href="/"
      data-inverse={inverse || undefined}
      data-large={large || undefined}
      className={styles.brand}
      onClick={onNavigate}
    >
      {inverse ? (
        <>
          <span className={styles.dot} aria-hidden="true" />
          <span>{shopBrand.name}</span>
        </>
      ) : (
        <Image
          src={shopBrand.logo}
          alt={shopBrand.name}
          width={3140}
          height={752}
          className={styles.logo}
          unoptimized
        />
      )}
    </Link>
  );
}
