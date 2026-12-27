import { sections, type MenuData, type MenuSection } from './menu';
export type CatalogQuery = Record<string, string | string[] | undefined>;

export function resolveCatalogMenu(data: MenuData, query: CatalogQuery) {
  if (['section', 'item', 'category'].some((key) => Array.isArray(query[key]))) return null;
  const section = (query.section ?? 'compositions') as MenuSection;
  if (!sections.includes(section)) return null;
  const items = data[section].filter((item) => item.visible);
  const requested = (query.item ?? query.category) as string | undefined;
  const selected = requested
    ? items.find(
        (item) =>
          item.slug === requested || item.id === requested || item.aliases.includes(requested),
      )
    : items.find((item) => item.isDefault);
  if (!selected) return null;
  const canonical = selected.href;
  const targetQuery = new URLSearchParams(canonical.split('?')[1]);
  const normalize = Boolean(
    query.category !== undefined ||
    (requested || null) !== selected.slug ||
    (query.section ?? null) !== targetQuery.get('section'),
  );
  let redirectTo: string | null = null;
  if (normalize) {
    for (const [key, value] of Object.entries(query)) {
      if (['item', 'category', 'section'].includes(key) || value === undefined) continue;
      for (const part of Array.isArray(value) ? value : [value]) targetQuery.append(key, part);
    }
    redirectTo = '/bouquets' + (targetQuery.size ? '?' + targetQuery.toString() : '');
  }
  return { items, selected, section, canonical, redirectTo };
}
