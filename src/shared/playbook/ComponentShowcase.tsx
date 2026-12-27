'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Plus, ArrowRight, Check, Mail, Minus, X, Heart } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { emailSchema, requiredTextSchema } from '@/shared/validation/common';
import { formatMoney } from '@/shared/lib/formatters';
import { Button } from '@/shared/ui/Button';
import { IconButton } from '@/shared/ui/IconButton';
import { Input } from '@/shared/ui/Input';
import { Select } from '@/shared/ui/Select';
import { Textarea } from '@/shared/ui/Textarea';
import { Checkbox } from '@/shared/ui/Checkbox';
import { Radio } from '@/shared/ui/Radio';
import { Badge } from '@/shared/ui/Badge';
import { Dialog } from '@/shared/ui/Dialog';
import { Drawer } from '@/shared/ui/Drawer';
import { Spinner } from '@/shared/ui/Spinner';
import { useToast } from '@/shared/ui/Toast';
import { VerificationCodeInput, emptyVerificationCode } from '@/shared/ui/VerificationCodeInput';
import { ReferenceComponents } from './ReferenceComponents';
import styles from './Playbook.module.css';

const demoSchema = z.object({
  name: requiredTextSchema,
  email: emailSchema,
  bouquet: z.enum(['seasonal', 'roses', 'composition']),
  delivery: z.enum(['courier', 'pickup']),
  note: z.string(),
  card: z.boolean(),
});

type DemoForm = z.infer<typeof demoSchema>;

