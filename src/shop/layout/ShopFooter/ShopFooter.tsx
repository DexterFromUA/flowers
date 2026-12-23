import { useTranslations } from 'next-intl';
import { Container } from '@/shared/ui/Container';
import { Link } from '@/shared/i18n/navigation';
import { shopBrand } from '@/shared/config/brand';
import { BrandMark } from '../BrandMark';
import { shopFooterNavigation, shopServiceNavigation } from '../navigation';
import styles from './ShopFooter.module.css';

export interface ShopFooterProps {
  contact?: { address: string; openingHours: string };
  id?: string;
}

export function ShopFooter({ contact, id }: ShopFooterProps = {}) {
  const t = useTranslations('shop.layout');

  return (
    <footer className={styles.footer} id={id}>
      <Container>
        <div className={styles.columns} data-contact={Boolean(contact)}>
          <div className={styles.brandColumn}>
            <BrandMark inverse large />
            <p>{t('footer.description')}</p>
          </div>
          {contact && (
            <div className={styles.contactColumn}>
              <h2 className={styles.heading}>{t('footer.contactTitle')}</h2>
              <address>{contact.address}</address>
              <p>{contact.openingHours}</p>
            </div>
          )}
          <nav className={styles.linkColumn} aria-label={t('footer.shopTitle')}>
            <h2 className={styles.heading}>{t('footer.shopTitle')}</h2>
            {shopFooterNavigation.map(({ label, href }) => (
              <Link key={label} href={href}>
                {t(`navigation.${label}`)}
              </Link>
            ))}
          </nav>
          <nav className={styles.linkColumn} aria-label={t('footer.servicesTitle')}>
            <h2 className={styles.heading}>{t('footer.servicesTitle')}</h2>
            {shopServiceNavigation.map(({ label, href }) => (
              <Link key={label} href={href}>
                {t(`navigation.${label}`)}
              </Link>
            ))}
          </nav>
        </div>
        <div className={styles.bottom}>
          <span>
            © {shopBrand.copyrightYear} {shopBrand.name}. {t('footer.rights')}
          </span>
          <span>{t('footer.tagline')}</span>
        </div>
      </Container>
    </footer>
  );
}
