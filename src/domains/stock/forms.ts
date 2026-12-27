import { z } from 'zod';
import { requiredTextSchema } from '@/shared/validation/common';
import { region } from '@/shared/config/region';
import { flowerKinds } from './stock';

export function toMinorUnits(input: string) {
  const [whole, decimal = ''] = input.replace(',', '.').split('.');
  return Number(whole) * 100 + Number(decimal.padEnd(2, '0'));
}
export function moneyInput(minorUnits: number) {
  return String(Math.floor(minorUnits / 100)) + '.' + String(minorUnits % 100).padStart(2, '0');
}
const moneySchema = z
  .string()
  .trim()
  .regex(/^\d+(?:[.,]\d{1,2})?$/)
  .refine(
    (value) => Number.isSafeInteger(toMinorUnits(value)) && toMinorUnits(value) <= 2147483647,
  );
const count = z.number().int().min(0).max(2147483647);
export const flowerFormSchema = z.object({
  name_uk: requiredTextSchema.max(200),
  name_en: requiredTextSchema.max(200),
  variety: z.string().trim().max(120),
  color: z.string().trim().max(120),
  kind: z.enum(flowerKinds),
  minimum: count,
  price: moneySchema,
});
export type FlowerFields = z.infer<typeof flowerFormSchema>;

export function todayInKyiv() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: region.timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());
  return ['year', 'month', 'day']
    .map((type) => parts.find((part) => part.type === type)!.value)
    .join('-');
}
const calendarDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((value) => {
    const date = new Date(value + 'T00:00:00Z');
    return (
      !Number.isNaN(date.getTime()) &&
      date.toISOString().slice(0, 10) === value &&
      value <= todayInKyiv()
    );
  });
export const movementFormSchema = z
  .object({
    kind: z.enum(['receipt', 'write_off', 'recount']),
    batch_id: z.union([z.uuid(), z.literal('')]).optional(),
    amount: count,
    cost: z.string(),
    operation_date: calendarDate,
    reason: z.enum(['delivery', 'wilted', 'damaged', 'other', 'count']),
    comment: z.string().trim().max(2000),
  })
  .superRefine((value, context) => {
    if (value.kind === 'recount' && !value.batch_id)
      context.addIssue({ code: 'custom', path: ['batch_id'], message: 'required' });
    if (value.kind !== 'recount' && value.amount === 0)
      context.addIssue({ code: 'custom', path: ['amount'], message: 'invalid' });
    if (value.kind === 'receipt' && !moneySchema.safeParse(value.cost).success)
      context.addIssue({ code: 'custom', path: ['cost'], message: 'invalid' });
    if ((value.kind === 'recount' || value.reason === 'other') && !value.comment)
      context.addIssue({ code: 'custom', path: ['comment'], message: 'invalid' });
  });
export type MovementFields = z.infer<typeof movementFormSchema>;

export const batchCostFormSchema = z.object({
  cost: moneySchema,
  comment: requiredTextSchema.max(2000),
});
export type BatchCostFields = z.infer<typeof batchCostFormSchema>;
