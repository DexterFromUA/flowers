import { useLocale, useTranslations } from 'next-intl';
import { MetricCard } from '@/shared/ui/MetricCard';
import { Badge } from '@/shared/ui/Badge';
import { formatMoney, formatNumber } from '@/shared/lib/formatters';
import { previewMetrics } from './previewDashboard';
import styles from './OverviewPage.module.css';

export function MetricsStrip() {
  const t = useTranslations('crm.overview.metrics');
  const locale = useLocale();

  return (
    <section aria-label={t('label')} className={styles.metrics}>
      <MetricCard
        label={t('revenue')}
        value={formatMoney(previewMetrics.revenue, locale)}
        compactValue
        detail={<Badge variant="botanical">+{previewMetrics.growth}%</Badge>}
      />
      <MetricCard
        label={t('pending')}
        value={formatNumber(previewMetrics.pending, locale)}
        detail={t('sameDay', { count: previewMetrics.sameDay })}
      />
      <MetricCard
        label={t('ready')}
        value={formatNumber(previewMetrics.ready, locale)}
        detail={<Badge variant="brand">{t('low', { count: previewMetrics.low })}</Badge>}
      />
      <MetricCard
        label={t('courier')}
        value={previewMetrics.nextCourier}
        detail={t('stops', { count: previewMetrics.courierStops })}
      />
    </section>
  );
}
