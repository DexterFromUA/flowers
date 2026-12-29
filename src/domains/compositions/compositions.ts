import type { SupabaseClient } from '@supabase/supabase-js';
import { z } from 'zod';
import { flowerSchema } from '@/domains/stock/stock';

export const compositionTypes = ['fresh', 'sweet', 'vase', 'dried', 'gift'] as const;
export const compositionStatuses = ['draft', 'published', 'archived'] as const;
export const imageSchema = z.object({
  url: z.url({ protocol: /^https$/ }).max(2000),
  alt_uk: z.string().max(200),
  alt_en: z.string().max(200),
});
export const recipeSchema = z.object({
  flower_id: z.uuid(),
  quantity: z.number().int().min(1).max(10000),
});
export const extraSchema = z.object({
  name_uk: z.string().trim().min(1).max(200),
  name_en: z.string().trim().min(1).max(200),
  quantity: z.number().int().min(1).max(10000),
  unit_cost: z.number().int().min(0).max(1000000000).nullable(),
});
export const estimateSchema = z.object({
  available: z.number().int().nonnegative(),
  stem_count: z.number().int().nonnegative(),
  estimated_cost: z.number().int().safe().nullable(),
  components: z.array(
    z.object({
      flower_id: z.uuid(),
      name_uk: z.string(),
      name_en: z.string(),
      required: z.number(),
      available: z.number(),
      archived: z.boolean(),
      limiting: z.boolean(),
      unknown_cost: z.boolean(),
    }),
  ),
});
const variantSchema = z.object({
  id: z.uuid(),
  name_uk: z.string().trim().min(1).max(100),
  name_en: z.string().trim().min(1).max(100),
  price: z.number().int().min(0).max(1000000000),
  recipe: z
    .array(recipeSchema)
    .max(100)
    .refine((rows) => new Set(rows.map((r) => r.flower_id)).size === rows.length),
  extras: z.array(extraSchema).max(30),
});
export const compositionInputSchema = z
  .object({
    product_type: z.enum(compositionTypes),
    name_uk: z.string().trim().min(1).max(200),
    name_en: z.string().trim().min(1).max(200),
    slug: z
      .string()
      .trim()
      .max(80)
      .regex(/^(?:[a-z0-9]+(?:-[a-z0-9]+)*)?$/),
    description_uk: z.string().max(5000),
    description_en: z.string().max(5000),
    care_uk: z.string().max(3000),
    care_en: z.string().max(3000),
    status: z.enum(compositionStatuses),
    featured: z.boolean(),
    sort_order: z.number().int().min(0).max(1000000),
    images: z.array(imageSchema).max(12),
    menu_ids: z.array(z.uuid()),
    variants: z.array(variantSchema).min(1).max(10),
    duplicated_from: z.uuid().nullable(),
  })
  .superRefine((entry, ctx) => {
    if (entry.status !== 'published') return;
    for (const key of ['description_uk', 'description_en'] as const) {
      if (!entry[key].trim())
        ctx.addIssue({ code: 'custom', path: [key], message: 'publishRequired' });
    }
    if (!entry.images.length)
      ctx.addIssue({ code: 'custom', path: ['images'], message: 'publishRequired' });
    entry.variants.forEach((v, i) => {
      if (!v.recipe.length)
        ctx.addIssue({
          code: 'custom',
          path: ['variants', i, 'recipe'],
          message: 'publishRequired',
        });
      if (!v.price)
        ctx.addIssue({
          code: 'custom',
          path: ['variants', i, 'price'],
          message: 'publishRequired',
        });
    });
  });
