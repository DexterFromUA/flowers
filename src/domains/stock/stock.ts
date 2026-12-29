import type { SupabaseClient } from '@supabase/supabase-js';
import { z } from 'zod';

export const flowerKinds = ['flower', 'foliage', 'dried', 'sweet', 'gift', 'material'] as const;
export const movementKinds = ['receipt', 'write_off', 'recount'] as const;
export type MovementKind = (typeof movementKinds)[number];
export const flowerSchema = z.object({
  id: z.uuid(),
  name_uk: z.string(),
  name_en: z.string(),
  variety: z.string(),
  color: z.string(),
  kind: z.enum(flowerKinds),
  minimum: z.number().int().nonnegative(),
  sale_price: z.number().int().nonnegative(),
  quantity: z.number().int().nonnegative(),
  reserved: z.number().int().nonnegative(),
  available: z.number().int().nonnegative(),
  needs_restock: z.boolean(),
  archived: z.boolean(),
  version: z.number().int(),
});
export type Flower = z.infer<typeof flowerSchema>;
export type FlowerDetails = Pick<
  Flower,
  'name_uk' | 'name_en' | 'variety' | 'color' | 'kind' | 'minimum' | 'sale_price'
>;
const summarySchema = z.object({
  quantity: z.number().int().nonnegative(),
  reserved: z.number().int().nonnegative(),
  low: z.number().int().nonnegative(),
});
export const batchSchema = z.object({
  id: z.uuid(),
  sequence: z.number().int().safe(),
  flower_id: z.uuid(),
  source_movement_id: z.uuid().nullable(),
  received_date: z.string(),
  initial_quantity: z.number().int().positive(),
  quantity: z.number().int().nonnegative(),
  reserved: z.number().int().nonnegative(),
  unit_cost: z.number().int().nullable(),
  legacy: z.boolean(),
  cost_confirmed_at: z.string().nullable(),
  cost_comment: z.string(),
});
export type StockBatch = z.infer<typeof batchSchema>;
const allocationSchema = z.object({
  batch_id: z.uuid(),
  batch_sequence: z.number().int().safe(),
  received_date: z.string(),
  quantity_delta: z.number().int(),
  unit_cost: z.number().int().nullable(),
  migrated: z.boolean(),
});
const movementSchema = z.object({
  id: z.uuid(),
  sequence: z.number().int().safe(),
  kind: z.enum(movementKinds),
  quantity_before: z.number().int(),
  quantity_after: z.number().int(),
  delta: z.number().int(),
  unit_cost: z.number().int().nullable(),
  operation_date: z.string(),
  created_at: z.string(),
  allocations: z.array(allocationSchema),
  reason: z.enum(['delivery', 'wilted', 'damaged', 'other', 'count']),
  comment: z.string(),
});
export type StockMovement = z.infer<typeof movementSchema>;
export type MovementInput = {
  kind: MovementKind;
  amount: number;
  unit_cost: number | null;
  operation_date: string;
  reason: StockMovement['reason'];
  comment: string;
  expected_version: number;
  batch_id?: string | null;
};
export const stockPageSize = 25;

export async function listFlowers(
  client: SupabaseClient,
  filters: {
    query: string;
    kind: 'all' | Flower['kind'];
    status: 'active' | 'low' | 'archived';
    page: number;
  },
) {
  let query = client
    .from('flowers')
    .select('*', { count: 'exact' })
    .eq('archived', filters.status === 'archived');
  if (filters.kind !== 'all') query = query.eq('kind', filters.kind);
  if (filters.status === 'low') query = query.eq('needs_restock', true);
  if (filters.query.trim()) {
    const pattern =
      '"%' +
      filters.query
        .trim()
        .replaceAll('\\', '\\\\')
        .replaceAll('"', '\\"')
        .replaceAll('%', '\\%')
        .replaceAll('_', '\\_') +
      '%"';
    query = query.or(
      ['name_uk', 'name_en', 'variety', 'color']
        .map((field) => field + '.ilike.' + pattern)
        .join(','),
    );
  }
  const [rows, summary] = await Promise.all([
    query
      .order('created_at', { ascending: false })
      .order('id', { ascending: false })
      .range(filters.page * stockPageSize, (filters.page + 1) * stockPageSize - 1),
    client.rpc('stock_summary'),
  ]);
  if (rows.error) throw rows.error;
  if (summary.error) throw summary.error;
  return {
    items: z.array(flowerSchema).parse(rows.data),
    total: rows.count ?? 0,
    summary: summarySchema.parse(summary.data),
  };
}

