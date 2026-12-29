import { describe, expect, it } from 'vitest';
import {
  compositionInputSchema,
  duplicateComposition,
  newComposition,
  type Composition,
} from './compositions';
import { compositionFields, compositionFormSchema, previewVariant } from './forms';

function draft() {
  return {
    ...newComposition(),
    name_uk: 'Троянди',
    name_en: 'Roses',
    variants: [
      {
        id: crypto.randomUUID(),
        name_uk: 'Стандартна',
        name_en: 'Standard',
        price: 129950,
        recipe: [{ flower_id: crypto.randomUUID(), quantity: 7 }],
        extras: [{ name_uk: 'Пакування', name_en: 'Wrapping', quantity: 1, unit_cost: null }],
      },
    ],
  };
}
describe('composition validation', () => {
  it('round trips integer money and preserves unknown purchase costs', () => {
    const input = draft();
    const fields = compositionFields(input);
    expect(fields.variants[0]!.price).toBe('1299.50');
    expect(fields.variants[0]!.extras[0]!.unit_cost).toBe('');
    expect(compositionFormSchema.parse(fields)).toEqual(input);
    fields.variants[0]!.price = '1099,99';
    fields.variants[0]!.extras[0]!.unit_cost = '35,05';
    const parsed = compositionFormSchema.parse(fields);
    expect(parsed.variants[0]!.price).toBe(109999);
    expect(parsed.variants[0]!.extras[0]!.unit_cost).toBe(3505);
  });
  it('keeps drafts editable but requires complete publishing data', () => {
    const input = draft();
    expect(compositionInputSchema.safeParse(input).success).toBe(true);
    expect(compositionInputSchema.safeParse({ ...input, status: 'published' }).success).toBe(false);
    const ready = {
      ...input,
      status: 'published',
      description_uk: 'Опис',
      description_en: 'Description',
      images: [{ url: 'https://media.example.r2.dev/roses.jpg', alt_uk: '', alt_en: '' }],
    };
    expect(compositionInputSchema.safeParse(ready).success).toBe(true);
    expect(
      compositionInputSchema.safeParse({ ...ready, variants: [{ ...input.variants[0], price: 0 }] })
        .success,
    ).toBe(false);
    expect(
      compositionInputSchema.safeParse({
        ...ready,
        variants: [{ ...input.variants[0], recipe: [] }],
      }).success,
    ).toBe(false);
  });
  it('rejects duplicate recipe stems, unsafe slugs and invalid currency', () => {
    const input = draft();
    expect(compositionInputSchema.safeParse({ ...input, slug: 'bad/path' }).success).toBe(false);
    const fields = compositionFields(input);
    fields.variants[0]!.recipe.push(fields.variants[0]!.recipe[0]!);
    expect(compositionFormSchema.safeParse(fields).success).toBe(false);
    for (const amount of ['-1', 'Infinity', '1.001', '10000000.01']) {
      const fields = compositionFields(input);
      fields.variants[0]!.price = amount;
      expect(compositionFormSchema.safeParse(fields).success).toBe(false);
    }
  });
  it('duplicates with new variant IDs, draft status and an automatically generated URL', () => {
    const input = draft();
    const original = {
      ...input,
      id: crypto.randomUUID(),
      aliases: [],
      slug: 'roses',
      status: 'published',
      version: 4,
      created_at: '',
      updated_at: '',
      variants: input.variants.map((v) => ({
        ...v,
        estimate: { available: 2, estimated_cost: null, components: [], stem_count: 7 },
      })),
      images: [{ url: 'https://media.example.r2.dev/roses.jpg', alt_uk: '', alt_en: '' }],
      description_uk: 'Опис',
      description_en: 'Description',
    } satisfies Composition;
    const copied = duplicateComposition(original);
    expect(copied.status).toBe('draft');
    expect(copied.slug).toBe('');
    expect(copied.featured).toBe(false);
    expect(copied.duplicated_from).toBe(original.id);
    expect(copied.variants[0]!.id).not.toBe(original.variants[0]!.id);
    expect(copied.variants[0]!.recipe).toEqual(original.variants[0]!.recipe);
    expect(copied.images).toEqual(original.images);
  });
  it('previews recipes independently of an unfinished sale price', () => {
    const fields = compositionFields(draft()).variants[0]!;
    expect(previewVariant({ ...fields, price: '' }).success).toBe(true);
    expect(previewVariant({ ...fields, recipe: [{ flower_id: '', quantity: 0 }] }).success).toBe(
      false,
    );
  });
});
