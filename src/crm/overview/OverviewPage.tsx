import { Container } from '@/shared/ui/Container';
import { SplitLayout } from '@/shared/ui/SplitLayout';
import { MetricsStrip } from './MetricsStrip';
import { OrdersQueue } from './OrdersQueue';
import { ReadyStock, StemAlerts } from './StockPanels';
import styles from './OverviewPage.module.css';

export default function OverviewPage() {
  return (
    <main>
      <Container width="crm" className={styles.page}>
        <MetricsStrip />
        <SplitLayout
          ratio="primary-two-thirds"
          className={styles.workspaceGrid}
          primary={<OrdersQueue />}
          secondary={
            <div className={styles.stockColumn}>
              <ReadyStock />
              <StemAlerts />
            </div>
          }
        />
      </Container>
    </main>
  );
}
