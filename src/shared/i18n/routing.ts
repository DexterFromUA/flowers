import { defineRouting } from 'next-intl/routing';
import { locales, region } from '@/shared/config/region';

export const routing = defineRouting({
  locales,
  defaultLocale: region.defaultLocale,
  localePrefix: 'always',
  localeDetection: false,
  alternateLinks: false,
});
