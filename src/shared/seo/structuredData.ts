import 'server-only';
import { shopBrand } from '@/shared/config/brand';
import { getLocalizedUrls } from './metadata';
import { region } from '@/shared/config/region';

export function floristStructuredData(): Record<string, unknown> | null {
  const urls = getLocalizedUrls('/');
  if (!urls) return null;

  return {
    '@context': 'https://schema.org',
    '@type': 'Florist',
    name: shopBrand.name,
    url: urls[region.defaultLocale],
  };
}
