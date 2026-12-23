'use client';

import { useId } from 'react';
import { Phone } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { region } from '@/shared/config/region';
import { Field, fieldDescriptionIds } from '@/shared/ui/Field/Field';
import { Input, type InputProps } from '@/shared/ui/Input';
import styles from './AuthPage.module.css';

export function PhoneInput(props: InputProps) {
  const t = useTranslations('shop.auth.phone');
  const id = useId();
  const description = t('description');
  const prefixId = `${id}-prefix`;

  return (
    <Field id={id} label={t('label')} description={description}>
      <div className={styles.phoneRow}>
        <span id={prefixId} className={styles.phonePrefix}>
          <Phone className={styles.icon} aria-hidden="true" strokeWidth={1.5} />
          {region.callingCode}
        </span>
        <Input
          {...props}
          id={id}
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          placeholder={t('placeholder')}
          aria-describedby={fieldDescriptionIds(id, { description }, prefixId)}
          className={styles.phoneNumber}
        />
      </div>
    </Field>
  );
}
