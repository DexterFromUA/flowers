import { previewOrders } from '@/crm/overview/previewDashboard';

export type PreviewOrder = (typeof previewOrders)[number];
export const previewDeliveryDetails = {
  'OA-1048': { address: 'pechersk', courier: 'andrii', note: 'call' },
  'OA-1047': { address: 'podil', courier: 'andrii', note: 'none' },
  'OA-1046': { address: 'center', courier: 'unassigned', note: 'surprise' },
  'OA-1045': { address: 'obolon', courier: 'sofia', note: 'none' },
  'OA-1044': { address: 'solomianka', courier: 'sofia', note: 'none' },
} as const satisfies Record<PreviewOrder['id'], { address: string; courier: string; note: string }>;
