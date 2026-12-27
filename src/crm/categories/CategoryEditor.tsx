import type { MenuEntry } from '@/domains/menu/menu';
import { useId } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslations } from 'next-intl';
import { requiredTextSchema } from '@/shared/validation/common';
import { Button } from '@/shared/ui/Button';
import { Checkbox } from '@/shared/ui/Checkbox';
import { Drawer } from '@/shared/ui/Drawer';
import { Input } from '@/shared/ui/Input';
import { Select } from '@/shared/ui/Select';
import styles from './CategoriesPage.module.css';

const entrySchema = z.object({
  uk: requiredTextSchema,
  en: requiredTextSchema,
  visible: z.boolean(),
  href: z.string(),
});
type EntryFields = z.infer<typeof entrySchema>;

const destinations = [
  { path: '/', label: 'home' },
  { path: '/bouquets', label: 'compositions' },
  { path: '/bouquet-builder', label: 'generator' },
  { path: '/#occasions', label: 'occasions' },
] as const;

export function CategoryEditor({
  entry,
  saving,
  group,
  link,
  onApply,
  onClose,
}: {
  entry?: MenuEntry;
  saving: boolean;
  group: string;
  link: boolean;
  onApply: (entry: MenuEntry) => void;
  onClose: () => void;
}) {
  const t = useTranslations('crm.categories');
  const common = useTranslations('common');
  const validation = useTranslations('validation');
  const formId = useId();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<EntryFields>({
    resolver: zodResolver(entrySchema),
    defaultValues: entry ?? { uk: '', en: '', visible: true, href: link ? '/bouquets' : '' },
  });
  const title = link
    ? entry
      ? t('editLink')
      : t('newLink')
    : entry
      ? t('editCategory')
      : t('newCategory');

  return (
    <Drawer
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={title}
      description={group}
      footer={
        <div className={styles.editorActions}>
          <Button variant="outline" onClick={onClose}>
            {common('cancel')}
          </Button>
          <Button form={formId} type="submit" loading={saving}>
            {t('apply')}
          </Button>
        </div>
      }
    >
      <form
        id={formId}
        className={styles.form}
        onSubmit={handleSubmit((values) =>
          onApply({ ...values, slug: entry?.slug ?? null, id: entry?.id ?? crypto.randomUUID() }),
        )}
        noValidate
      >
        <Input
          {...register('uk')}
          label={t('ukLabel')}
          lang="uk"
          error={errors.uk && validation('required')}
        />
        <Input
          {...register('en')}
          label={t('enLabel')}
          lang="en"
          error={errors.en && validation('required')}
        />
        {link ? (
          <Select {...register('href')} label={t('destination')}>
            {destinations.map(({ path, label }) => (
              <option key={path} value={path}>
                {t(`destinations.${label}`)}
              </option>
            ))}
          </Select>
        ) : (
          <Checkbox {...register('visible')} label={t('inMenu')} />
        )}
      </form>
    </Drawer>
  );
}
