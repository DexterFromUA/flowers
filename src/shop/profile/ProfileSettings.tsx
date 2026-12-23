import { MapPin, MessageSquareText } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Card } from '@/shared/ui/Card';
import { Checkbox } from '@/shared/ui/Checkbox';
import styles from './ProfilePage.module.css';

export function SavedAddresses() {
  const t = useTranslations('shop.profile.addresses');
  return (
    <section aria-labelledby="saved-addresses-title">
      <Card className={styles.settingsCard}>
        <div className={styles.settingsHeader}>
          <h2 id="saved-addresses-title" className={styles.panelTitle}>
            {t('title')}
          </h2>
          <MapPin className={styles.icon} aria-hidden="true" strokeWidth={1.5} />
        </div>
        <div className={styles.addressList}>
          {(['home', 'studio'] as const).map((id) => (
            <Card key={id} className={styles.address} data-default={id === 'home' || undefined}>
              <div className={styles.addressHeading}>
                <h3>{t(`items.${id}.label`)}</h3>
                {id === 'home' && <span className={styles.metadata}>{t('default')}</span>}
              </div>
              <address>{t(`items.${id}.address`)}</address>
              <p className={styles.metadata}>{t(`items.${id}.instruction`)}</p>
            </Card>
          ))}
        </div>
      </Card>
    </section>
  );
}

export function SmsPreferences() {
  const t = useTranslations('shop.profile.notifications');
  return (
    <section aria-labelledby="sms-preferences-title">
      <Card className={styles.settingsCard}>
        <div className={styles.settingsHeader}>
          <h2 id="sms-preferences-title" className={styles.panelTitle}>
            {t('title')}
          </h2>
          <MessageSquareText className={styles.icon} aria-hidden="true" strokeWidth={1.5} />
        </div>
        <div className={styles.notificationList}>
          <div className={styles.notificationRow}>
            <Checkbox label={t('courier')} defaultChecked />
          </div>
          <div className={styles.notificationRow}>
            <Checkbox label={t('seasonal')} defaultChecked />
          </div>
          <div className={styles.notificationRow}>
            <Checkbox label={t('care')} />
          </div>
        </div>
      </Card>
    </section>
  );
}
