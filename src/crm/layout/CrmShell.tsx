import type { ReactNode } from 'react';
import { CrmSidebar } from './CrmSidebar';
import { CrmHeader } from './CrmHeader';
import styles from './CrmShell.module.css';

export function CrmShell({ children, dateLabel }: { children: ReactNode; dateLabel: string }) {
  return (
    <div className={`app-theme ${styles.shell}`} data-theme="crm">
      <CrmSidebar />
      <div id="top" className={styles.workspace}>
        <CrmHeader dateLabel={dateLabel} />
        {children}
      </div>
    </div>
  );
}
