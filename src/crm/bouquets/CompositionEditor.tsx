'use client';

import Image from 'next/image';
import { CrmPageActions } from '@/crm/layout/CrmPageActions';
import { Badge } from '@/shared/ui/Badge';
import { toMinorUnits } from '@/domains/stock/forms';
import { formatMoney } from '@/shared/lib/formatters';
import { useEffect, useRef, useState } from 'react';
import { FormProvider, useFieldArray, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useLocale, useTranslations } from 'next-intl';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Flower } from '@/domains/stock/stock';
import type { MenuData } from '@/domains/menu/menu';
import { createMenuSlug } from '@/domains/menu/slug';
import {
  compositionTypes,
  compositionError,
  compositionInput,
  newVariant,
  saveComposition,
  type Composition,
  type CompositionInput,
} from '@/domains/compositions/compositions';
import {
  compositionFields,
  compositionFormSchema,
  type CompositionFields,
} from '@/domains/compositions/forms';
import { useRouter } from '@/shared/i18n/navigation';
import { Button } from '@/shared/ui/Button';
import { ButtonLink } from '@/shared/ui/ButtonLink';
import { Card } from '@/shared/ui/Card';
import { Input } from '@/shared/ui/Input';
import { Textarea } from '@/shared/ui/Textarea';
import { Select } from '@/shared/ui/Select';
import { Checkbox } from '@/shared/ui/Checkbox';
import { Dialog } from '@/shared/ui/Dialog';
import { Upload } from 'lucide-react';
import { FilterGroup } from '@/shared/ui/FilterGroup';
import { useToast } from '@/shared/ui/Toast';
import { CrmWorkspace } from '@/crm/workspace/CrmWorkspace';
import { CompositionPhotos } from './CompositionPhotos';
import { RecipeEditor } from './RecipeEditor';
import { CompositionHistory } from './CompositionHistory';
import styles from './Compositions.module.css';

