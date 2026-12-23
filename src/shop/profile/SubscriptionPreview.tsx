'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { formatDateTime, formatMoney } from '@/shared/lib/formatters';
import { previewSubscription } from './profilePreviewData';
import styles from './ProfilePage.module.css';

export function SubscriptionPreview() {
  const t = useTranslations('shop.profile.subscription');
  const locale = useLocale();
  const [skipped, setSkipped] = useState(false);
  const { bouquet, nextDate, resumeDate, window, price } = previewSubscription;
  const dateLabel = (date: string) =>
    formatDateTime(
      `${date}T00:00:00Z`,
      locale,
      { weekday: 'long', month: 'long', day: 'numeric' },
      'UTC',
    );

  return (
    <Card variant="highlight" className={styles.subscriptionCard} id="subscription">
      <div className={styles.subscriptionDetails}>
        <Image
          src={bouquet.image}
          alt={t('imageAlt')}
          width={80}
          height={96}
          className={styles.subscriptionImage}
          unoptimized
        />
        <div className={styles.subscriptionCopy}>
          <Badge variant={skipped ? 'neutral' : 'botanical'}>
            {t(skipped ? 'paused' : 'active')}
          </Badge>
          <h2 className={styles.panelTitle}>{t('title')}</h2>
          <p aria-live="polite">
            {skipped
              ? t('skipped', {
                  date: dateLabel(nextDate),
                  resume: dateLabel(resumeDate),
                  price: formatMoney(price, locale),
                })
              : t('next', { date: dateLabel(nextDate), window, price: formatMoney(price, locale) })}
          </p>
        </div>
      </div>
      <Button
        variant="outline"
        size="sm"
        className={styles.subscriptionAction}
        aria-pressed={skipped}
        onClick={() => setSkipped((current) => !current)}
      >
        {t(skipped ? 'undo' : 'skip')}
      </Button>
    </Card>
  );
}
