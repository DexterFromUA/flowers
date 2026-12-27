import { useId } from 'react';
import { createMenuSlug } from '@/domains/menu/slug';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslations } from 'next-intl';
import type { MenuEntry } from '@/domains/menu/menu';
import { requiredTextSchema } from '@/shared/validation/common';
import { Button } from '@/shared/ui/Button';
import { Checkbox } from '@/shared/ui/Checkbox';
import { Drawer } from '@/shared/ui/Drawer';
import { Input } from '@/shared/ui/Input';
import styles from './CategoriesPage.module.css';

const schema = z.object({
  uk: requiredTextSchema,
  en: requiredTextSchema,
  visible: z.boolean(),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .max(80)
    .regex(/^(?:[a-z0-9]+(?:-[a-z0-9]+)*)?$/),
});
type Fields = z.infer<typeof schema>;
export function MenuItemEditor({
  entry,
  saving,
  group,
  onApply,
  onClose,
}: {
  entry?: MenuEntry;
  saving: boolean;
  group: string;
  onApply: (entry: MenuEntry) => void;
  onClose: () => void;
}) {
  const t = useTranslations('crm.categories'),
    common = useTranslations('common'),
    validation = useTranslations('validation');
  const formId = useId();
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<Fields>({
    resolver: zodResolver(schema),
    defaultValues: entry
      ? { ...entry, slug: entry.slug ?? '' }
      : { uk: '', en: '', visible: true, slug: '' },
  });
  const enName = useWatch({ control, name: 'en' });
  return (
    <Drawer
      open
      onOpenChange={(open) => {
        if (!open && !saving) onClose();
      }}
      title={entry ? t('editItem') : t('newItem')}
      description={group}
      footer={
        <div className={styles.editorActions}>
          <Button variant="outline" disabled={saving} onClick={onClose}>
            {common('cancel')}
          </Button>
          <Button type="submit" form={formId} loading={saving}>
            {t('apply')}
          </Button>
        </div>
      }
    >
      <form
        id={formId}
        className={styles.form}
        onSubmit={handleSubmit((values) =>
          onApply({
            ...values,
            id: entry?.id ?? crypto.randomUUID(),
            slug: values.slug || null,
            aliases: entry?.aliases ?? [],
            href: entry?.href ?? '',
            isDefault: false,
          }),
        )}
        noValidate
      >
        <Input
          {...register('uk')}
          label={t('ukLabel')}
          lang="uk"
          disabled={saving}
          error={errors.uk && validation('required')}
        />
        <Input
          {...register('en')}
          label={t('enLabel')}
          lang="en"
          disabled={saving}
          error={errors.en && validation('required')}
        />
        <Input
          {...register('slug')}
          label={t('slugLabel')}
          description={t('slugHint')}
          placeholder={createMenuSlug(enName) || 'menu-item'}
          disabled={saving}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          error={errors.slug && t('slugInvalid')}
        />
        <Checkbox {...register('visible')} label={t('inMenu')} disabled={saving} />
      </form>
    </Drawer>
  );
}
