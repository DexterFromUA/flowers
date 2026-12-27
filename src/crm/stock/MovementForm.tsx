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
import { useFlowerBatches } from './useFlowerBatches';
import { formatCalendarDate, formatMoney, formatNumber } from '@/shared/lib/formatters';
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
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<MovementFields>({
    resolver: zodResolver(movementFormSchema),
    defaultValues: {
      kind,
      batch_id: '',
      amount: kind === 'recount' ? flower.quantity : 1,
      cost: '0.00',
      operation_date: todayInKyiv(),
      reason: kind === 'receipt' ? 'delivery' : kind === 'recount' ? 'count' : 'wilted',
      comment: '',
    },
  });
  const { batches, loading, failed, hasMore, loadMore, retry } = useFlowerBatches(
    client,
    flower.id,
    {
      includeEmpty: kind === 'recount',
      enabled: kind !== 'receipt',
    },
  );
  const batchField = register('batch_id');
  async function submit(values: MovementFields) {
    setError(null);
    const movement = {
      kind,
      batch_id: kind === 'receipt' ? null : values.batch_id || null,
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
          <Button
            type="submit"
            form={formId}
            loading={isSubmitting}
            disabled={kind !== 'receipt' && (loading || failed || !batches.length)}
          >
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
          {kind !== 'receipt' && (
            <>
              <Select
                label={t('batchSelection')}
                {...batchField}
                onChange={(event) => {
                  void batchField.onChange(event);
                  const batch = batches.find((batch) => batch.id === event.target.value);
                  if (kind === 'recount' && batch)
                    setValue('amount', batch.quantity, { shouldValidate: true });
                }}
                error={errors.batch_id && t('batchRequired')}
              >
                <option value="" disabled={kind === 'recount'}>
                  {kind === 'write_off' ? t('automaticFifo') : t('chooseBatch')}
                </option>
                {batches.map((batch) => (
                  <option
                    key={batch.id}
                    value={batch.id}
                    disabled={kind === 'write_off' && batch.quantity === batch.reserved}
                  >
                    {t('batchOption', {
                      number: batch.sequence,
                      date: formatCalendarDate(batch.received_date, locale),
                      quantity: formatNumber(batch.quantity - batch.reserved, locale),
                      cost:
                        batch.unit_cost === null
                          ? t('unknownCost')
                          : formatMoney(batch.unit_cost, locale),
                    })}
                  </option>
                ))}
              </Select>
              {loading && <p role="status">{common('loading')}</p>}
              {failed && (
                <div role="alert">
                  <p className={styles.error}>{t('batchesFailed')}</p>
                  <Button variant="outline" onClick={retry}>
                    {common('retry')}
                  </Button>
                </div>
              )}
              {!loading && !failed && !batches.length && (
                <p className={styles.hint}>{t('emptyBatches')}</p>
              )}
              {hasMore && !failed && (
                <Button variant="outline" loading={loading} onClick={loadMore}>
                  {t('moreBatches')}
                </Button>
              )}
              {kind === 'write_off' && <p className={styles.hint}>{t('fifoDescription')}</p>}
            </>
          )}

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
