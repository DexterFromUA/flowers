import { Section } from '@/shared/ui/Section';
import { SplitLayout } from '@/shared/ui/SplitLayout';
import { ProfileIdentity } from './ProfileIdentity';
import { SubscriptionPreview } from './SubscriptionPreview';
import { RecentOrders } from './RecentOrders';
import { SavedAddresses, SmsPreferences } from './ProfileSettings';
import styles from './ProfilePage.module.css';

export function ProfilePage() {
  return (
    <main id="top">
      <ProfileIdentity />
      <Section className={styles.profileSection}>
        <SplitLayout
          ratio="primary-two-thirds"
          className={styles.profileSplit}
          primary={
            <div className={styles.column}>
              <SubscriptionPreview />
              <RecentOrders />
            </div>
          }
          secondary={
            <div className={styles.column}>
              <SavedAddresses />
              <SmsPreferences />
            </div>
          }
        />
      </Section>
    </main>
  );
}
