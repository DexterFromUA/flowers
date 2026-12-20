import 'server-only';
import { getLocalizedUrls } from './metadata';
import { region } from '@/shared/config/region';

export function floristStructuredData(): Record<string, unknown> | null {
  const urls = getLocalizedUrls('/');
  if (!urls) return null;

  return {
    '@context': 'https://schema.org',
    '@type': 'Florist',
    name: 'Flowers',
    url: urls[region.defaultLocale],
  };
}