export async function saveFlower(
  client: SupabaseClient,
  id: string,
  version: number | null,
  details: FlowerDetails,
) {
  const { data, error } = await client.rpc('save_flower', {
    flower_id: id,
    expected_version: version,
    details,
  });
  if (error) throw error;
  return flowerSchema.parse(data);
}
export async function archiveFlower(client: SupabaseClient, flower: Flower, archive: boolean) {
  const { data, error } = await client.rpc('archive_flower', {
    flower_id: flower.id,
    expected_version: flower.version,
    archive,
  });
  if (error) throw error;
  return flowerSchema.parse(data);
}
export async function recordMovement(
  client: SupabaseClient,
  id: string,
  flowerId: string,
  movement: MovementInput,
) {
  const { data, error } = await client.rpc('record_stock_movement', {
    request_id: id,
    flower_id: flowerId,
    movement,
  });
  if (error) throw error;
  return flowerSchema.parse(data);
}
export async function flowerHistory(client: SupabaseClient, flowerId: string, before?: number) {
  const { data, error } = await client.rpc('read_stock_history', {
    target_flower: flowerId,
    before_sequence: before ?? null,
  });
  if (error) throw error;
  const rows = z.array(movementSchema).parse(data);
  return { items: rows.slice(0, stockPageSize), hasMore: rows.length > stockPageSize };
}

export function stockError(
  error: unknown,
):
  | 'conflict'
  | 'insufficient'
  | 'archivedError'
  | 'saveFailed'
  | 'batchRequired'
  | 'batchDate'
  | 'batchMissing' {
  const message =
    error && typeof error === 'object' && 'message' in error ? String(error.message) : '';
  if (message === 'stock_batch_required') return 'batchRequired';
  if (message === 'stock_batch_date') return 'batchDate';
  if (message === 'stock_batch_missing') return 'batchMissing';
  if (message === 'stock_batch_balance') return 'conflict';
  if (message === 'stock_conflict') return 'conflict';
  if (message === 'stock_insufficient') return 'insufficient';
  if (message === 'stock_archived') return 'archivedError';
  return 'saveFailed';
}

export async function flowerBatches(
  client: SupabaseClient,
  flowerId: string,
  includeEmpty: boolean,
  after?: StockBatch,
) {
  let query = client
    .from('stock_batches')
    .select('*')
    .eq('flower_id', flowerId)
    .order('received_date')
    .order('sequence')
    .limit(stockPageSize + 1);
  if (!includeEmpty) query = query.gt('quantity', 0);
  if (after)
    query = query.or(
      'received_date.gt.' +
        after.received_date +
        ',and(received_date.eq.' +
        after.received_date +
        ',sequence.gt.' +
        after.sequence +
        ')',
    );
  const { data, error } = await query;
  if (error) throw error;
  const rows = z.array(batchSchema).parse(data);
  return { items: rows.slice(0, stockPageSize), hasMore: rows.length > stockPageSize };
}
export async function confirmBatchCost(
  client: SupabaseClient,
  flower: Flower,
  batch: StockBatch,
  cost: number,
  comment: string,
) {
  const { data, error } = await client.rpc('confirm_batch_cost', {
    target_batch: batch.id,
    expected_version: flower.version,
    unit_cost: cost,
    comment,
  });
  if (error) throw error;
  return flowerSchema.parse(data);
}
