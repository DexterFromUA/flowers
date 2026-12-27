'use client';

import { useId, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import type { SupabaseClient } from '@supabase/supabase-js';
import { batchCostFormSchema, toMinorUnits, type BatchCostFields } from '@/domains/stock/forms';
import { confirmBatchCost, stockError, type Flower, type StockBatch } from '@/domains/stock/stock';
import { Drawer } from '@/shared/ui/Drawer';
import { Button } from '@/shared/ui/Button';
import { Input } from '@/shared/ui/Input';
import { Textarea } from '@/shared/ui/Textarea';
import styles from './Stock.module.css';

export function BatchCostForm({
  client,
  flower,
  batch,
  onClose,
  onSaved,
}: {
  client: SupabaseClient;
  flower: Flower;
  batch: StockBatch;
  onClose: () => void;
  onSaved: (flower: Flower) => void;
}) {
  const t = useTranslations('crm.stock'),
    common = useTranslations('common');
  const id = useId();
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<BatchCostFields>({
    resolver: zodResolver(batchCostFormSchema),
    defaultValues: { cost: '', comment: '' },
  });
  async function submit(values: BatchCostFields) {
    setError(null);
    try {
      onSaved(
        await confirmBatchCost(client, flower, batch, toMinorUnits(values.cost), values.comment),
      );
    } catch (error) {
      setError(t(stockError(error)));
    }
  }
  return (
    <Drawer
      open
      title={t('confirmCost')}
      description={t('batchNumber', { number: batch.sequence })}
      onOpenChange={(open) => {
        if (!open && !isSubmitting) onClose();
      }}
      footer={
        <div className={styles.actions}>
          <Button variant="outline" disabled={isSubmitting} onClick={onClose}>
            {common('cancel')}
          </Button>
          <Button form={id} type="submit" loading={isSubmitting}>
            {common('save')}
          </Button>
        </div>
      }
    >
      <p className={styles.hint}>{t('confirmCostHint')}</p>
      <form id={id} onSubmit={handleSubmit(submit)} noValidate>
        <fieldset className={styles.form} disabled={isSubmitting}>
          <Input
            label={t('unitCost')}
            inputMode="decimal"
            {...register('cost')}
            error={errors.cost && t('invalidMoney')}
          />
          <Textarea
            label={t('comment')}
            {...register('comment')}
            error={errors.comment && t('commentRequired')}
          />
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
