import { ProductRow } from '@/shared/ui/ProductRow';
import { Package } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Badge } from '@/shared/ui/Badge';
import { Card } from '@/shared/ui/Card';
import { formatNumber } from '@/shared/lib/formatters';
import { previewReadyStock, previewMetrics, previewStemAlerts } from './previewDashboard';
import styles from './OverviewPage.module.css';

export function ReadyStock() {
  const t = useTranslations('crm.overview.stock');
  const bouquets = useTranslations('shop.bouquets');
  const locale = useLocale();

  return (
    <section id="ready-stock" className={styles.anchorSection} aria-labelledby="stock-title">
      <Card className={styles.stockCard}>
        <div className={styles.panelHeader}>
          <h2 id="stock-title" className={styles.panelTitle}>
            {t('title')}
          </h2>
          <span className={styles.metadata}>{t('total', { count: previewMetrics.ready })}</span>
        </div>
        <ul className={styles.stockList}>
          {previewReadyStock.map(({ bouquet, quantity, low }) => (
            <ProductRow
              key={bouquet.id}
              variant="stock"
              title={bouquets(`${bouquet.id}.title`)}
              image={bouquet.image}
              quantity={formatNumber(quantity, locale)}
              badge={
                low ? (
                  <Badge variant="brand">{t('remaining', { count: quantity })}</Badge>
                ) : undefined
              }
            />
          ))}
        </ul>
      </Card>
    </section>
  );
}

export function StemAlerts() {
  const t = useTranslations('crm.overview.alerts');

  return (
    <section id="stem-alerts" className={styles.anchorSection} aria-labelledby="alerts-title">
      <Card variant="highlight" className={styles.alertCard}>
        <div className={styles.panelHeader}>
          <h2 id="alerts-title" className={styles.alertTitle}>
            {t('title')}
          </h2>
          <Package className={styles.icon} aria-hidden="true" strokeWidth={1.5} />
        </div>
        <ul className={styles.alertList}>
          {previewStemAlerts.map(({ id, quantity }) => (
            <li key={id} className={styles.alertRow}>
              <span>{t(`flowers.${id}`)}</span>
              <span className={styles.metadata}>{t('stems', { count: quantity })}</span>
            </li>
          ))}
        </ul>
      </Card>
    </section>
  );
}
