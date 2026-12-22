import type { ReactNode } from 'react';
import { ShopShell } from '@/shop/layout/ShopShell';

export default function ShopLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <ShopShell>{children}</ShopShell>;
}
