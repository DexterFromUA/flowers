import { describe, expect, it } from 'vitest';
import { flowerFormSchema, movementFormSchema, moneyInput, toMinorUnits } from './forms';

describe('stock input rules', () => {
  const flower = {
    name_uk: 'Троянда',
    name_en: 'Rose',
    variety: '',
    color: '',
    kind: 'flower',
    minimum: 0,
    price: '129,95',
  };
  const movement = {
    batch_id: '10000000-0000-4000-8000-000000000001',
    kind: 'receipt',
    amount: 10,
    cost: '80.05',
    operation_date: '2020-01-01',
    reason: 'delivery',
    comment: '',
  };
  it('converts prices to integer kopecks without rounding loss', () => {
    expect(toMinorUnits('129,95')).toBe(12995);
    expect(toMinorUnits('0.01')).toBe(1);
    expect(toMinorUnits('0,1')).toBe(10);
    expect(moneyInput(12995)).toBe('129.95');
    expect(flowerFormSchema.safeParse(flower).success).toBe(true);
    expect(flowerFormSchema.safeParse({ ...flower, price: '1.999' }).success).toBe(false);
    expect(flowerFormSchema.safeParse({ ...flower, price: '21474836.48' }).success).toBe(false);
  });
  it('rejects fractional and negative stem counts', () => {
    expect(movementFormSchema.safeParse({ ...movement, amount: 1.5 }).success).toBe(false);
    expect(movementFormSchema.safeParse({ ...movement, amount: -1 }).success).toBe(false);
    expect(movementFormSchema.safeParse({ ...movement, amount: 0 }).success).toBe(false);
  });
  it('allows a zero stocktake with an explanation', () => {
    expect(
      movementFormSchema.safeParse({
        ...movement,
        kind: 'recount',
        reason: 'count',
        amount: 0,
        comment: 'Empty cooler',
      }).success,
    ).toBe(true);
    expect(
      movementFormSchema.safeParse({ ...movement, kind: 'recount', reason: 'count', amount: 0 })
        .success,
    ).toBe(false);
  });
  it('requires a batch for stocktakes', () => {
    expect(
      movementFormSchema.safeParse({
        ...movement,
        kind: 'recount',
        reason: 'count',
        batch_id: '',
        comment: 'Counted',
      }).success,
    ).toBe(false);
  });
  it('requires an explanation for other write-off reasons', () => {
    expect(
      movementFormSchema.safeParse({ ...movement, kind: 'write_off', reason: 'other' }).success,
    ).toBe(false);
  });
  it('rejects invalid calendar dates and future dates', () => {
    expect(
      movementFormSchema.safeParse({ ...movement, operation_date: '2025-02-30' }).success,
    ).toBe(false);
    expect(
      movementFormSchema.safeParse({ ...movement, operation_date: '2999-01-01' }).success,
    ).toBe(false);
  });
});
