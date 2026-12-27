import type { Key, ReactNode } from 'react';
import styles from './DataTable.module.css';

export interface DataColumn<T> {
  id: string;
  label: ReactNode;
  render: (row: T) => ReactNode;
  className?: string;
  rowHeader?: boolean;
}

export function DataTable<T>({
  label,
  columns,
  rows,
  rowKey,
  onRowClick,
}: {
  label: string;
  columns: readonly DataColumn<T>[];
  rows: readonly T[];
  rowKey: (row: T) => Key;
  onRowClick?: (row: T) => void;
}) {
  return (
    <div className={styles.scroller} tabIndex={0} role="region" aria-label={label}>
      <table className={styles.table}>
        <thead>
          <tr>
            {columns.map(({ id, label }) => (
              <th key={id} scope="col">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={rowKey(row)}
              data-interactive={onRowClick ? true : undefined}
              tabIndex={onRowClick ? 0 : undefined}
              onClick={
                onRowClick
                  ? (event) => {
                      if (
                        event.target instanceof Element &&
                        event.target.closest(
                          'a, button, input, select, textarea, [role="button"], [role="link"], [contenteditable="true"]',
                        )
                      )
                        return;
                      onRowClick(row);
                    }
                  : undefined
              }
              onKeyDown={
                onRowClick
                  ? (event) => {
                      if (
                        event.target !== event.currentTarget ||
                        (event.key !== 'Enter' && event.key !== ' ')
                      )
                        return;
                      event.preventDefault();
                      onRowClick(row);
                    }
                  : undefined
              }
            >
              {columns.map(({ id, render, className, rowHeader }) =>
                rowHeader ? (
                  <th key={id} scope="row" className={className}>
                    {render(row)}
                  </th>
                ) : (
                  <td key={id} className={className}>
                    {render(row)}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
