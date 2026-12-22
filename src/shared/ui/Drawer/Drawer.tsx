'use client';

import { Dialog, type DialogProps } from '../Dialog';

export type DrawerProps = Omit<DialogProps, 'placement'> & { side?: 'start' | 'end' };

export function Drawer({ side = 'end', ...props }: DrawerProps) {
  return <Dialog {...props} placement={side} />;
}
