import {
  CakeSlice,
  Flower,
  Flower2,
  Gift,
  GlassWater,
  HandHeart,
  Heart,
  Sparkles,
  PartyPopper,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Card } from '@/shared/ui/Card';
import { Section } from '@/shared/ui/Section';
import { ButtonLink } from '@/shared/ui/ButtonLink';
import styles from '../HomePage.module.css';

const categories = [
  { key: 'signature', Icon: Flower2, tone: 'blush' },
  { key: 'mono', Icon: Flower, tone: 'sage' },
  { key: 'boxes', Icon: Gift, tone: 'ivory' },
  { key: 'arrangements', Icon: GlassWater, tone: 'neutral' },
] as const;

const occasions = [
  { key: 'birthday', Icon: CakeSlice },
  { key: 'romance', Icon: Heart },
  { key: 'wedding', Icon: PartyPopper },
  { key: 'thanks', Icon: HandHeart },
  { key: 'everyday', Icon: Sparkles },
] as const;

export function CategorySection() {
  const t = useTranslations('shop.home.categories');

  return (
    <Section id="categories" divided aria-labelledby="categories-title">
      <div className={styles.sectionHeader}>
        <h2 id="categories-title" className={styles.heading}>
          {t('title')}
        </h2>
        <ButtonLink href="/bouquets" variant="outline" size="sm">
          {t('browse')}
        </ButtonLink>
      </div>
      <div className={styles.categoryGrid}>
        {categories.map(({ key, Icon, tone }) => (
          <Card key={key} className={styles.categoryCard} data-tone={tone}>
            <div className={styles.categoryIcon}>
              <Icon aria-hidden="true" strokeWidth={1.5} />
            </div>
            <div>
              <h3>{t(`items.${key}.title`)}</h3>
              <p>{t(`items.${key}.description`)}</p>
            </div>
          </Card>
        ))}
      </div>
    </Section>
  );
}

export function OccasionSection() {
  const t = useTranslations('shop.home.occasions');

  return (
    <Section id="occasions" tone="muted" divided aria-labelledby="occasions-title">
      <div className={styles.sectionHeader}>
        <h2 id="occasions-title" className={styles.heading}>
          {t('title')}
        </h2>
        <p>{t('description')}</p>
      </div>
      <ul className={styles.occasionGrid}>
        {occasions.map(({ key, Icon }) => (
          <li key={key} className={styles.occasion}>
            <span className={styles.occasionIcon}>
              <Icon aria-hidden="true" strokeWidth={1.5} />
            </span>
            <span>{t(`items.${key}`)}</span>
          </li>
        ))}
      </ul>
    </Section>
  );
}
