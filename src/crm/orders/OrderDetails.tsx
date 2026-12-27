import { useLocale, useTranslations } from 'next-intl';
import { Drawer } from '@/shared/ui/Drawer';
import { StatusBadge } from '@/shared/ui/StatusBadge';
import { ProductRow } from '@/shared/ui/ProductRow';
import { Badge } from '@/shared/ui/Badge';
import { formatMoney } from '@/shared/lib/formatters';
import { previewBouquets } from '@/shop/catalog/previewBouquets';
import { previewDeliveryDetails, type PreviewOrder } from '@/crm/workspace/previewOperations';
import styles from '@/crm/workspace/Workspace.module.css';

export function OrderDetails({ order, onClose }: { order: PreviewOrder; onClose: () => void }) {
  const t = useTranslations('crm.operations');
  const orders = useTranslations('crm.overview.orders');
  const bouquets = useTranslations('shop.bouquets');
  const locale = useLocale();
  const delivery = previewDeliveryDetails[order.id];
  const bouquet =
    order.bouquet === 'custom' ? previewBouquets.blush : previewBouquets[order.bouquet];
  return (
    <Drawer
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={'#' + order.id}
      description={t('orderDetails')}
      headerAccessory={
        <StatusBadge status={order.status}>{orders(`statuses.${order.status}`)}</StatusBadge>
      }
    >
      <div className={styles.details}>
        <Badge>{t('preview')}</Badge>
        <section className={styles.section}>
          <h2 className={styles.panelTitle}>{t('recipient')}</h2>
          <dl className={styles.detailList}>
            <div className={styles.detailRow}>
              <dt>{t('name')}</dt>
              <dd>{orders(`recipients.${order.recipient}`)}</dd>
            </div>
            <div className={styles.detailRow}>
              <dt>{t('phone')}</dt>
              <dd>
                <a href={'tel:' + order.phone.replaceAll(' ', '')}>{order.phone}</a>
              </dd>
            </div>
          </dl>
        </section>
        <section className={styles.section}>
          <h2 className={styles.panelTitle}>{t('composition')}</h2>
          <ul className={styles.productList}>
            <ProductRow
              variant="summary"
              image={bouquet.image}
              title={
                order.bouquet === 'custom'
                  ? orders('customBouquet')
                  : bouquets(`${order.bouquet}.title`)
              }
              description={t('oneComposition')}
              price={formatMoney(order.price, locale)}
            />
          </ul>
        </section>
        <section className={styles.section}>
          <h2 className={styles.panelTitle}>{t('delivery')}</h2>
          <dl className={styles.detailList}>
            <div className={styles.detailRow}>
              <dt>{t('address')}</dt>
              <dd>{t(`addresses.${delivery.address}`)}</dd>
            </div>
            <div className={styles.detailRow}>
              <dt>{t('window')}</dt>
              <dd>{order.window}</dd>
            </div>
            <div className={styles.detailRow}>
              <dt>{t('courier')}</dt>
              <dd>{t(`couriers.${delivery.courier}`)}</dd>
            </div>
            {delivery.note !== 'none' && (
              <div className={styles.detailRow}>
                <dt>{t('comment')}</dt>
                <dd>{t(`notes.${delivery.note}`)}</dd>
              </div>
            )}
          </dl>
        </section>
      </div>
    </Drawer>
  );
}
