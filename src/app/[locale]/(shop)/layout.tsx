import { getStorefrontMenu } from '@/shop/layout/storefrontMenu';
import type { ReactNode } from 'react';
import { ShopShell } from '@/shop/layout/ShopShell';

export default async function ShopLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <ShopShell navigation={await getStorefrontMenu()}>{children}</ShopShell>;
}
