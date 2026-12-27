import 'server-only';
import { cache } from 'react';
import { createClient } from '@supabase/supabase-js';
import { connection } from 'next/server';
import { getLocale, getTranslations } from 'next-intl/server';
import { menuItemHref, readMenu, type MenuData } from '@/domains/menu/menu';
import { getSupabaseConfig } from '@/shared/config/env';
import { buildShopNavigation, previewShopNavigation } from './navigation';

async function previewMenu(): Promise<MenuData> {
  const [uk, en] = await Promise.all([
    getTranslations({ locale: 'uk', namespace: 'shop.layout.navigation' }),
    getTranslations({ locale: 'en', namespace: 'shop.layout.navigation' }),
  ]);
  const result: MenuData = { compositions: [], gifts: [], occasions: [] };
  for (const item of previewShopNavigation) {
    if (!('children' in item)) continue;
    result[item.id] = item.children.map((child) => {
      const isDefault = child.id.startsWith('all-');
      const slug = isDefault ? null : child.id;
      return {
        id: child.id,
        slug,
        uk: uk(child.label),
        en: en(child.label),
        visible: true,
        isDefault,
        aliases: [],
        href: menuItemHref(item.id, slug),
      };
    });
  }
  return result;
}

// Layout and catalog share one snapshot per request.
export const getStorefrontData = cache(async (): Promise<MenuData> => {
  const config = getSupabaseConfig();
  if (!config) return previewMenu();
  await connection();
  const db = createClient(config.url, config.publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, options) =>
        fetch(input, { ...options, cache: 'no-store', signal: AbortSignal.timeout(5000) }),
    },
  });
  try {
    return await readMenu(db);
  } catch {
    console.error('Failed to load the storefront menu.');
    const preview = await previewMenu();
    return {
      compositions: preview.compositions.filter((item) => item.isDefault),
      gifts: preview.gifts.filter((item) => item.isDefault),
      occasions: preview.occasions.filter((item) => item.isDefault),
    };
  }
});

export async function getStorefrontMenu() {
  const [data, locale, t] = await Promise.all([
    getStorefrontData(),
    getLocale(),
    getTranslations('shop.layout.navigation'),
  ]);
  return buildShopNavigation(data, locale, (key) => t(key));
}
