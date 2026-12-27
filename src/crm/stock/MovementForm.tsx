'use client';

import { useId, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useLocale, useTranslations } from 'next-intl';
import type { SupabaseClient } from '@supabase/supabase-js';
import {
  movementFormSchema,
  todayInKyiv,
  toMinorUnits,
  type MovementFields,
} from '@/domains/stock/forms';
import { recordMovement, stockError, type Flower, type MovementKind } from '@/domains/stock/stock';
import { formatNumber } from '@/shared/lib/formatters';
import { Drawer } from '@/shared/ui/Drawer';
import { Input } from '@/shared/ui/Input';
import { Select } from '@/shared/ui/Select';
import { Textarea } from '@/shared/ui/Textarea';
import { Button } from '@/shared/ui/Button';
import styles from './Stock.module.css';

export function MovementForm({
  client,
  flower,
  kind,
  onSaved,
  onClose,
}: {
  client: SupabaseClient;
  flower: Flower;
  kind: MovementKind;
  onSaved: (flower: Flower) => void;
  onClose: () => void;
}) {
  const t = useTranslations('crm.stock');
  const common = useTranslations('common');
  const locale = useLocale();
  const formId = useId();
  const [initialVersion] = useState(flower.version);
  const [error, setError] = useState<string | null>(null);
  const request = useRef<{ payload: string; id: string } | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<MovementFields>({
    resolver: zodResolver(movementFormSchema),
    defaultValues: {
      kind,
      amount: kind === 'recount' ? flower.quantity : 1,
      cost: '0.00',
      operation_date: todayInKyiv(),
      reason: kind === 'receipt' ? 'delivery' : kind === 'recount' ? 'count' : 'wilted',
      comment: '',
    },
  });
  async function submit(values: MovementFields) {
    setError(null);
    const movement = {
      kind,
      amount: values.amount,
      unit_cost: kind === 'receipt' ? toMinorUnits(values.cost) : null,
      operation_date: values.operation_date,
      reason: values.reason,
      comment: values.comment,
      expected_version: initialVersion,
    };
    const payload = JSON.stringify(movement);
    if (request.current?.payload !== payload)
      request.current = { payload, id: crypto.randomUUID() };
    try {
      onSaved(await recordMovement(client, request.current.id, flower.id, movement));
    } catch (error) {
      setError(t(stockError(error)));
    }
  }
  return (
    <Drawer
      open
      title={t(`movements.${kind}`)}
      description={locale === 'uk' ? flower.name_uk : flower.name_en}
      onOpenChange={(open) => {
        if (!open && !isSubmitting) onClose();
      }}
      footer={
        <div className={styles.actions}>
          <Button variant="outline" disabled={isSubmitting} onClick={onClose}>
            {common('cancel')}
          </Button>
          <Button type="submit" form={formId} loading={isSubmitting}>
            {t('record')}
          </Button>
        </div>
      }
    >
      <p className={styles.hint}>
        {t('currentStock', {
          quantity: formatNumber(flower.quantity, locale),
          available: formatNumber(flower.available, locale),
        })}
      </p>
      <form
        id={formId}
        onSubmit={(event) => {
          void handleSubmit(submit)(event);
        }}
        noValidate
      >
        <fieldset className={styles.form} disabled={isSubmitting}>
          <Input
            label={kind === 'recount' ? t('actualQuantity') : t('movementQuantity')}
            type="number"
            min={kind === 'recount' ? 0 : 1}
            step={1}
            {...register('amount', { valueAsNumber: true })}
            error={errors.amount && t('invalidQuantity')}
          />
          {kind === 'receipt' && (
            <Input
              label={t('unitCost')}
              inputMode="decimal"
              {...register('cost')}
              error={errors.cost && t('invalidMoney')}
            />
          )}
          <Input
            label={t('operationDate')}
            type="date"
            max={todayInKyiv()}
            {...register('operation_date')}
            error={errors.operation_date && t('invalidDate')}
          />
          {kind === 'write_off' && (
            <Select label={t('reason')} {...register('reason')}>
              {(['wilted', 'damaged', 'other'] as const).map((reason) => (
                <option key={reason} value={reason}>
                  {t(`reasons.${reason}`)}
                </option>
              ))}
            </Select>
          )}
          <Textarea
            label={t('comment')}
            description={kind === 'recount' ? t('recountHint') : t('commentHint')}
            rows={3}
            maxLength={2000}
            {...register('comment')}
            error={errors.comment && t('commentRequired')}
          />
          {kind === 'recount' && <p className={styles.hint}>{t('recountWarning')}</p>}
          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}
        </fieldset>
      </form>
    </Drawer>
  );
}
