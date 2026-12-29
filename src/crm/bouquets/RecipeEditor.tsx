'use client';

import { useEffect, useState } from 'react';
import { useFieldArray, useFormContext, useWatch } from 'react-hook-form';
import type { SupabaseClient } from '@supabase/supabase-js';
import { useLocale, useTranslations } from 'next-intl';
import { Plus, Trash2 } from 'lucide-react';
import type { Flower } from '@/domains/stock/stock';
import { estimateSchema, type CompositionEstimate } from '@/domains/compositions/compositions';
import { previewVariant, type CompositionFields } from '@/domains/compositions/forms';
import { Card } from '@/shared/ui/Card';
import { Input } from '@/shared/ui/Input';
import { Select } from '@/shared/ui/Select';
import { Button } from '@/shared/ui/Button';
import { IconButton } from '@/shared/ui/IconButton';
import { Badge } from '@/shared/ui/Badge';
import { formatMoney, formatNumber } from '@/shared/lib/formatters';
import { toMinorUnits } from '@/domains/stock/forms';
import styles from './Compositions.module.css';

export function EstimatePanel({
  estimate,
  price,
}: {
  estimate: CompositionEstimate;
  price: number;
}) {
  const t = useTranslations('crm.compositions');
  const locale = useLocale();
  return (
    <div className={styles.stack}>
      <dl className={styles.details}>
        <div>
          <dt>{t('canMake')}</dt>
          <dd>{formatNumber(estimate.available, locale)}</dd>
        </div>
        <div>
          <dt>{t('estimatedCost')}</dt>
          <dd>
            {estimate.estimated_cost === null
              ? t('costUnknown')
              : formatMoney(estimate.estimated_cost, locale)}
          </dd>
        </div>
        <div>
          <dt>{t('estimatedMargin')}</dt>
          <dd>
            {estimate.estimated_cost === null
              ? '—'
              : formatMoney(price - estimate.estimated_cost, locale)}
          </dd>
        </div>
      </dl>
      <p className={styles.muted}>{t('costHint')}</p>
      {estimate.components.map((c) => (
        <div key={c.flower_id} className={styles.actions}>
          <span>{locale === 'uk' ? c.name_uk : c.name_en}</span>
          <Badge variant={c.archived || c.available < c.required ? 'brand' : 'botanical'}>
            {t('componentStock', { available: c.available, required: c.required })}
          </Badge>
          {c.archived ? (
            <Badge>{t('archivedFlower')}</Badge>
          ) : c.limiting ? (
            <span className={styles.muted}>{t('limiting')}</span>
          ) : null}
        </div>
      ))}
    </div>
  );
}

