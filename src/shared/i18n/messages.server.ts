import 'server-only';
import { cache } from 'react';
import { createClient } from '@supabase/supabase-js';
import { getSupabaseConfig } from '@/shared/config/env';
import type { Locale } from '@/shared/config/region';
import { localMessages, mergeLanguagePack } from './dictionaries';
import type { Database } from '@/shared/lib/supabase/database.types';

export const languagePackTag = (locale: Locale) => `language-pack:${locale}`;

export const getLocalizedMessages = cache(async (locale: Locale) => {
  const config = getSupabaseConfig();
  if (!config) return localMessages[locale];

  try {
    const supabase = createClient<Database>(config.url, config.publishableKey, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: {
        fetch: (input, init) =>
          fetch(input, { ...init, next: { revalidate: 60, tags: [languagePackTag(locale)] } }),
      },
    });

    const { data, error } = await supabase
      .from('language_packs')
      .select('messages')
      .eq('locale', locale)
      .maybeSingle();

    if (error) throw error;
    return data ? mergeLanguagePack(locale, data.messages) : localMessages[locale];
  } catch (error) {
    console.warn('Language pack unavailable', locale, error);
    return localMessages[locale];
  }
});
