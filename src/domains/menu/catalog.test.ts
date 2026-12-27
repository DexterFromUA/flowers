import { describe, expect, it } from 'vitest';
import { createMenuSlug } from './slug';
import { resolveCatalogMenu } from './catalog';
import type { MenuData, MenuEntry } from './menu';
const standard: MenuEntry = {
  id: 'default',
  slug: null,
  uk: 'Усі композиції',
  en: 'All arrangements',
  href: '/bouquets',
  visible: true,
  isDefault: true,
  aliases: [],
};
const item: MenuEntry = {
  id: '2da753cf-5787-4908-b1b2-d5feb03177c2',
  slug: 'vesniani-kompozytsii',
  uk: 'Весняні композиції',
  en: 'Spring arrangements',
  href: '/bouquets?item=vesniani-kompozytsii',
  visible: true,
  isDefault: false,
  aliases: ['old-spring'],
};
const data: MenuData = { compositions: [standard, item], gifts: [], occasions: [] };

describe('menu URL slugs', () => {
  it('creates readable Ukrainian and Latin slugs', () => {
    expect(createMenuSlug('Spring Arrangements')).toBe('spring-arrangements');
    expect(createMenuSlug('Весняні композиції')).toBe('vesniani-kompozytsii');
    expect(createMenuSlug('Київ, півонії та троянди')).toBe('kyiv-pivonii-ta-troiandy');
    expect(createMenuSlug('М’які обійми')).toBe('myaki-obiimy');
    expect(createMenuSlug('Café & Roses')).toBe('cafe-roses');
    expect(createMenuSlug('Їжак і Юлія')).toBe('yizhak-i-yuliia');
    expect(createMenuSlug('💐')).toBe('');
  });
  it('keeps canonical links stable and redirects UUIDs and previous slugs', () => {
    expect(resolveCatalogMenu(data, { item: item.slug! })?.redirectTo).toBeNull();
    expect(resolveCatalogMenu(data, { item: item.id })?.redirectTo).toBe(item.href);
    expect(resolveCatalogMenu(data, { item: 'old-spring' })?.redirectTo).toBe(item.href);
    expect(resolveCatalogMenu(data, { category: item.id, utm_source: 'mail' })?.redirectTo).toBe(
      item.href + '&utm_source=mail',
    );
  });
  it('rejects duplicate identity parameters, unknown and hidden items', () => {
    expect(resolveCatalogMenu(data, { item: ['one', 'two'] })).toBeNull();
    expect(resolveCatalogMenu(data, { item: 'missing' })).toBeNull();
    expect(
      resolveCatalogMenu(
        { ...data, compositions: [standard, { ...item, visible: false }] },
        { item: item.slug! },
      ),
    ).toBeNull();
  });
});
