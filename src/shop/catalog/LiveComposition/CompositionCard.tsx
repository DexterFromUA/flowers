import { useLocale, useTranslations } from 'next-intl';
import type { PublicComposition } from '@/domains/compositions/compositions';
import { formatMoney } from '@/shared/lib/formatters';
import { ButtonLink } from '@/shared/ui/ButtonLink';
import { BouquetCard } from '../BouquetCard';

export function CompositionCard({
  entry,
  summary = false,
}: {
  entry: PublicComposition;
  summary?: boolean;
}) {
  const locale = useLocale();
  const t = useTranslations('shop.liveComposition');
  const catalog = useTranslations('shop.catalog');
  const available = entry.variants.some((v) => v.available > 0);
  const prices = entry.variants.map((v) => v.price);
  const min = Math.min(...prices);
  const priceLabel = prices.some((p) => p !== min)
    ? t('from', { price: formatMoney(min, locale) })
    : formatMoney(min, locale);
  const title = locale === 'uk' ? entry.name_uk : entry.name_en;
  const description = locale === 'uk' ? entry.description_uk : entry.description_en;
  const href = '/bouquets/' + entry.slug;
  if (!entry.images[0]) return null;
  if (summary)
    return (
      <BouquetCard
        image={entry.images[0].url}
        title={title}
        description={description}
        priceLabel={priceLabel}
        href={href}
      />
    );
  return (
    <BouquetCard
      variant="catalog"
      image={entry.images[0].url}
      title={title}
      description={description}
      priceLabel={priceLabel}
      href={href}
      availability={{
        label: t(available ? 'available' : 'unavailable'),
        variant: available ? 'botanical' : 'neutral',
      }}
      action={
        <ButtonLink size="sm" href={href}>
          {catalog('details')}
        </ButtonLink>
      }
      detailsLabel={catalog('details')}
    />
  );
}
