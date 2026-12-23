'use client';

import { CreditCard } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Badge } from '@/shared/ui/Badge';
import { Card } from '@/shared/ui/Card';
import { Input } from '@/shared/ui/Input';
import { OptionCard } from '@/shared/ui/OptionCard';
import { Section } from '@/shared/ui/Section';
import { SplitLayout } from '@/shared/ui/SplitLayout';
import { Textarea } from '@/shared/ui/Textarea';
import { useToast } from '@/shared/ui/Toast';
import { CheckoutSummary } from './CheckoutSummary';
import { previewDeliveryWindows, type PreviewDeliveryDate } from './previewSchedule';
import styles from './CheckoutPage.module.css';

// Shape of the visual form only. It has no submission or payment integration.
const checkoutPreviewSchema = z.object({
  name: z.string(),
  phone: z.string(),
  address: z.string(),
  apartment: z.string(),
  instructions: z.string(),
  date: z.string(),
  window: z.enum(['morning', 'afternoon', 'evening']),
  note: z.string(),
  promo: z.string(),
});

type CheckoutPreviewForm = z.infer<typeof checkoutPreviewSchema>;

export function CheckoutPage({ dates }: { dates: PreviewDeliveryDate[] }) {
  const t = useTranslations('shop.checkout');
  const toast = useToast();
  const { register, handleSubmit } = useForm<CheckoutPreviewForm>({
    resolver: zodResolver(checkoutPreviewSchema),
    defaultValues: {
      name: '',
      phone: '',
      address: '',
      apartment: '',
      instructions: '',
      date: dates[0]?.id ?? '',
      window: 'afternoon',
      note: '',
      promo: '',
    },
  });

  return (
    <main id="top">
      <Section className={styles.checkoutSection} aria-labelledby="checkout-title">
        <div className={styles.intro}>
          <p className={styles.metadata}>{t('label')}</p>
          <h1 id="checkout-title" className={styles.title}>
            {t('title')}
          </h1>
        </div>

        <form
          noValidate
          autoComplete="off"
          onSubmit={handleSubmit(() => toast({ variant: 'info', message: t('previewMessage') }))}
        >
          <SplitLayout
            ratio="primary-wide"
            className={styles.checkoutSplit}
            primary={
              <div className={styles.fields}>
                <Card className={styles.panel}>
                  <h2 className={styles.panelTitle}>{t('recipient.title')}</h2>
                  <div className={styles.twoColumns}>
                    <Input
                      {...register('name')}
                      label={t('recipient.name')}
                      placeholder={t('recipient.namePlaceholder')}
                      className={styles.control}
                    />
                    <Input
                      {...register('phone')}
                      type="tel"
                      inputMode="tel"
                      label={t('recipient.phone')}
                      placeholder={t('recipient.phonePlaceholder')}
                      className={styles.control}
                    />
                  </div>
                  <div className={styles.addressColumns}>
                    <Input
                      {...register('address')}
                      label={t('recipient.address')}
                      placeholder={t('recipient.addressPlaceholder')}
                      className={styles.control}
                    />
                    <Input
                      {...register('apartment')}
                      label={t('recipient.apartment')}
                      placeholder={t('recipient.apartmentPlaceholder')}
                      className={styles.control}
                    />
                  </div>
                  <Input
                    {...register('instructions')}
                    label={t('recipient.instructions')}
                    placeholder={t('recipient.instructionsPlaceholder')}
                    className={styles.control}
                  />
                </Card>

                <Card className={styles.panel}>
                  <div className={styles.panelHeading}>
                    <h2 className={styles.panelTitle}>{t('schedule.title')}</h2>
                    <Badge variant="botanical">{t('schedule.badge')}</Badge>
                  </div>
                  <fieldset className={styles.fieldset}>
                    <legend>{t('schedule.date')}</legend>
                    <div className={styles.dateGrid}>
                      {dates.map(({ id, label, description }) => (
                        <OptionCard
                          key={id}
                          {...register('date')}
                          value={id}
                          label={label}
                          description={description}
                          compact
                          className={styles.scheduleChoice}
                        />
                      ))}
                    </div>
                  </fieldset>
                  <fieldset className={styles.fieldset}>
                    <legend>{t('schedule.window')}</legend>
                    <div className={styles.windowGrid}>
                      {previewDeliveryWindows.map(({ id, time }) => (
                        <OptionCard
                          key={id}
                          {...register('window')}
                          value={id}
                          label={t(`schedule.windows.${id}`)}
                          description={time}
                          compact
                          className={styles.scheduleChoice}
                        />
                      ))}
                    </div>
                  </fieldset>
                </Card>

                <Card className={styles.panel}>
                  <h2 className={styles.panelTitle}>{t('note.title')}</h2>
                  <Textarea
                    {...register('note')}
                    label={t('note.label')}
                    placeholder={t('note.placeholder')}
                    rows={3}
                    className={styles.control}
                  />
                </Card>

                <Card className={styles.panel}>
                  <div className={styles.panelHeading}>
                    <h2 className={styles.panelTitle}>{t('payment.title')}</h2>
                    <span className={styles.metadata}>{t('payment.preview')}</span>
                  </div>
                  <Input
                    label={t('payment.number')}
                    placeholder="4242 •••• •••• 4242"
                    leadingIcon={<CreditCard aria-hidden="true" />}
                    className={styles.control}
                    readOnly
                    autoComplete="off"
                  />
                  <div className={styles.paymentColumns}>
                    <Input
                      label={t('payment.expiration')}
                      placeholder="09 / 28"
                      className={styles.control}
                      readOnly
                      autoComplete="off"
                    />
                    <Input
                      label={t('payment.code')}
                      placeholder="•••"
                      className={styles.control}
                      readOnly
                      autoComplete="off"
                    />
                  </div>
                </Card>
              </div>
            }
            secondary={<CheckoutSummary promoField={register('promo')} />}
          />
        </form>
      </Section>
    </main>
  );
}
