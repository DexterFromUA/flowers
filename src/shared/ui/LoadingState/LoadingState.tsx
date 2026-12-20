import styles from './LoadingState.module.css';

export function LoadingState({ label }: { label: string }) {
  return (
    <main className={styles.loading} role="status">
      <span className={styles.spinner} aria-hidden="true" />
      <span>{label}</span>
    </main>
  );
}
