export interface ShopNavigationLink {
  id: string;
  label: string;
  href?: string;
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
      { id: 'all-compositions', label: 'allCompositions', href: '/bouquets' },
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
      { id: 'all-occasions', label: 'allOccasions', href: '/#occasions' },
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
