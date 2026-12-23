import { previewBouquets } from '@/shop/catalog/previewBouquets';

// Demonstration figures for the supplied CRM design.
export const previewMetrics = {
  revenue: 2480000,
  growth: 18,
  pending: 14,
  sameDay: 6,
  ready: 22,
  low: 1,
  nextCourier: '13:00',
  courierStops: 5,
} as const;

export const previewOrders = [
  {
    id: 'OA-1048',
    recipient: 'olena',
    phone: '+380 67 555 01 94',
    bouquet: 'blush',
    window: '13:00–16:00',
    status: 'preparing',
    price: previewBouquets.blush.price,
  },
  {
    id: 'OA-1047',
    recipient: 'oleh',
    phone: '+380 50 000 00 10',
    bouquet: 'garden',
    window: '13:00–16:00',
    status: 'courier',
    price: previewBouquets.garden.price,
  },
  {
    id: 'OA-1046',
    recipient: 'marta',
    phone: '+380 93 000 00 32',
    bouquet: 'custom',
    window: '16:00–19:00',
    status: 'preparing',
    price: 145000,
  },
  {
    id: 'OA-1045',
    recipient: 'danylo',
    phone: '+380 68 000 00 09',
    bouquet: 'terracotta',
    window: '09:00–12:00',
    status: 'delivered',
    price: previewBouquets.terracotta.price,
  },
  {
    id: 'OA-1044',
    recipient: 'iryna',
    phone: '+380 97 000 00 28',
    bouquet: 'ivory',
    window: '09:00–12:00',
    status: 'delivered',
    price: previewBouquets.ivory.price,
  },
] as const;

export const previewReadyStock = [
  { bouquet: previewBouquets.blush, quantity: 6, low: false },
  { bouquet: previewBouquets.terracotta, quantity: 2, low: true },
  { bouquet: previewBouquets.garden, quantity: 5, low: false },
  { bouquet: previewBouquets.sage, quantity: 4, low: false },
  { bouquet: previewBouquets.ivory, quantity: 5, low: false },
] as const;

export const previewStemAlerts = [
  { id: 'dahlia', quantity: 9 },
  { id: 'peony', quantity: 18 },
] as const;
