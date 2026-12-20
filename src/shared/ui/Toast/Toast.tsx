'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useTranslations } from 'next-intl';
import { X } from 'lucide-react';
import { Button } from '../Button';
import styles from './Toast.module.css';

type ToastVariant = 'success' | 'error' | 'info';

interface ToastInput {
  message: string;
  variant?: ToastVariant;
}

interface ToastItem extends ToastInput {
  id: string;
}

const ToastContext = createContext<((toast: ToastInput) => void) | null>(null);

export function useToast() {
  const show = useContext(ToastContext);
  if (!show) throw new Error('useToast requires ToastProvider.');
  return show;
}

function Toast({ item, dismiss }: { item: ToastItem; dismiss: (id: string) => void }) {
  const t = useTranslations('common');

  useEffect(() => {
    const timer = window.setTimeout(() => dismiss(item.id), 6000);
    return () => window.clearTimeout(timer);
  }, [item.id, dismiss]);

  return (
    <div
      className={styles.toast}
      data-variant={item.variant ?? 'info'}
      role={item.variant === 'error' ? 'alert' : 'status'}
    >
      <span>{item.message}</span>
      <Button variant="ghost" size="sm" aria-label={t('close')} onClick={() => dismiss(item.id)}>
        <X size={18} aria-hidden="true" />
      </Button>
    </div>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const nextId = useRef(0);

  const dismiss = useCallback(
    (id: string) => setItems((current) => current.filter((item) => item.id !== id)),
    [],
  );
  const show = useCallback((toast: ToastInput) => {
    const id = String(++nextId.current);
    setItems((current) => [...current, { ...toast, id }].slice(-4));
  }, []);

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div className={styles.container}>
        {items.map((item) => (
          <Toast key={item.id} item={item} dismiss={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}
