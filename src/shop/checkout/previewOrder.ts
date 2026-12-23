import { useLocale, useTranslations } from 'next-intl';
import { formatMoney } from '@/shared/lib/formatters';
import { previewBouquets } from '@/shop/catalog/previewBouquets';

// The two items shown in the Stitch checkout reference.
export const previewOrderProducts = [previewBouquets.blush, previewBouquets.dried] as const;

export function usePreviewOrder() {
  const t = useTranslations('shop.checkout.summary');
  const products = useTranslations('shop.bouquets');
  const detail = useTranslations('shop.bouquetDetail');
  const locale = useLocale();
  const items = previewOrderProducts.map(({ id, image, price }) => ({
    id,
    image,
    title: products(`${id}.title`),
    variant: id === 'blush' ? detail('sizes.standard') : t('dried'),
    quantity: 1,
    priceLabel: formatMoney(price, locale),
  }));
  const subtotal = previewOrderProducts.reduce((sum, product) => sum + product.price, 0);
  const subtotalLabel = formatMoney(subtotal, locale);

  return {
    items,
    summary: {
      subtotal: subtotalLabel,
      delivery: t('complimentary'),
      total: subtotalLabel,
    },
  };
}
