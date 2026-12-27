'use client';

import { useState, type ReactNode } from 'react';
import type { ShopNavigationItem } from './navigation';
import { ShopHeader } from './ShopHeader';
import { ShopFooter } from './ShopFooter';
import { CartDrawer } from './CartDrawer';
import { MobileMenuDrawer } from './MobileMenuDrawer';
import styles from './ShopShell.module.css';

export function ShopShell({
  children,
  navigation,
}: {
  children: ReactNode;
  navigation?: readonly ShopNavigationItem[];
}) {
  const [overlay, setOverlay] = useState<'menu' | 'cart' | null>(null);

  return (
    <div className={`app-theme ${styles.shell}`} data-theme="shop">
      <ShopHeader
        navigation={navigation}
        onMenuOpen={() => setOverlay('menu')}
        onCartOpen={() => setOverlay('cart')}
      />
      <div className={styles.body}>{children}</div>
      <ShopFooter id="studio" />
      <MobileMenuDrawer
        navigation={navigation}
        open={overlay === 'menu'}
        onOpenChange={(open) => setOverlay(open ? 'menu' : null)}
      />
      <CartDrawer
        open={overlay === 'cart'}
        onOpenChange={(open) => setOverlay(open ? 'cart' : null)}
      />
    </div>
  );
}
