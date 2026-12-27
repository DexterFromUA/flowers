import type { MenuData, MenuSection } from '@/domains/menu/menu';
export interface ShopNavigationLink {
  id: string;
  label: string;
  href?: string;
  isDefault?: boolean;
}

export type ShopNavigationItem =
  | { id: string; label: string; href: string; children?: never }
  | { id: string; label: string; activePath?: string; children: readonly ShopNavigationLink[] };

// Offline preview for the playbook and local development without Supabase.
export const previewShopNavigation = [
  {
    id: 'compositions',
    label: 'compositions',
    activePath: '/bouquets',
    children: [
      { id: 'all-compositions', label: 'allCompositions', href: '/bouquets', isDefault: true },
      { id: 'signature', label: 'signatureBouquets' },
      { id: 'mono', label: 'monoBouquets' },
      { id: 'vases', label: 'vaseArrangements' },
      { id: 'dried', label: 'driedFlowers' },
    ],
  },
  { id: 'generator', label: 'generator', href: '/bouquet-builder' },
  {
    id: 'gifts',
    label: 'gifts',
    children: [
      { id: 'all-gifts', label: 'allGifts', href: '/bouquets?section=gifts', isDefault: true },
      { id: 'certificates', label: 'giftCertificates' },
      { id: 'cards', label: 'greetingCards' },
      { id: 'candles', label: 'candles' },
      { id: 'sweets', label: 'sweets' },
    ],
  },
  {
    id: 'occasions',
    label: 'occasions',
    children: [
      {
        id: 'all-occasions',
        label: 'allOccasions',
        href: '/bouquets?section=occasions',
        isDefault: true,
      },
      { id: 'birthday', label: 'birthday' },
      { id: 'romance', label: 'romance' },
      { id: 'wedding', label: 'wedding' },
      { id: 'thanks', label: 'thanks' },
      { id: 'everyday', label: 'everyday' },
    ],
  },
] as const satisfies readonly ShopNavigationItem[];

export const shopFooterNavigation = [
  { label: 'bouquets', href: '/bouquets' },
  { label: 'stems', href: '/#seasonal' },
  { label: 'constructor', href: '/bouquet-builder' },
] as const;

export const shopServiceNavigation = [
  { label: 'sameDayDelivery', href: '/bouquets' },
  { label: 'events', href: '/#occasions' },
] as const;

export function buildShopNavigation(
  data: MenuData,
  locale: string,
  translate: (key: MenuSection | 'generator') => string,
): ShopNavigationItem[] {
  return previewShopNavigation.map((item) => {
    const label = translate(item.id);
    if (item.id === 'generator') return { id: item.id, label, href: item.href };
    const children = data[item.id]
      .filter((entry) => entry.visible)
      .map((entry) => ({
        id: entry.id,
        label: locale === 'uk' ? entry.uk : entry.en,
        href: entry.href,
        isDefault: entry.isDefault,
      }));
    if (children.length === 1 && children[0]?.isDefault)
      return { id: item.id, label, href: children[0].href };
    return {
      id: item.id,
      label,
      children,
      ...('activePath' in item ? { activePath: item.activePath } : {}),
    };
  });
}
