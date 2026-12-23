import { previewBouquets } from '@/shop/catalog/previewBouquets';

// Illustrative data from the Stitch user profile.
export const previewProfilePhone = '+380675550194';

export const previewSubscription = {
  bouquet: previewBouquets.blush,
  nextDate: '2026-12-25',
  resumeDate: '2027-01-01',
  window: '13:00–16:00',
  price: 110000,
} as const;

export const previewOrders = [
  { id: 'OA-1048', bouquet: previewBouquets.blush, status: 'preparing', window: '13:00–16:00' },
  { id: 'OA-1019', bouquet: previewBouquets.sage, status: 'delivered', date: '2026-12-11' },
  { id: 'OA-0984', bouquet: previewBouquets.dried, status: 'delivered', date: '2026-11-27' },
] as const;
