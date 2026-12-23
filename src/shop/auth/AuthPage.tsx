'use client';

import { useState } from 'react';
import { Check, Pencil } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { region } from '@/shared/config/region';
import { Button } from '@/shared/ui/Button';
import { ButtonLink } from '@/shared/ui/ButtonLink';
import { Card } from '@/shared/ui/Card';
import { Input } from '@/shared/ui/Input';
import {
  VerificationCodeInput,
  emptyVerificationCode,
  verificationCodeLength,
} from '@/shared/ui/VerificationCodeInput';
import { useToast } from '@/shared/ui/Toast';
import { PhoneInput } from '@/shared/ui/PhoneInput';
import { FilterGroup } from '@/shared/ui/FilterGroup';
import styles from './AuthPage.module.css';

const previewSchema = z.object({
  name: z.string(),
  phone: z.string(),
  code: z.array(z.string()).length(verificationCodeLength),
});

type AuthPreviewForm = z.infer<typeof previewSchema>;
type AuthMode = 'signin' | 'register';
type AuthStep = 'phone' | 'code' | 'complete';

export function AuthPage() {
  const t = useTranslations('shop.auth');
  const toast = useToast();
  const [mode, setMode] = useState<AuthMode>('signin');
  const [step, setStep] = useState<AuthStep>('phone');
  const [displayPhone, setDisplayPhone] = useState('');
  const { register, control, handleSubmit, setValue, setError, clearErrors } =
    useForm<AuthPreviewForm>({
      resolver: zodResolver(previewSchema),
      defaultValues: { name: '', phone: '', code: emptyVerificationCode() },
    });

  function clearCode() {
    setValue('code', emptyVerificationCode());
    clearErrors('code');
  }

  function changeMode(next: AuthMode) {
    setMode(next);
    setStep('phone');
    clearCode();
  }

  function submitPreview(values: AuthPreviewForm) {
    if (step === 'phone') {
      setDisplayPhone(`${region.callingCode} ${values.phone.trim() || t('phone.placeholder')}`);
      clearCode();
      setStep('code');
      return;
    }

    if (values.code.some((digit) => !/^[0-9]$/.test(digit))) {
      setError('code', { type: 'manual', message: t('otp.incomplete') });
      return;
    }

    setStep('complete');
  }

  return (
    <main className={styles.main}>
      <div className={styles.content}>
        <Card className={styles.authCard}>
          <FilterGroup
            variant="segmented"
            label={t('modeLabel')}
            options={(['signin', 'register'] as const).map((value) => ({
              value,
              label: t(`modes.${value}.label`),
            }))}
            value={mode}
            onChange={changeMode}
          />

          {step === 'complete' ? (
            <div className={styles.verified}>
              <span className={styles.verifiedIcon}>
                <Check aria-hidden="true" strokeWidth={2} />
              </span>
              <div className={styles.copy}>
                <h1 className={styles.title}>{t('verified.title')}</h1>
                <p>{t('verified.description')}</p>
              </div>
              <ButtonLink href="/profile" size="lg" className={styles.fullWidth}>
                {t('verified.continue')}
              </ButtonLink>
            </div>
          ) : (
            <form className={styles.form} noValidate onSubmit={handleSubmit(submitPreview)}>
              {step === 'phone' ? (
                <>
                  <div className={styles.copy}>
                    <p className={styles.metadata}>{t('phone.eyebrow')}</p>
                    <h1 className={styles.title}>{t(`modes.${mode}.title`)}</h1>
                    <p>{t(`modes.${mode}.description`)}</p>
                  </div>
                  {mode === 'register' && (
                    <Input
                      {...register('name')}
                      label={t('registerName.label')}
                      placeholder={t('registerName.placeholder')}
                      autoComplete="name"
                      className={styles.control}
                    />
                  )}
                  <PhoneInput
                    {...register('phone')}
                    callingCode={region.callingCode}
                    label={t('phone.label')}
                    description={t('phone.description')}
                    placeholder={t('phone.placeholder')}
                  />
                  <Button size="lg" type="submit">
                    {t('phone.send')}
                  </Button>
                </>
              ) : (
                <>
                  <div className={styles.copy}>
                    <Button
                      variant="ghost"
                      size="sm"
                      className={styles.editPhone}
                      onClick={() => {
                        clearCode();
                        setStep('phone');
                      }}
                    >
                      <Pencil className={styles.icon} aria-hidden="true" />
                      {t('otp.changeNumber')}
                    </Button>
                    <h1 className={styles.title}>{t('otp.title')}</h1>
                    <p>{t('otp.description', { phone: displayPhone })}</p>
                  </div>
                  <Controller
                    control={control}
                    name="code"
                    render={({ field, fieldState }) => (
                      <VerificationCodeInput
                        label={t('otp.label')}
                        digitLabel={(position) => t('otp.digit', { position })}
                        focusOnMount
                        value={field.value}
                        onChange={(value) => {
                          field.onChange(value);
                          clearErrors('code');
                        }}
                        error={fieldState.error?.message}
                      />
                    )}
                  />
                  <Button size="lg" type="submit">
                    {t('otp.verify')}
                  </Button>
                  <div className={styles.resend}>
                    <span>{t('otp.didNotReceive')}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      className={styles.resendButton}
                      onClick={() => {
                        clearCode();
                        toast({ variant: 'info', message: t('otp.resendPreview') });
                      }}
                    >
                      {t('otp.resend')}
                    </Button>
                  </div>
                </>
              )}
            </form>
          )}
        </Card>
        <p className={`${styles.metadata} ${styles.policy}`}>{t('policy')}</p>
      </div>
    </main>
  );
}