export function CompositionEditor({
  client,
  initial,
  existing,
  flowers,
  menu,
  mediaEnabled,
}: {
  client: SupabaseClient;
  initial: CompositionInput;
  existing: Composition | null;
  flowers: Flower[];
  menu: MenuData;
  mediaEnabled: boolean;
}) {
  const t = useTranslations('crm.compositions');
  const nav = useTranslations('shop.layout.navigation');
  const locale = useLocale();
  const router = useRouter();
  const toast = useToast();
  const [saved, setSaved] = useState(existing);
  const [id] = useState(() => existing?.id ?? crypto.randomUUID());
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [discard, setDiscard] = useState(false);
  const pending = useRef<{ key: string; id: string } | null>(null);
  const form = useForm<CompositionFields, unknown, CompositionInput>({
    resolver: zodResolver(compositionFormSchema),
    defaultValues: compositionFields(initial),
  });
  const {
    register,
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isDirty },
  } = form;
  const variants = useFieldArray({ control, name: 'variants', keyName: '_key' });
  const nameEn = useWatch({ control, name: 'name_en' });
  const preview = useWatch({ control });
  const previewPrice = preview.variants?.[0]?.price ?? '';
  const previewAmount = /^\d+(?:[.,]\d{1,2})?$/.test(previewPrice) ? toMinorUnits(previewPrice) : 0;
  const selectedMenus = useWatch({ control, name: 'menu_ids' });
  const busy = saving || uploading;
  useEffect(() => {
    if (!isDirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [isDirty]);
  async function save(values: CompositionInput) {
    if (busy) return;
    setSaving(true);
    setError('');
    const key = JSON.stringify([saved?.version, values]);
    if (pending.current?.key !== key) pending.current = { key, id: crypto.randomUUID() };
    try {
      const entry = await saveComposition(
        client,
        id,
        saved?.version ?? null,
        values,
        pending.current.id,
      );
      setSaved(entry);
      reset(compositionFields(compositionInput(entry)));
      pending.current = null;
      toast({ variant: 'success', message: t('saved') });
      if (!saved) router.replace('/crm/bouquets/' + entry.id);
    } catch (err) {
      setError(t(compositionError(err)));
    } finally {
      setSaving(false);
    }
  }
  function leave() {
    if (isDirty) setDiscard(true);
    else router.push('/crm/bouquets');
  }
  function validationFailed() {
    setError('');
  }
  return (
    <CrmWorkspace preview={false} className={styles.compositionWorkspace}>
      <CrmPageActions>
        <div className={styles.actions}>
          <Button
            variant="outline"
            disabled={busy}
            onClick={() => {
              setValue('status', 'draft', { shouldDirty: true });
              void handleSubmit(save, validationFailed)();
            }}
          >
            {t('saveDraft')}
          </Button>
          <Button
            disabled={busy}
            loading={saving}
            onClick={() => {
              setValue('status', 'published', { shouldDirty: true });
              void handleSubmit(save, validationFailed)();
            }}
          >
            <Upload />
            {t('publish')}
          </Button>
          {saved?.status === 'published' && (
            <ButtonLink variant="ghost" size="sm" href={'/bouquets/' + saved.slug} target="_blank">
              {t('viewShop')}
            </ButtonLink>
          )}
        </div>
      </CrmPageActions>
      {saved && (
        <p className={styles.editingName}>{locale === 'uk' ? saved.name_uk : saved.name_en}</p>
      )}
      <FormProvider {...form}>
        <form
          id="composition-editor"
          onSubmit={(event) => void handleSubmit(save, validationFailed)(event)}
          noValidate
          className={styles.editorGrid}
        >
          <fieldset className={styles.formColumn} disabled={busy}>
            <Card>
              <h2 className={styles.title}>{t('detailsSection')}</h2>
              <p className={styles.muted}>{t('typeHint')}</p>
              <FilterGroup
                label={t('productType')}
                size="sm"
                value={preview.product_type ?? 'fresh'}
                onChange={(value) => setValue('product_type', value, { shouldDirty: true })}
                options={compositionTypes.map((value) => ({
                  value,
                  label: t(`productTypes.${value}`),
                }))}
              />
              <Input
                label={t('nameUk')}
                {...register('name_uk')}
                error={errors.name_uk && t('invalid')}
              />
              <Textarea
                label={t('descriptionUk')}
                rows={3}
                {...register('description_uk')}
                error={errors.description_uk && t('invalid')}
              />
              <details
                className={styles.disclosure}
                open={
                  locale === 'en' ||
                  Boolean(errors.name_en || errors.description_en || errors.care_en) ||
                  undefined
                }
              >
                <summary>{t('englishContent')}</summary>
                <div className={styles.stack}>
                  <Input
                    label={t('nameEn')}
                    {...register('name_en')}
                    error={errors.name_en && t('invalid')}
                  />
                  <Textarea
                    label={t('descriptionEn')}
                    rows={3}
                    {...register('description_en')}
                    error={errors.description_en && t('invalid')}
                  />
                  <Textarea
                    label={t('careEn')}
                    rows={2}
                    {...register('care_en')}
                    error={errors.care_en && t('invalid')}
                  />
                </div>
              </details>
              <details
                className={styles.disclosure}
                open={Boolean(errors.slug || errors.care_uk) || undefined}
              >
                <summary>{t('advancedDetails')}</summary>
                <div className={styles.stack}>
                  <Input
                    label={t('slug')}
                    {...register('slug')}
                    placeholder={createMenuSlug(nameEn) || 'composition'}
                    error={errors.slug && t('slugInvalid')}
                    description={t('slugHint')}
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                  />
                  <Textarea
                    label={t('careUk')}
                    rows={2}
                    {...register('care_uk')}
                    error={errors.care_uk && t('invalid')}
                  />
                </div>
              </details>
            </Card>
            {variants.fields.map((field, index) => (
              <section
                key={field._key}
                className={styles.stack}
                aria-label={t('variantNumber', { number: index + 1 })}
              >
                {variants.fields.length > 1 && (
                  <div className={styles.toolbar}>
                    <h2 className={styles.title}>{t('variantNumber', { number: index + 1 })}</h2>
                    <Button size="sm" variant="ghost" onClick={() => variants.remove(index)}>
                      {t('removeVariant')}
                    </Button>
                  </div>
                )}
                <RecipeEditor index={index} client={client} flowers={flowers} disabled={busy} />
              </section>
            ))}
            <Button
              className={styles.addVariant}
              variant="outline"
              size="sm"
              disabled={variants.fields.length >= 10}
              onClick={() => variants.append({ ...newVariant(), price: '' })}
            >
              {t('addVariant')}
            </Button>
            <Card>
              <h2 className={styles.title}>{t('placementSection')}</h2>
              <div className={styles.fields}>
                <Select label={t('status')} {...register('status')}>
                  {(['draft', 'published', 'archived'] as const).map((status) => (
                    <option key={status} value={status}>
                      {t(`statuses.${status}`)}
                    </option>
                  ))}
                </Select>
                <Input
                  label={t('sortOrder')}
                  type="number"
                  min={0}
                  max={1000000}
                  {...register('sort_order', { valueAsNumber: true })}
                  error={errors.sort_order && t('invalid')}
                />
              </div>
              <Checkbox label={t('featured')} {...register('featured')} />
              {(['compositions', 'gifts', 'occasions'] as const)
                .filter((section) => menu[section].some((m) => !m.isDefault))
                .map((section) => (
                  <fieldset className={styles.section} key={section}>
                    <legend>{nav(section)}</legend>
                    {menu[section]
                      .filter((m) => !m.isDefault)
                      .map((m) => (
                        <Checkbox
                          key={m.id}
                          label={
                            (locale === 'uk' ? m.uk : m.en) +
                            (!m.visible ? ' · ' + t('hiddenMenu') : '')
                          }
                          checked={selectedMenus.includes(m.id)}
                          onChange={(e) =>
                            setValue(
                              'menu_ids',
                              e.target.checked
                                ? [...selectedMenus, m.id]
                                : selectedMenus.filter((id) => id !== m.id),
                              { shouldDirty: true },
                            )
                          }
                        />
                      ))}
                  </fieldset>
                ))}
            </Card>
          </fieldset>
          <aside className={styles.previewColumn}>
            <Card>
              <CompositionPhotos
                compositionId={id}
                enabled={mediaEnabled}
                disabled={saving}
                onBusy={setUploading}
              />
              {errors.images && <p className={styles.error}>{t('photosRequired')}</p>}
            </Card>
            <Card>
              <h2 className={styles.previewLabel}>{t('shopPreview')}</h2>
              {preview.images?.[0] ? (
                <Image
                  src={preview.images[0].url!}
                  alt=""
                  width={480}
                  height={480}
                  className={styles.previewImage}
                  unoptimized
                />
              ) : (
                <div className={styles.previewPlaceholder} aria-hidden="true" />
              )}
              <div className={styles.previewContent}>
                <Badge>{t(`productTypes.${preview.product_type ?? 'fresh'}`)}</Badge>
                <div className={styles.previewTitleRow}>
                  <h3>
                    {(locale === 'uk' ? preview.name_uk : preview.name_en) || t('previewName')}
                  </h3>
                  <strong>{formatMoney(previewAmount, locale)}</strong>
                </div>
                <p className={styles.copy}>
                  {locale === 'uk' ? preview.description_uk : preview.description_en}
                </p>
              </div>
            </Card>
          </aside>
          {saved && (
            <details className={[styles.disclosure, styles.fullWidth].join(' ')}>
              <summary>{t('history')}</summary>
              <Card>
                <CompositionHistory client={client} id={saved.id} revision={saved.version} />
              </Card>
            </details>
          )}
          {error && (
            <p role="alert" className={[styles.error, styles.fullWidth].join(' ')}>
              {error}
            </p>
          )}
          {Object.keys(errors).length > 0 && (
            <p className={[styles.error, styles.fullWidth].join(' ')} role="alert">
              {t('invalidSections', {
                sections: [
                  ...new Set(
                    Object.keys(errors).map((key) =>
                      key === 'variants'
                        ? t('tabs.variants')
                        : ['menu_ids', 'status', 'sort_order', 'featured'].includes(key)
                          ? t('tabs.placement')
                          : t('tabs.basic'),
                    ),
                  ),
                ].join(', '),
              })}
            </p>
          )}
          <p className={[styles.muted, styles.fullWidth].join(' ')}>
            {isDirty ? t('unsaved') : saved ? t('savedState') : t('draftHint')}
          </p>
          <Button
            className={styles.backAction}
            variant="ghost"
            size="sm"
            onClick={leave}
            disabled={busy}
          >
            {t('back')}
          </Button>
        </form>
      </FormProvider>
      <Dialog
        open={discard}
        title={t('discardTitle')}
        onOpenChange={setDiscard}
        footer={
          <div className={styles.actions}>
            <Button variant="outline" onClick={() => setDiscard(false)}>
              {t('stay')}
            </Button>
            <Button variant="danger" onClick={() => router.push('/crm/bouquets')}>
              {t('discard')}
            </Button>
          </div>
        }
      >
        <p>{t('discardDescription')}</p>
      </Dialog>
    </CrmWorkspace>
  );
}
