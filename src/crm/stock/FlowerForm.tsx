'use client';

import { useId, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import type { SupabaseClient } from '@supabase/supabase-js';
import {
  flowerFormSchema,
  moneyInput,
  toMinorUnits,
  type FlowerFields,
} from '@/domains/stock/forms';
import { flowerKinds, saveFlower, stockError, type Flower } from '@/domains/stock/stock';
import { Drawer } from '@/shared/ui/Drawer';
import { Input } from '@/shared/ui/Input';
import { Select } from '@/shared/ui/Select';
import { Button } from '@/shared/ui/Button';
import styles from './Stock.module.css';

export function FlowerForm({
  client,
  flower,
  onSaved,
  onClose,
}: {
  client: SupabaseClient;
  flower?: Flower;
  onSaved: (flower: Flower) => void;
  onClose: () => void;
}) {
  const t = useTranslations('crm.stock');
  const common = useTranslations('common');
  const formId = useId();
  const [id] = useState(() => flower?.id ?? crypto.randomUUID());
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FlowerFields>({
    resolver: zodResolver(flowerFormSchema),
    defaultValues: flower
      ? { ...flower, price: moneyInput(flower.sale_price) }
      : {
          name_uk: '',
          name_en: '',
          variety: '',
          color: '',
          kind: 'flower',
          minimum: 0,
          price: '0.00',
        },
  });
  async function submit(values: FlowerFields) {
    setError(null);
    try {
      const { price, ...fields } = values;
      onSaved(
        await saveFlower(client, id, flower?.version ?? null, {
          ...fields,
          sale_price: toMinorUnits(price),
        }),
      );
    } catch (error) {
      setError(t(stockError(error)));
    }
  }
  return (
    <Drawer
      open
      title={flower ? t('editFlower') : t('newFlower')}
      onOpenChange={(open) => {
        if (!open && !isSubmitting) onClose();
      }}
      footer={
        <div className={styles.actions}>
          <Button variant="outline" disabled={isSubmitting} onClick={onClose}>
            {common('cancel')}
          </Button>
          <Button type="submit" form={formId} loading={isSubmitting}>
            {common('save')}
          </Button>
        </div>
      }
    >
      <form id={formId} onSubmit={handleSubmit(submit)} noValidate>
        <fieldset className={styles.form} disabled={isSubmitting}>
          <Input
            label={t('nameUk')}
            lang="uk"
            maxLength={200}
            {...register('name_uk')}
            error={errors.name_uk && t('invalid')}
          />
          <Input
            label={t('nameEn')}
            lang="en"
            maxLength={200}
            {...register('name_en')}
            error={errors.name_en && t('invalid')}
          />
          <Select label={t('type')} {...register('kind')}>
            {flowerKinds.map((kind) => (
              <option key={kind} value={kind}>
                {t(`types.${kind}`)}
              </option>
            ))}
          </Select>
          <Input
            label={t('variety')}
            maxLength={120}
            {...register('variety')}
            error={errors.variety && t('invalid')}
          />
          <Input
            label={t('color')}
            maxLength={120}
            {...register('color')}
            error={errors.color && t('invalid')}
          />
          <Input
            label={t('minimum')}
            type="number"
            min={0}
            step={1}
            {...register('minimum', { valueAsNumber: true })}
            error={errors.minimum && t('invalidQuantity')}
          />
          <Input
            label={t('salePrice')}
            inputMode="decimal"
            {...register('price')}
            error={errors.price && t('invalidMoney')}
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
