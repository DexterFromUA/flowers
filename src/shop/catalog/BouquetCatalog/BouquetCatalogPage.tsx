import type { MenuEntry, MenuSection } from '@/domains/menu/menu';
import type { PublicComposition } from '@/domains/compositions/compositions';
import { Sparkles, Truck } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Badge } from '@/shared/ui/Badge';
import { ButtonLink } from '@/shared/ui/ButtonLink';
import { Card } from '@/shared/ui/Card';
import { Section } from '@/shared/ui/Section';
import { CatalogGrid } from './CatalogGrid';
import styles from './BouquetCatalog.module.css';

export function BouquetCatalogPage({
  items,
  selectedId,
  section,
  live,
  loadFailed,
  page,
}: {
  items: MenuEntry[];
  selectedId: string;
  section: MenuSection;
  live: { total: number; items: PublicComposition[] } | null;
  loadFailed: boolean;
  page: number;
}) {
  const t = useTranslations('shop.catalog');
  const nav = useTranslations('shop.layout.navigation');
  const locale = useLocale();
  const selected = items.find((item) => item.id === selectedId);
  const title =
    selected && !selected.isDefault
      ? locale === 'uk'
        ? selected.uk
        : selected.en
      : section === 'compositions'
        ? t('title')
        : nav(section);
  const description =
    selected && !selected.isDefault
      ? t('menuDescription', { name: title })
      : section === 'compositions'
        ? t('description')
        : t(`sectionDescriptions.${section}`);

  return (
    <main id="top">
      <Section className={styles.introSection} aria-labelledby="catalog-title">
        <div className={styles.intro}>
          <div className={styles.introCopy}>
            <Badge variant="botanical">
              {section === 'compositions' ? t('label') : nav(section)}
            </Badge>
            <h1 id="catalog-title" className={styles.title}>
              {title}
            </h1>
            <p>{description}</p>
          </div>
          <Card className={styles.deliveryCard}>
            <Truck className={styles.deliveryIcon} aria-hidden="true" strokeWidth={1.5} />
            <div>
              <h2>{t('delivery.title')}</h2>
              <p className={styles.metadata}>{t('delivery.description')}</p>
            </div>
          </Card>
        </div>
      </Section>
      <CatalogGrid
        items={items}
        selectedId={selectedId}
        section={section}
        live={live}
        loadFailed={loadFailed}
        page={page}
      />
      <Section className={styles.customSection} aria-labelledby="custom-title">
        <Card variant="highlight" className={styles.customBanner}>
          <div className={styles.customCopy}>
            <p className={styles.metadata}>{t('custom.label')}</p>
            <h2 id="custom-title" className={styles.heading}>
              {t('custom.title')}
            </h2>
            <p>{t('custom.description')}</p>
          </div>
          <ButtonLink href="/bouquet-builder" size="lg">
            <Sparkles className={styles.icon} aria-hidden="true" />
            {t('custom.action')}
          </ButtonLink>
        </Card>
      </Section>
    </main>
  );
}
