import type { ReactNode } from 'react';
import styles from './ErrorState.module.css';

export function ErrorState({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <main className={styles.page}>
      <h1 className={styles.title}>{title}</h1>
      <p>{description}</p>
      <div className={styles.actions}>{children}</div>
    </main>
  );
}
