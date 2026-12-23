'use client';

import { useState } from 'react';
import { BadgeCheck, Pencil } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { formatPhone } from '@/shared/lib/formatters';
import { requiredTextSchema } from '@/shared/validation/common';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { ButtonLink } from '@/shared/ui/ButtonLink';
import { Card } from '@/shared/ui/Card';
import { Input } from '@/shared/ui/Input';
import { Section } from '@/shared/ui/Section';
import { Select } from '@/shared/ui/Select';
import { useToast } from '@/shared/ui/Toast';
import { previewDeliveryWindows } from '@/shop/checkout/previewSchedule';
import { previewProfilePhone } from './profilePreviewData';
import styles from './ProfilePage.module.css';

const profilePreviewSchema = z.object({
  name: requiredTextSchema,
  window: z.enum(['morning', 'afternoon', 'evening']),
});

type ProfilePreviewForm = z.infer<typeof profilePreviewSchema>;

export function ProfileIdentity() {
  const t = useTranslations('shop.profile.identity');
  const schedule = useTranslations('shop.checkout.schedule.windows');
  const validation = useTranslations('validation');
  const locale = useLocale();
  const toast = useToast();
  const [profile, setProfile] = useState<ProfilePreviewForm>({
    name: t('previewName'),
    window: 'afternoon',
  });
  const [editing, setEditing] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProfilePreviewForm>({
    resolver: zodResolver(profilePreviewSchema),
    defaultValues: profile,
  });

  const initials = profile.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toLocaleUpperCase(locale))
    .join('');

  function toggleEdit() {
    if (!editing) reset(profile);
    setEditing(!editing);
  }

  return (
    <Section className={styles.identitySection} aria-labelledby="profile-name">
      <div className={styles.identityHeader}>
        <div className={styles.identityDetails}>
          <span className={styles.avatar} aria-hidden="true">
            {initials}
          </span>
          <div className={styles.identityCopy}>
            <div className={styles.nameRow}>
              <h1 id="profile-name" className={styles.title}>
                {profile.name}
              </h1>
              <Badge variant="botanical">
                <BadgeCheck className={styles.smallIcon} aria-hidden="true" />
                {t('verified')}
              </Badge>
            </div>
            <p>
              {formatPhone(previewProfilePhone)} <span aria-hidden="true">·</span>{' '}
              {t('memberSince')}
            </p>
          </div>
        </div>
        <div className={styles.identityActions}>
          <Button
            variant="secondary"
            aria-expanded={editing}
            aria-controls="profile-edit-form"
            onClick={toggleEdit}
          >
            <Pencil className={styles.icon} aria-hidden="true" />
            {t('edit')}
          </Button>
          <ButtonLink href="/auth" variant="outline">
            {t('signOut')}
          </ButtonLink>
        </div>
      </div>

      {editing && (
        <Card className={styles.editPanel}>
          <form
            id="profile-edit-form"
            className={styles.editForm}
            noValidate
            autoComplete="off"
            onSubmit={handleSubmit((values) => {
              setProfile(values);
              setEditing(false);
              toast({ variant: 'info', message: t('previewSaved') });
            })}
          >
            <Input
              {...register('name')}
              label={t('nameLabel')}
              className={styles.control}
              error={errors.name ? validation('required') : undefined}
            />
            <Select {...register('window')} label={t('windowLabel')}>
              {previewDeliveryWindows.map(({ id, time }) => (
                <option key={id} value={id}>
                  {schedule(id)} ({time})
                </option>
              ))}
            </Select>
            <div className={styles.editActions}>
              <Button type="submit">{t('save')}</Button>
            </div>
          </form>
        </Card>
      )}
    </Section>
  );
}
