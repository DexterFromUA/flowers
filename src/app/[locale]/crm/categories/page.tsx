import { getTranslations } from 'next-intl/server';
import { CategoriesPage } from '@/crm/categories/CategoriesPage';
import { previewShopNavigation } from '@/shop/layout/navigation';

export default async function CategoriesRoute() {
  const [uk, en] = await Promise.all([
    getTranslations({ locale: 'uk', namespace: 'shop.layout.navigation' }),
    getTranslations({ locale: 'en', namespace: 'shop.layout.navigation' }),
  ]);
  const groups = previewShopNavigation.flatMap((item) =>
    'children' in item
      ? [
          {
            id: item.id,
            label: item.label,
            entries: item.children.map((child) => ({
              id: child.id,
              uk: uk(child.label),
              en: en(child.label),
              href: 'href' in child ? child.href : '',
              visible: true,
            })),
          },
        ]
      : [],
  );
  return <CategoriesPage initialGroups={groups} />;
}
