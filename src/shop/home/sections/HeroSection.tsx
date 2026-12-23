import Image from 'next/image';
import { ArrowRight, Flower2, Gift, HandHeart } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Badge } from '@/shared/ui/Badge';
import { ButtonLink } from '@/shared/ui/ButtonLink';
import { Card } from '@/shared/ui/Card';
import { Section } from '@/shared/ui/Section';
import { SplitLayout } from '@/shared/ui/SplitLayout';
import { formatMoney } from '@/shared/lib/formatters';
import { previewBouquets } from '@/shop/catalog/previewBouquets';
import styles from '../HomePage.module.css';

const details = [
  { key: 'seasonal', Icon: Flower2 },
  { key: 'individual', Icon: HandHeart },
  { key: 'packaging', Icon: Gift },
] as const;

export function HeroSection() {
  const t = useTranslations('shop.home.hero');
  const bouquets = useTranslations('shop.bouquets');
  const locale = useLocale();
  const featured = previewBouquets.garden;

  return (
    <Section className={styles.hero} aria-labelledby="hero-title">
      <SplitLayout
        ratio="primary-wide"
        className={styles.editorialSplit}
        primary={
          <div className={styles.heroCopy}>
            <Badge variant="botanical">{t('badge')}</Badge>
            <h1 id="hero-title" className={styles.heroTitle}>
              {t('title')}
            </h1>
            <p className={styles.heroDescription}>{t('description')}</p>
            <div className={styles.actions}>
              <ButtonLink href="/bouquets" size="lg">
                {t('shop')}
                <ArrowRight aria-hidden="true" className={styles.icon} />
              </ButtonLink>
              <ButtonLink href="/bouquet-builder" size="lg" variant="secondary">
                {t('create')}
              </ButtonLink>
            </div>
            <ul className={styles.heroDetails}>
              {details.map(({ key, Icon }) => (
                <li key={key}>
                  <Icon aria-hidden="true" className={styles.icon} />
                  <span>{t(`details.${key}`)}</span>
                </li>
              ))}
            </ul>
          </div>
        }
        secondary={
          <Card variant="highlight" className={styles.heroFrame}>
            <Image
              src={featured.image}
              alt={t('imageAlt')}
              className={styles.heroImage}
              loading="eager"
              fetchPriority="high"
              unoptimized
            />
            <div className={styles.heroCaption}>
              <div>
                <h2>{bouquets('garden.title')}</h2>
                <p className={styles.metadata}>{bouquets('garden.meta')}</p>
              </div>
              <Badge>{formatMoney(featured.price, locale)}</Badge>
            </div>
          </Card>
        }
      />
    </Section>
  );
}
