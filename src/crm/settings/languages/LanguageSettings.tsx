'use client';

import { useId, type ChangeEvent } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { localeNames, locales, type Locale } from '@/shared/config/region';
import { MAX_LANGUAGE_PACK_SIZE, type Messages } from '@/shared/i18n/dictionaries';
import { Link, useRouter } from '@/shared/i18n/navigation';
import { languagePackSchema, type LanguagePackInput } from '@/shared/validation/languagePack';
import { Button } from '@/shared/ui/Button';
import { Field, fieldDescriptionIds } from '@/shared/ui/Field/Field';
import controlStyles from '@/shared/ui/Field/Control.module.css';
import { Input } from '@/shared/ui/Input';
import { Select } from '@/shared/ui/Select';
import { useToast } from '@/shared/ui/Toast';
import { saveLanguagePack } from './actions';
import styles from './LanguageSettings.module.css';

type Props = {
  status: 'local' | 'unauthorized' | 'authorized';
  dictionaries: Record<Locale, Messages>;
};

export function LanguageSettings({ status, dictionaries }: Props) {
  const locale = useLocale();
  const t = useTranslations('crm.languageSettings');
  const errorsT = useTranslations('errors');
  const validationT = useTranslations('validation');
  const toast = useToast();
  const router = useRouter();
  const textareaId = useId();
  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LanguagePackInput>({
    resolver: zodResolver(languagePackSchema),
    defaultValues: { locale, messages: '' },
  });
  const selectedLocale = useWatch({ control, name: 'locale' });
  const messageError = errors.messages?.message;
  const messageErrorText =
    messageError === 'languagePackTooLarge'
      ? validationT('languagePackTooLarge')
      : messageError
        ? validationT('invalidLanguagePack')
        : undefined;

  async function importFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.json') || file.size > MAX_LANGUAGE_PACK_SIZE) {
      toast({ message: t('invalidFile'), variant: 'error' });
      return;
    }
    try {
      setValue('messages', await file.text(), { shouldDirty: true, shouldValidate: true });
    } catch {
      toast({ message: t('fileReadFailed'), variant: 'error' });
    }
  }

  function exportDictionary() {
    const blob = new Blob([JSON.stringify(dictionaries[selectedLocale], null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${selectedLocale}.json`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function submit(values: LanguagePackInput) {
    if (status !== 'authorized') {
      toast({ message: t('valid'), variant: 'success' });
      return;
    }
    try {
      const result = await saveLanguagePack(values);
      if (!result.ok) {
        toast({ message: errorsT(result.code), variant: 'error' });
        return;
      }
      toast({ message: t('saved'), variant: 'success' });
      router.refresh();
    } catch {
      toast({ message: errorsT('unexpected'), variant: 'error' });
    }
  }

  return (
    <main className={styles.page}>
      <Link href="/crm">{t('back')}</Link>
      <h1 className={styles.title}>{t('title')}</h1>
      {status !== 'authorized' && (
        <p className={styles.notice}>{t(status === 'local' ? 'localMode' : 'unauthorized')}</p>
      )}
      <form className={styles.form} onSubmit={handleSubmit(submit)} noValidate>
        <Select
          label={t('locale')}
          error={errors.locale && validationT('invalidLocale')}
          {...register('locale')}
        >
          {locales.map((option) => (
            <option key={option} value={option}>
              {localeNames[option]}
            </option>
          ))}
        </Select>
        <Button variant="secondary" onClick={exportDictionary}>
          {t('export')}
        </Button>
        <Input
          type="file"
          accept="application/json,.json"
          label={t('file')}
          onChange={importFile}
        />
        <Field id={textareaId} label={t('messages')} error={messageErrorText}>
          <textarea
            {...register('messages')}
            id={textareaId}
            rows={12}
            spellCheck={false}
            className={`${controlStyles.control} ${styles.editor}`}
            aria-invalid={Boolean(messageErrorText)}
            aria-describedby={fieldDescriptionIds(textareaId, { error: messageErrorText })}
          />
        </Field>
        <Button type="submit" loading={isSubmitting}>
          {t(status === 'authorized' ? 'publish' : 'validate')}
        </Button>
      </form>
    </main>
  );
}
