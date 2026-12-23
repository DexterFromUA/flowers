'use client';

import { LockKeyhole } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { ContextHeader } from '../ContextHeader';

export function CheckoutHeader({
  onBack,
  sticky = true,
}: {
  onBack: () => void;
  sticky?: boolean;
}) {
  const t = useTranslations('shop.layout.checkout');
  return (
    <ContextHeader
      back={{ label: t('back'), onClick: onBack }}
      indicator={{ label: t('secure'), icon: <LockKeyhole /> }}
      sticky={sticky}
    />
  );
}
