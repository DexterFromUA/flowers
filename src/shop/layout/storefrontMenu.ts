import 'server-only';
import { createClient } from '@supabase/supabase-js';
import { connection } from 'next/server';
import { getLocale, getTranslations } from 'next-intl/server';
import { readMenu } from '@/domains/menu/menu';
import { getSupabaseConfig } from '@/shared/config/env';
import { previewShopNavigation, type ShopNavigationItem } from './navigation';

export async function getStorefrontMenu(): Promise<ShopNavigationItem[] | undefined> {
  const config = getSupabaseConfig();
  if (!config) return undefined;
  await connection();
  const [locale, t] = await Promise.all([getLocale(), getTranslations('shop.layout.navigation')]);
  const db = createClient(config.url, config.publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, options) =>
        fetch(input, { ...options, cache: 'no-store', signal: AbortSignal.timeout(5000) }),
    },
  });
  const data = await readMenu(db).catch(() => {
    console.error('Failed to load the storefront menu.');
    return null;
  });
  const items: ShopNavigationItem[] = [];
  for (const item of previewShopNavigation) {
    const label = t(item.label);
    if ('href' in item) {
      items.push({ ...item, label });
      continue;
    }
    const children = (data?.[item.id] ?? [])
      .filter((entry) => entry.visible)
      .map((entry) => ({
        id: entry.id,
        label: locale === 'uk' ? entry.uk : entry.en,
        href: entry.href || '/bouquets?category=' + encodeURIComponent(entry.slug ?? entry.id),
      }));
    if (children.length) items.push({ ...item, label, children });
    else if ('activePath' in item) items.push({ id: item.id, label, href: item.activePath });
  }
  return items;
}
