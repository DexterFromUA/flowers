'use client';

import { useEffect, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { useLocale, useTranslations } from 'next-intl';
import { compositionHistory, compositionInputSchema } from '@/domains/compositions/compositions';
import { Button } from '@/shared/ui/Button';
import { formatDateTime, formatMoney } from '@/shared/lib/formatters';
import styles from './Compositions.module.css';

export function CompositionHistory({
  client,
  id,
  revision,
}: {
  client: SupabaseClient;
  id: string;
  revision: number;
}) {
  const t = useTranslations('crm.compositions');
  const locale = useLocale();
  const [result, setResult] = useState<Awaited<ReturnType<typeof compositionHistory>> | null>(null);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    compositionHistory(client, id).then(
      (data) => {
        if (active) {
          setResult(data);
          setFailed(false);
        }
      },
      () => {
        if (active) setFailed(true);
      },
    );
    return () => {
      active = false;
    };
  }, [client, id, revision, attempt]);
  async function more() {
    if (!result || loading) return;
    setLoading(true);
    setFailed(false);
    try {
      const next = await compositionHistory(client, id, result.items.at(-1)?.id);
      setResult({ items: [...result.items, ...next.items], hasMore: next.hasMore });
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }
  return (
    <section className={styles.stack} aria-label={t('history')}>
      <h2 className={styles.title}>{t('history')}</h2>
      {failed && (
        <div role="alert">
          <p>{t('loadFailed')}</p>
          <Button
            onClick={() => (result ? void more() : setAttempt((v) => v + 1))}
            variant="outline"
          >
            {t('refresh')}
          </Button>
        </div>
      )}
      {!result && !failed && <p role="status">{t('loading')}</p>}
      <ol className={styles.history}>
        {result?.items.map((entry) => {
          const snapshot = compositionInputSchema.safeParse(entry.snapshot);
          const fields = (
            [
              'product_type',
              'slug',
              'aliases',
              'name_uk',
              'name_en',
              'description_uk',
              'description_en',
              'care_uk',
              'care_en',
              'status',
              'featured',
              'sort_order',
              'images',
              'menu_ids',
              'variants',
            ] as const
          ).filter((key) => entry.changed_fields.includes(key));
          return (
            <li key={entry.id}>
              <strong>{t(`events.${entry.kind}`)}</strong>
              <span className={styles.muted}>
                {formatDateTime(entry.created_at, locale)} · {t('crmActor')}
              </span>
              {fields.length > 0 && (
                <p className={styles.muted}>
                  {fields.map((key) => t(`fields.${key}`)).join(' · ')}
                </p>
              )}
              {snapshot.success && (
                <details>
                  <summary>{t('viewSnapshot')}</summary>
                  <div className={styles.stack}>
                    <p>
                      {locale === 'uk' ? snapshot.data.name_uk : snapshot.data.name_en} ·{' '}
                      {t(`statuses.${snapshot.data.status}`)}
                    </p>
                    {snapshot.data.variants.map((v) => (
                      <p key={v.id}>
                        {locale === 'uk' ? v.name_uk : v.name_en} · {formatMoney(v.price, locale)} ·{' '}
                        {t('stems', {
                          count: v.recipe.reduce((sum, line) => sum + line.quantity, 0),
                        })}
                      </p>
                    ))}
                  </div>
                </details>
              )}
            </li>
          );
        })}
      </ol>
      {result?.hasMore && (
        <Button variant="outline" loading={loading} onClick={() => void more()}>
          {t('loadMore')}
        </Button>
      )}
    </section>
  );
}
