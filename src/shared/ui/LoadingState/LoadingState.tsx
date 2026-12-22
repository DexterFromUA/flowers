import { Spinner } from '../Spinner';
import styles from './LoadingState.module.css';

export function LoadingState({ label }: { label: string }) {
  return (
    <main className={styles.loading} role="status">
      <Spinner />
      <span>{label}</span>
    </main>
  );
}
