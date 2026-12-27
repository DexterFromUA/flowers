import type { SupabaseClient } from '@supabase/supabase-js';
import { z } from 'zod';

export const sections = ['compositions', 'gifts', 'occasions'] as const;
export type MenuSection = (typeof sections)[number];

const entry = z.object({
  id: z.uuid(),
  slug: z.string().nullable(),
  uk: z.string(),
  en: z.string(),
  href: z.string(),
  visible: z.boolean(),
  isDefault: z.boolean(),
  aliases: z.array(z.string()).default([]),
});
const menu = z.object({
  compositions: z.array(entry).default([]),
  gifts: z.array(entry).default([]),
  occasions: z.array(entry).default([]),
});

export type MenuEntry = z.infer<typeof entry>;
export type MenuData = z.infer<typeof menu>;

export async function readMenu(
  client: SupabaseClient,
  source: 'read_menu' | 'read_crm_menu' = 'read_menu',
) {
  const { data, error } = await client.rpc(source);
  if (error) throw error;
  return menu.parse(data);
}

export async function saveSection(
  client: SupabaseClient,
  target: MenuSection,
  previous: MenuEntry[],
  entries: MenuEntry[],
) {
  const { data, error } = await client.rpc('save_menu_section', {
    target,
    previous_entries: previous,
    entries,
  });
  if (error) throw error;
  return menu.parse(data);
}

export function menuItemHref(section: MenuSection, slug?: string | null) {
  const base = section === 'compositions' ? '/bouquets' : '/bouquets?section=' + section;
  return slug
    ? base + (section === 'compositions' ? '?' : '&') + 'item=' + encodeURIComponent(slug)
    : base;
}
