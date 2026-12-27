'use client';

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { useSearchParams } from 'next/navigation';
import { ChevronDown } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/shared/i18n/navigation';
import { useToast } from '@/shared/ui/Toast';
import { previewShopNavigation, type ShopNavigationItem } from '../navigation';
import styles from './ShopNavigation.module.css';

type OpenGroup = { id: string; source: 'hover' | 'click' };

export function ShopNavigation({
  direction = 'horizontal',
  items,
  onNavigate,
}: {
  direction?: 'horizontal' | 'vertical';
  items?: readonly ShopNavigationItem[];
  onNavigate?: () => void;
}) {
  const t = useTranslations('shop.layout');
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const section = searchParams.get('section') ?? 'compositions';
  const selectedItem = searchParams.get('item') ?? searchParams.get('category');
  const showToast = useToast();
  const navigationId = useId();
  const ref = useRef<HTMLElement>(null);
  const [openGroup, setOpenGroup] = useState<OpenGroup | null>(null);
  const menuItems: readonly ShopNavigationItem[] =
    items ??
    previewShopNavigation.map((item) => {
      const label = t(`navigation.${item.label}`);
      if ('children' in item) {
        return {
          ...item,
          label,
          children: item.children.map((child) => ({
            ...child,
            label: t(`navigation.${child.label}`),
          })),
        };
      }
      return { ...item, label };
    });

  useEffect(() => {
    if (!openGroup) return;

    function dismissOutside(event: PointerEvent) {
      if (event.target instanceof Node && !ref.current?.contains(event.target)) {
        setOpenGroup(null);
      }
    }

    document.addEventListener('pointerdown', dismissOutside);
    return () => document.removeEventListener('pointerdown', dismissOutside);
  }, [openGroup]);

  function isCurrent(href: string) {
    const [path, query] = href.split('?');
    if (pathname !== path) return false;
    if (path !== '/bouquets') return true;
    const params = new URLSearchParams(query);
    return (
      (params.get('section') ?? 'compositions') === section && params.get('item') === selectedItem
    );
  }

  function navigate() {
    setOpenGroup(null);
    onNavigate?.();
  }

  function preview(label: string, triggerId: string) {
    if (direction === 'horizontal') document.getElementById(triggerId)?.focus();
    navigate();
    showToast({ variant: 'info', message: t('navigationPreview', { label }) });
  }

  function handleEscape(event: KeyboardEvent<HTMLElement>) {
    if (event.key !== 'Escape' || !openGroup) return;
    event.preventDefault();
    event.stopPropagation();
    document.getElementById(`${navigationId}-${openGroup.id}-trigger`)?.focus();
    setOpenGroup(null);
  }

  return (
    <nav
      ref={ref}
      className={styles.navigation}
      data-direction={direction}
      aria-label={t('navigationLabel')}
      onKeyDown={handleEscape}
    >
      <ul className={styles.items}>
        {menuItems.map((item) => {
          if (!item.children) {
            return (
              <li key={item.id}>
                <Link
                  className={styles.trigger}
                  href={item.href}
                  onClick={navigate}
                  aria-current={isCurrent(item.href) ? 'page' : undefined}
                >
                  {item.label}
                </Link>
              </li>
            );
          }

          const expanded = openGroup?.id === item.id;
          const active =
            pathname === '/bouquets'
              ? item.id === section
              : Boolean(
                  item.activePath &&
                  (pathname === item.activePath || pathname.startsWith(`${item.activePath}/`)),
                );
          const triggerId = `${navigationId}-${item.id}-trigger`;
          const menuId = `${navigationId}-${item.id}-menu`;

          return (
            <li
              key={item.id}
              className={styles.group}
              onPointerEnter={(event) => {
                if (direction === 'horizontal' && event.pointerType === 'mouse' && !expanded) {
                  setOpenGroup({ id: item.id, source: 'hover' });
                }
              }}
              onPointerLeave={(event) => {
                if (
                  event.pointerType === 'mouse' &&
                  expanded &&
                  openGroup.source === 'hover' &&
                  !event.currentTarget.contains(document.activeElement)
                ) {
                  setOpenGroup(null);
                }
              }}
              onBlur={(event) => {
                if (
                  direction === 'horizontal' &&
                  expanded &&
                  !event.currentTarget.contains(event.relatedTarget)
                )
                  setOpenGroup(null);
              }}
            >
              <button
                type="button"
                id={triggerId}
                className={styles.trigger}
                data-active={active || undefined}
                aria-expanded={expanded}
                aria-controls={menuId}
                onClick={() =>
                  setOpenGroup(
                    expanded && openGroup.source === 'click'
                      ? null
                      : { id: item.id, source: 'click' },
                  )
                }
              >
                {item.label}
                <ChevronDown className={styles.chevron} aria-hidden="true" />
              </button>
              <ul id={menuId} className={styles.dropdown} hidden={!expanded}>
                {item.children.map((child) => (
                  <li key={child.id}>
                    {child.href ? (
                      <Link
                        className={styles.dropdownItem}
                        href={child.href}
                        onClick={navigate}
                        aria-current={isCurrent(child.href) ? 'page' : undefined}
                      >
                        {child.label}
                      </Link>
                    ) : (
                      <button
                        type="button"
                        className={styles.dropdownItem}
                        onClick={() => preview(child.label, triggerId)}
                      >
                        {child.label}
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