export type CompositionInput = z.infer<typeof compositionInputSchema>;
export const compositionSchema = z.object({
  ...compositionInputSchema.shape,
  id: z.uuid(),
  aliases: z.array(z.string()),
  version: z.number().int(),
  created_at: z.string(),
  updated_at: z.string(),
  variants: z.array(variantSchema.extend({ estimate: estimateSchema })),
});
export type Composition = z.infer<typeof compositionSchema>;
export type CompositionEstimate = z.infer<typeof estimateSchema>;
const listItemSchema = compositionSchema.omit({ variants: true, menu_ids: true }).extend({
  available: z.number().int(),
  min_price: z.number().nullable(),
  max_price: z.number().nullable(),
});
const listSchema = z.object({
  items: z.array(listItemSchema),
  total: z.number(),
  summary: z.object({ published: z.number(), draft: z.number(), blocked: z.number() }),
});
export type CompositionRow = z.infer<typeof listItemSchema>;
export type CompositionList = z.infer<typeof listSchema>;
export async function listCompositions(
  client: SupabaseClient,
  filters: {
    search: string;
    status: string;
    menu: string;
    availability: string;
    page: number;
  },
) {
  const { data, error } = await client.rpc('list_compositions', {
    search: filters.search.trim(),
    status_filter: filters.status,
    menu_filter: filters.menu || null,
    availability_filter: filters.availability,
    page: filters.page,
  });
  if (error) throw error;
  return listSchema.parse(data);
}
export async function readComposition(client: SupabaseClient, id: string) {
  const { data, error } = await client.rpc('read_composition', { target: id });
  if (error) throw error;
  return data ? compositionSchema.parse(data) : null;
}
export async function saveComposition(
  client: SupabaseClient,
  id: string,
  version: number | null,
  input: CompositionInput,
  requestId: string,
) {
  const { data, error } = await client.rpc('save_composition', {
    target: id,
    expected_version: version,
    details: compositionInputSchema.parse(input),
    request_id: requestId,
  });
  if (error) throw error;
  return compositionSchema.parse(data);
}
export function newVariant() {
  return {
    id: crypto.randomUUID(),
    name_uk: 'Стандартна',
    name_en: 'Standard',
    price: 0,
    recipe: [],
    extras: [],
  };
}
export function newComposition(): CompositionInput {
  return {
    product_type: 'fresh',
    name_uk: '',
    name_en: '',
    slug: '',
    description_uk: '',
    description_en: '',
    care_uk: '',
    care_en: '',
    status: 'draft',
    featured: false,
    sort_order: 0,
    images: [],
    menu_ids: [],
    variants: [newVariant()],
    duplicated_from: null,
  };
}
export function compositionInput(entry: Composition): CompositionInput {
  return compositionInputSchema.parse(entry);
}
export function duplicateComposition(entry: Composition): CompositionInput {
  return {
    ...compositionInput(entry),
    slug: '',
    status: 'draft',
    featured: false,
    duplicated_from: entry.id,
    variants: entry.variants.map((v) => ({ ...v, id: crypto.randomUUID() })),
  };
}
export async function loadRecipeFlowers(client: SupabaseClient) {
  const items = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await client
      .from('flowers')
      .select('*')
      .order('name_uk')
      .order('id')
      .range(from, from + 999);
    if (error) throw error;
    items.push(...z.array(flowerSchema).parse(data));
    if ((data?.length ?? 0) < 1000) return items;
  }
}
export const historySchema = z.object({
  id: z.number().int(),
  kind: z.enum([
    'created',
    'updated',
    'published',
    'unpublished',
    'archived',
    'restored',
    'duplicated',
  ]),
  changed_fields: z.array(z.string()),
  snapshot: z.unknown(),
  created_at: z.string(),
  created_by: z.string().nullable(),
});
export type CompositionHistoryEntry = z.infer<typeof historySchema>;
export async function compositionHistory(client: SupabaseClient, id: string, before?: number) {
  const { data, error } = await client.rpc('read_composition_history', {
    target: id,
    before_id: before ?? null,
  });
  if (error) throw error;
  const entries = z.array(historySchema).parse(data);
  return { items: entries.slice(0, 25), hasMore: entries.length > 25 };
}
export function compositionError(error: unknown) {
  const message =
    error && typeof error === 'object' && 'message' in error ? String(error.message) : '';
  if (message === 'composition_conflict') return 'conflict';
  if (message === 'composition_slug_taken') return 'slugTaken';
  if (message === 'composition_menu_invalid') return 'menuInvalid';
  if (message === 'composition_publish_incomplete') return 'publishIncomplete';
  return 'saveFailed';
}
export const publicCompositionSchema = z.object({
  id: z.uuid(),
  product_type: z.enum(compositionTypes).default('fresh'),
  slug: z.string(),
  aliases: z.array(z.string()),
  name_uk: z.string(),
  name_en: z.string(),
  description_uk: z.string(),
  description_en: z.string(),
  care_uk: z.string(),
  care_en: z.string(),
  images: z.array(imageSchema).min(1),
  variants: z
    .array(
      z.object({
        id: z.uuid(),
        name_uk: z.string(),
        name_en: z.string(),
        price: z.number().int(),
        available: z.number().int(),
        stem_count: z.number().int(),
      }),
    )
    .min(1),
});
export type PublicComposition = z.infer<typeof publicCompositionSchema>;
export const publicCompositionListSchema = z.object({
  total: z.number(),
  items: z.array(publicCompositionSchema),
});
