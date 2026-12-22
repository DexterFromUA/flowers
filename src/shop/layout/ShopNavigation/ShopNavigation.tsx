import { useTranslations } from 'next-intl';
import { Link } from '@/shared/i18n/navigation';
import { shopNavigation } from '../navigation';
import styles from './ShopNavigation.module.css';

export function ShopNavigation({
  direction = 'horizontal',
  onNavigate,
}: {
  direction?: 'horizontal' | 'vertical';
  onNavigate?: () => void;
}) {
  const t = useTranslations('shop.layout');
  return (
    <nav className={styles.navigation} data-direction={direction} aria-label={t('navigationLabel')}>
      {shopNavigation.map(({ label, href }) => (
        <Link key={label} href={href} onClick={onNavigate}>
          {t(`navigation.${label}`)}
        </Link>
      ))}
    </nav>
  );
}
