import { describe, expect, it } from 'vitest';
import { menuItemHref, type MenuData, type MenuEntry, type MenuSection } from '@/domains/menu/menu';
import { buildShopNavigation } from './navigation';

function standard(section: MenuSection): MenuEntry {
  return {
    id: 'all-' + section,
    slug: null,
    uk: 'Усі ' + section,
    en: 'All ' + section,
    visible: true,
    isDefault: true,
    aliases: [],
    href: menuItemHref(section),
  };
}
function menu(): MenuData {
  return {
    compositions: [standard('compositions')],
    gifts: [standard('gifts')],
    occasions: [standard('occasions')],
  };
}
const item: MenuEntry = {
  id: 'custom',
  slug: 'spring',
  uk: 'Весна',
  en: 'Spring',
  visible: true,
  isDefault: false,
  aliases: [],
  href: '/bouquets?item=spring',
};

describe('shared menu navigation', () => {
  it('uses direct header links when each section only has its standard item', () => {
    const navigation = buildShopNavigation(menu(), 'uk', (key) => key);
    expect(navigation).toHaveLength(4);
    expect(navigation.map((entry) => ('href' in entry ? entry.href : null))).toEqual([
      '/bouquets',
      '/bouquet-builder',
      '/bouquets?section=gifts',
      '/bouquets?section=occasions',
    ]);
  });
  it('uses a dropdown with the same visible order and localized names as menu data', () => {
    const data = menu();
    data.compositions.push(item);
    const section = buildShopNavigation(data, 'en', (key) => key)[0];
    expect(section?.children?.map((entry) => entry.label)).toEqual(['All compositions', 'Spring']);
    expect(section?.children?.map((entry) => entry.href)).toEqual([
      '/bouquets',
      '/bouquets?item=spring',
    ]);
  });
  it('collapses a section again when the last custom item is hidden', () => {
    const data = menu();
    data.compositions.push({ ...item, visible: false });
    expect(buildShopNavigation(data, 'uk', (key) => key)[0]).toEqual({
      id: 'compositions',
      label: 'compositions',
      href: '/bouquets',
    });
  });
  it('builds catalog links for each section and item', () => {
    expect(menuItemHref('compositions', 'mono')).toBe('/bouquets?item=mono');
    expect(menuItemHref('gifts', 'cards')).toBe('/bouquets?section=gifts&item=cards');
    expect(menuItemHref('occasions', 'birthday')).toBe('/bouquets?section=occasions&item=birthday');
  });
});
