import 'server-only';
import { cache } from 'react';
import { connection } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { getSupabaseConfig } from '@/shared/config/env';
import { publicCompositionListSchema, publicCompositionSchema } from './compositions';

function client() {
  const config = getSupabaseConfig();
  if (!config) return null;
  return createClient(config.url, config.publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, options) =>
        fetch(input, { ...options, cache: 'no-store', signal: AbortSignal.timeout(8000) }),
    },
  });
}
export const getPublishedComposition = cache(async (address: string) => {
  const db = client();
  if (!db) return null;
  await connection();
  const { data, error } = await db.rpc('read_published_composition', { address });
  if (error) throw error;
  return data ? publicCompositionSchema.parse(data) : null;
});
export const getPublishedCompositions = cache(
  async (menuId: string | null = null, featured = false, page = 0, size = 24) => {
    const db = client();
    if (!db) return null;
    await connection();
    const { data, error } = await db.rpc('read_published_compositions', {
      menu_filter: menuId,
      featured_only: featured,
      page,
      page_size: size,
    });
    if (error) throw error;
    return publicCompositionListSchema.parse(data);
  },
);