export function ComponentShowcase() {
  const t = useTranslations('playbook.components');
  const common = useTranslations('common');
  const auth = useTranslations('shop.auth.otp');
  const validation = useTranslations('validation');
  const locale = useLocale();
  const toast = useToast();
  const [verificationCode, setVerificationCode] = useState(emptyVerificationCode);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<DemoForm>({
    resolver: zodResolver(demoSchema),
    defaultValues: {
      name: '',
      email: '',
      bouquet: 'seasonal',
      delivery: 'courier',
      note: '',
      card: false,
    },
  });

  function notify(variant: 'success' | 'error' | 'info') {
    toast({ variant, message: t(`notifications.${variant}`) });
  }

  return (
    <section id="components" className={styles.section}>
      <div className={styles.sectionHeading}>
        <h2>{t('title')}</h2>
        <p>{t('description')}</p>
      </div>
      <ReferenceComponents />
      <div className={styles.twoColumns}>
        <div className={styles.panel}>
          <h3>Button</h3>
          <div className={styles.componentGroup}>
            <span className={styles.groupLabel}>{t('variants')}</span>
            <div className={styles.componentRow}>
              <Button onClick={() => notify('success')}>
                <Plus className={styles.icon} aria-hidden="true" />
                {t('primary')}
              </Button>
              <Button variant="secondary" onClick={() => notify('info')}>
                {t('secondary')}
              </Button>
              <Button variant="outline" onClick={() => notify('info')}>
                {t('outline')}
              </Button>
              <Button variant="ghost" onClick={() => notify('info')}>
                {t('ghost')}
                <ArrowRight className={styles.icon} aria-hidden="true" />
              </Button>
              <Button variant="danger" onClick={() => notify('error')}>
                {t('danger')}
              </Button>
            </div>
          </div>
          <div className={styles.componentGroup}>
            <span className={styles.groupLabel}>IconButton</span>
            <div className={styles.componentRow}>
              <IconButton aria-label={t('icons.minus')} size="sm" onClick={() => notify('info')}>
                <Minus className={styles.icon} aria-hidden="true" />
              </IconButton>
              <IconButton aria-label={t('icons.plus')} size="sm" onClick={() => notify('info')}>
                <Plus className={styles.icon} aria-hidden="true" />
              </IconButton>
              <IconButton
                aria-label={t('icons.favorite')}
                variant="secondary"
                onClick={() => notify('info')}
              >
                <Heart className={styles.icon} aria-hidden="true" />
              </IconButton>
              <IconButton aria-label={common('close')} size="sm" onClick={() => notify('info')}>
                <X className={styles.icon} aria-hidden="true" />
              </IconButton>
            </div>
          </div>
          <div className={styles.componentGroup}>
            <span className={styles.groupLabel}>{t('sizes')}</span>
            <div className={styles.componentRow}>
              {(['sm', 'md', 'lg'] as const).map((size) => (
                <Button key={size} size={size} variant="secondary" onClick={() => notify('info')}>
                  {size.toUpperCase()}
                </Button>
              ))}
            </div>
          </div>
          <div className={styles.componentGroup}>
            <span className={styles.groupLabel}>{t('states')}</span>
            <div className={styles.componentRow}>
              <Button disabled>{t('disabled')}</Button>
              <Button loading>{common('loading')}</Button>
            </div>
          </div>
        </div>
        <div className={styles.panel}>
          <h3>Badge</h3>
          <div className={styles.componentRow}>
            <Badge variant="botanical">{t('badges.fresh')}</Badge>
            <Badge variant="brand">{t('badges.items')}</Badge>
            <Badge>{t('badges.draft')}</Badge>
            <Badge variant="success">{t('badges.confirmed')}</Badge>
            <Badge variant="warning">{t('badges.pending')}</Badge>
            <Badge variant="info">{t('badges.delivery')}</Badge>
            <Badge variant="danger">{t('badges.cancelled')}</Badge>
          </div>
          <h3>{t('loading')}</h3>
          <div className={styles.loadingPreview} role="status">
            <Spinner /> {common('loading')}
          </div>
          <h3>Toast</h3>
          <div className={styles.componentRow}>
            <Button variant="secondary" onClick={() => notify('success')}>
              {t('notifications.successLabel')}
            </Button>
            <Button variant="secondary" onClick={() => notify('info')}>
              {t('notifications.infoLabel')}
            </Button>
            <Button variant="secondary" onClick={() => notify('error')}>
              {t('notifications.errorLabel')}
            </Button>
          </div>
        </div>
      </div>
      <div className={styles.panel}>
        <h3>{t('sizes')} · Input · Select · Button</h3>
        {(['sm', 'md', 'lg'] as const).map((size) => (
          <div key={size} className={styles.controlSizeRow} data-control-size-example={size}>
            <Input
              controlSize={size}
              label={t('form.name')}
              placeholder={t('form.namePlaceholder')}
            />
            <Select controlSize={size} label={t('form.bouquet')} defaultValue="seasonal">
              <option value="seasonal">{t('form.seasonal')}</option>
              <option value="roses">{t('form.roses')}</option>
            </Select>
            <Button size={size} variant="outline" onClick={() => notify('info')}>
              {size.toUpperCase()}
            </Button>
          </div>
        ))}
      </div>
      <div className={styles.twoColumns}>
        <div className={styles.panel}>
          <h3>{t('form.title')}</h3>
          <form
            className={styles.demoForm}
            onSubmit={handleSubmit(() => notify('success'))}
            noValidate
          >
            <Input
              label={t('form.name')}
              placeholder={t('form.namePlaceholder')}
              error={errors.name && validation('required')}
              {...register('name')}
              autoComplete="off"
            />
            <Input
              label={t('form.email')}
              placeholder="name@example.com"
              type="email"
              leadingIcon={<Mail />}
              error={errors.email && validation('invalidEmail')}
              {...register('email')}
              autoComplete="off"
            />
            <Select label={t('form.bouquet')} {...register('bouquet')}>
              <option value="seasonal">{t('form.seasonal')}</option>
              <option value="roses">{t('form.roses')}</option>
              <option value="composition">{t('form.composition')}</option>
            </Select>
            <fieldset className={styles.fieldset}>
              <legend>{t('form.delivery')}</legend>
              <Radio value="courier" label={t('form.courier')} {...register('delivery')} />
              <Radio value="pickup" label={t('form.pickup')} {...register('delivery')} />
            </fieldset>
            <Textarea
              rows={3}
              label={t('form.note')}
              placeholder={t('form.notePlaceholder')}
              {...register('note')}
            />
            <Checkbox label={t('form.card')} {...register('card')} />
            <div className={styles.componentRow}>
              <Button type="submit">
                <Check className={styles.icon} aria-hidden="true" />
                {common('save')}
              </Button>
              <Button variant="ghost" onClick={() => reset()}>
                {t('form.reset')}
              </Button>
            </div>
          </form>
        </div>
        <div className={styles.panel}>
          <h3>{t('form.fieldStates')}</h3>
          <div className={styles.demoForm}>
            <Input label={t('form.valid')} defaultValue={t('form.namePlaceholder')} />
            <Input
              label={t('form.error')}
              defaultValue="example"
              type="email"
              error={validation('invalidEmail')}
            />
            <Input label={t('disabled')} defaultValue={t('form.namePlaceholder')} disabled />
            <Select label={t('form.disabledSelect')} defaultValue="seasonal" disabled>
              <option value="seasonal">{t('form.seasonal')}</option>
            </Select>
            <Checkbox label={t('form.checked')} defaultChecked />
            <Checkbox label={t('form.disabledCheckbox')} disabled />
            <VerificationCodeInput
              label={auth('label')}
              digitLabel={(position) => auth('digit', { position })}
              value={verificationCode}
              onChange={setVerificationCode}
            />
          </div>
          <h3>Dialog & Drawer</h3>
          <div className={styles.componentRow}>
            <Button variant="secondary" onClick={() => setDialogOpen(true)}>
              {t('overlays.openDialog')}
            </Button>
            <Button onClick={() => setDrawerOpen(true)}>
              {t('overlays.openDrawer')}
              <ArrowRight className={styles.icon} aria-hidden="true" />
            </Button>
          </div>
          <Dialog
            open={dialogOpen}
            onOpenChange={setDialogOpen}
            title={t('overlays.dialogTitle')}
            footer={
              <>
                <Button variant="secondary" onClick={() => setDialogOpen(false)}>
                  {common('cancel')}
                </Button>
                <Button
                  onClick={() => {
                    setDialogOpen(false);
                    notify('success');
                  }}
                >
                  {t('overlays.confirm')}
                </Button>
              </>
            }
          >
            <p>{t('overlays.dialogText')}</p>
          </Dialog>
          <Drawer
            open={drawerOpen}
            onOpenChange={setDrawerOpen}
            title={t('overlays.drawerTitle')}
            footer={<Button onClick={() => setDrawerOpen(false)}>{common('close')}</Button>}
          >
            <div className={styles.orderPreview}>
              <Badge variant="success">{t('badges.confirmed')}</Badge>
              <div>
                <span>{t('form.roses')}</span>
                <strong>{formatMoney(125000, locale)}</strong>
              </div>
              <div>
                <span>{t('form.delivery')}</span>
                <strong>{formatMoney(15000, locale)}</strong>
              </div>
              <div className={styles.orderTotal}>
                <span>{t('overlays.total')}</span>
                <strong>{formatMoney(140000, locale)}</strong>
              </div>
            </div>
          </Drawer>
        </div>
      </div>
    </section>
  );
}
