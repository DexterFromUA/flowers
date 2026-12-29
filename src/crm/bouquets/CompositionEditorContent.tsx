'use client';

import { useEffect, useState } from 'react';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { useTranslations } from 'next-intl';
import { z } from 'zod';
import { readMenu } from '@/domains/menu/menu';
import {
  compositionInput,
  duplicateComposition,
  loadRecipeFlowers,
  newComposition,
  readComposition,
} from '@/domains/compositions/compositions';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { CrmWorkspace } from '@/crm/workspace/CrmWorkspace';
import { CompositionEditor } from './CompositionEditor';

export type CompositionConfig = { url: string; publishableKey: string } | null;
async function load(client: SupabaseClient, id: string, duplicate?: string) {
  const target = id === 'new' ? duplicate : id;
  if (target && !z.uuid().safeParse(target).success) throw new Error('not_found');
  const [entry, menu, flowers] = await Promise.all([
    target ? readComposition(client, target) : null,
    readMenu(client, 'read_crm_menu'),
    loadRecipeFlowers(client),
  ]);
  if (target && !entry) throw new Error('not_found');
  return {
    initial: entry
      ? duplicate && id === 'new'
        ? duplicateComposition(entry)
        : compositionInput(entry)
      : newComposition(),
    existing: id === 'new' ? null : entry,
    menu,
    flowers,
  };
}
export function CompositionEditorContent({
  config,
  id,
  duplicate,
  mediaEnabled,
}: {
  config: CompositionConfig;
  id: string;
  duplicate?: string;
  mediaEnabled: boolean;
}) {
  const t = useTranslations('crm.compositions');
  const [client] = useState(() =>
    config
      ? createClient(config.url, config.publishableKey, {
          auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
        })
      : null,
  );
  const [result, setResult] = useState<Awaited<ReturnType<typeof load>> | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!client) return;
    let active = true;
    load(client, id, duplicate).then(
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
  }, [client, id, duplicate, attempt]);
  if (client && result)
    return (
      <CompositionEditor
        key={id + (duplicate ?? '')}
        client={client}
        {...result}
        mediaEnabled={mediaEnabled}
      />
    );
  return (
    <CrmWorkspace preview={false} description={t('description')}>
      <Card>
        <p role={failed || !client ? 'alert' : 'status'}>
          {!client ? t('notConfigured') : failed ? t('loadFailed') : t('loading')}
        </p>
        {failed && (
          <Button variant="outline" onClick={() => setAttempt((v) => v + 1)}>
            {t('refresh')}
          </Button>
        )}
      </Card>
    </CrmWorkspace>
  );
}