export function RecipeEditor({
  index,
  client,
  flowers,
  disabled,
}: {
  index: number;
  client: SupabaseClient;
  flowers: Flower[];
  disabled: boolean;
}) {
  const t = useTranslations('crm.compositions');
  const locale = useLocale();
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<CompositionFields>();
  const recipe = useFieldArray({ control, name: `variants.${index}.recipe`, keyName: '_key' });
  const extras = useFieldArray({ control, name: `variants.${index}.extras`, keyName: '_key' });
  const value = useWatch({ control, name: `variants.${index}` });
  const serialized = JSON.stringify(value);
  const [result, setResult] = useState<{ key: string; estimate: CompositionEstimate } | null>(null);
  const [failed, setFailed] = useState(false);
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    const parsed = previewVariant(JSON.parse(serialized));
    if (!parsed.success) return;
    let active = true;
    const timer = setTimeout(() => {
      setFailed(false);
      client
        .rpc('preview_composition_recipe', {
          recipe: parsed.data.recipe,
          extras: parsed.data.extras,
        })
        .then(({ data, error }) => {
          if (!active) return;
          const checked = estimateSchema.safeParse(data);
          if (error || !checked.success) setFailed(true);
          else setResult({ key: serialized, estimate: checked.data });
        });
    }, 350);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [client, serialized, revision]);
  const err = errors.variants?.[index];
  const valid = previewVariant(value).success;
  return (
    <>
      <Card>
        <h2 className={styles.title}>{t('compositionSection')}</h2>
        <details className={styles.disclosure}>
          <summary>{t('variantNames')}</summary>
          <div className={styles.fields}>
            <Input
              label={t('variantUk')}
              {...register(`variants.${index}.name_uk`)}
              error={err?.name_uk && t('invalid')}
              disabled={disabled}
            />
            <Input
              label={t('variantEn')}
              {...register(`variants.${index}.name_en`)}
              error={err?.name_en && t('invalid')}
              disabled={disabled}
            />
          </div>
        </details>
        <fieldset className={styles.section} disabled={disabled}>
          <legend className={styles.srOnly}>{t('recipe')}</legend>
          <div className={styles.recipeHead} aria-hidden="true">
            <span>{t('flower')}</span>
            <span>{t('quantity')}</span>
            <span>{t('unitLabel')}</span>
            <span />
          </div>
          {recipe.fields.map((field, i) => (
            <div key={field._key} className={styles.recipeRow}>
              <Select
                aria-label={t('flower')}
                {...register(`variants.${index}.recipe.${i}.flower_id`)}
                error={err?.recipe?.[i]?.flower_id && t('invalid')}
              >
                <option value="">{t('selectFlower')}</option>
                {flowers
                  .filter((f) => !f.archived || f.id === value.recipe[i]?.flower_id)
                  .map((f) => (
                    <option
                      key={f.id}
                      value={f.id}
                      disabled={value.recipe.some((r, n) => n !== i && r.flower_id === f.id)}
                    >
                      {locale === 'uk' ? f.name_uk : f.name_en}
                      {f.variety ? ' · ' + f.variety : ''}
                      {f.color ? ' · ' + f.color : ''}
                    </option>
                  ))}
              </Select>
              <Input
                aria-label={t('quantity')}
                type="number"
                min={1}
                max={10000}
                {...register(`variants.${index}.recipe.${i}.quantity`, { valueAsNumber: true })}
                error={err?.recipe?.[i]?.quantity && t('invalid')}
              />
              <span className={styles.muted}>
                {t(
                  ['flower', 'foliage', 'dried'].includes(
                    flowers.find((f) => f.id === value.recipe[i]?.flower_id)?.kind ?? '',
                  )
                    ? 'flowerUnits'
                    : 'units',
                )}
              </span>
              <IconButton aria-label={t('removeFlower')} onClick={() => recipe.remove(i)}>
                <Trash2 />
              </IconButton>
            </div>
          ))}
          {err?.recipe && (
            <p className={styles.error} role="alert">
              {t('recipeInvalid')}
            </p>
          )}
          <Button
            className={styles.addComponent}
            variant="outline"
            disabled={recipe.fields.length >= 100}
            onClick={() => recipe.append({ flower_id: '', quantity: 1 })}
          >
            <Plus />
            {t('addFlower')}
          </Button>
        </fieldset>
        <details className={styles.disclosure}>
          <summary>{t('extras')}</summary>{' '}
          <fieldset className={styles.section} disabled={disabled}>
            <legend className={styles.srOnly}>{t('extras')}</legend>
            <p className={styles.muted}>{t('extrasHint')}</p>
            {extras.fields.map((field, i) => (
              <div className={styles.extraRow} key={field._key}>
                <Input
                  label={t('nameUk')}
                  {...register(`variants.${index}.extras.${i}.name_uk`)}
                  error={err?.extras?.[i]?.name_uk && t('invalid')}
                />
                <Input
                  label={t('nameEn')}
                  {...register(`variants.${index}.extras.${i}.name_en`)}
                  error={err?.extras?.[i]?.name_en && t('invalid')}
                />
                <Input
                  label={t('quantity')}
                  type="number"
                  min={1}
                  max={10000}
                  {...register(`variants.${index}.extras.${i}.quantity`, { valueAsNumber: true })}
                  error={err?.extras?.[i]?.quantity && t('invalid')}
                />
                <Input
                  label={t('unitCost')}
                  inputMode="decimal"
                  {...register(`variants.${index}.extras.${i}.unit_cost`)}
                  error={err?.extras?.[i]?.unit_cost && t('invalid')}
                />
                <IconButton aria-label={t('removeExtra')} onClick={() => extras.remove(i)}>
                  <Trash2 />
                </IconButton>
              </div>
            ))}
            <Button
              variant="outline"
              disabled={extras.fields.length >= 30}
              onClick={() =>
                extras.append({ name_uk: '', name_en: '', quantity: 1, unit_cost: '' })
              }
            >
              {t('addExtra')}
            </Button>
          </fieldset>
        </details>
      </Card>
      <Card>
        <h2 className={styles.title}>{t('pricingSection')}</h2>
        <div className={styles.fields}>
          {' '}
          <Input
            label={t('price')}
            inputMode="decimal"
            {...register(`variants.${index}.price`)}
            error={err?.price && t('invalid')}
            disabled={disabled}
          />
          <Input
            label={t('canMake')}
            readOnly
            value={result?.key === serialized ? String(result.estimate.available) : '—'}
          />
        </div>
        {failed && valid ? (
          <div role="alert">
            <p className={styles.error}>{t('estimateFailed')}</p>
            <Button variant="outline" onClick={() => setRevision((v) => v + 1)}>
              {t('refresh')}
            </Button>
          </div>
        ) : result?.key === serialized ? (
          <details className={styles.disclosure}>
            <summary>{t('costDetails')}</summary>
            <EstimatePanel
              estimate={result.estimate}
              price={/^\d+(?:[.,]\d{1,2})?$/.test(value.price) ? toMinorUnits(value.price) : 0}
            />
          </details>
        ) : (
          <p className={styles.muted} role="status">
            {t(valid ? 'calculating' : 'estimatePending')}
          </p>
        )}
      </Card>
    </>
  );
}
