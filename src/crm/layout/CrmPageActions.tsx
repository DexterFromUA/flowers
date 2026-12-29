'use client';

import { useSyncExternalStore, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

const subscribe = () => () => {};
const getSlot = () => document.getElementById('crm-page-actions');
const serverSlot = () => null;

export function CrmPageActions({ children }: { children: ReactNode }) {
  const slot = useSyncExternalStore(subscribe, getSlot, serverSlot);
  return slot ? createPortal(children, slot) : <div>{children}</div>;
}
