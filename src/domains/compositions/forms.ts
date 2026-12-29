import { z } from 'zod';
import { moneyInput, toMinorUnits } from '@/domains/stock/forms';
import { compositionInputSchema, type CompositionInput } from './compositions';

const money = z
  .string()
  .trim()
  .regex(/^\d+(?:[.,]\d{1,2})?$/)
  .refine((value) => Number.isSafeInteger(toMinorUnits(value)) && toMinorUnits(value) <= 1000000000)
  .transform(toMinorUnits);
const variant = compositionInputSchema.shape.variants.element;
export const compositionFormSchema = z
  .object({
    ...compositionInputSchema.shape,
    variants: z.array(
      variant.extend({
        price: money,
        extras: z.array(
          variant.shape.extras.element.extend({
            unit_cost: z.union([z.literal('').transform(() => null), money]),
          }),
        ),
      }),
    ),
  })
  .pipe(compositionInputSchema);
export type CompositionFields = z.input<typeof compositionFormSchema>;
export function compositionFields(input: CompositionInput): CompositionFields {
  return {
    ...input,
    variants: input.variants.map((v) => ({
      ...v,
      price: moneyInput(v.price),
      extras: v.extras.map((e) => ({
        ...e,
        unit_cost: e.unit_cost === null ? '' : moneyInput(e.unit_cost),
      })),
    })),
  };
}
export function previewVariant(value: CompositionFields['variants'][number]) {
  return variant.safeParse({
    ...value,
    price: 0,
    extras: value.extras.map((e) => ({
      ...e,
      unit_cost:
        e.unit_cost.trim() === ''
          ? null
          : /^\d+(?:[.,]\d{1,2})?$/.test(e.unit_cost)
            ? toMinorUnits(e.unit_cost)
            : NaN,
    })),
  });
}
