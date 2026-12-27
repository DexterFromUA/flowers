'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { useTranslations } from 'next-intl';
import { readMenu, type MenuData } from '@/domains/menu/menu';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { Container } from '@/shared/ui/Container';
import { CategoriesPage } from './CategoriesPage';
import styles from './CategoriesPage.module.css';

export function CategoriesContent({
  config,
}: {
  config: { url: string; publishableKey: string } | null;
}) {
  const t = useTranslations('crm.categories');
  const common = useTranslations('common');
  const [client] = useState(
    () =>
      config &&
      createClient(config.url, config.publishableKey, {
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      }),
  );
  const [menu, setMenu] = useState<MenuData | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!client) return;
    let active = true;
    readMenu(client, 'read_crm_menu').then(
      (data) => {
        if (active) setMenu(data);
      },
      () => {
        if (active) setFailed(true);
      },
    );
    return () => {
      active = false;
    };
  }, [client, attempt]);

  if (client && menu) {
    return <CategoriesPage initialMenu={menu} client={client} />;
  }
  return (
    <main>
      <Container width="crm" className={styles.page}>
        <Card className={styles.access}>
          {!client ? (
            <p role="alert">{t('notConfigured')}</p>
          ) : failed ? (
            <>
              <p role="alert">{t('loadFailed')}</p>
              <Button
                variant="outline"
                onClick={() => {
                  setFailed(false);
                  setAttempt((value) => value + 1);
                }}
              >
                {t('retry')}
              </Button>
            </>
          ) : (
            <p role="status">{common('loading')}</p>
          )}
        </Card>
      </Container>
    </main>
  );
}
