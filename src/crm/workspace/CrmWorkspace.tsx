import type { ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { Search } from 'lucide-react';
import { Container } from '@/shared/ui/Container';
import { Badge } from '@/shared/ui/Badge';
import { Input } from '@/shared/ui/Input';
import { EmptyState } from '@/shared/ui/EmptyState';
import { Button } from '@/shared/ui/Button';
import styles from './Workspace.module.css';

export function CrmWorkspace({
  description,
  children,
  preview = true,
}: {
  description: string;
  preview?: boolean;
  children: ReactNode;
}) {
  const t = useTranslations('crm.workspace');
  return (
    <main>
      <Container width="crm" className={styles.page}>
        <div className={styles.intro}>
          <p className={styles.muted}>{description}</p>
          {preview && <Badge>{t('preview')}</Badge>}
        </div>
        {children}
      </Container>
    </main>
  );
}

export function CrmSearch({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  label: string;
}) {
  const t = useTranslations('crm.workspace');
  return (
    <div className={styles.search}>
      <Input
        label={t('search')}
        placeholder={label}
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        leadingIcon={<Search aria-hidden="true" />}
      />
    </div>
  );
}

export function CrmEmptyResults({ onReset }: { onReset: () => void }) {
  const t = useTranslations('crm.workspace');
  return (
    <div className={styles.empty}>
      <EmptyState
        title={t('emptyTitle')}
        description={t('emptyDescription')}
        action={
          <Button variant="outline" onClick={onReset}>
            {t('reset')}
          </Button>
        }
      />
    </div>
  );
}
