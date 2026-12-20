import type { MetadataRoute } from 'next';
import { locales } from '@/shared/config/region';
import { getLocalizedUrls } from '@/shared/seo/metadata';

export default function sitemap(): MetadataRoute.Sitemap {
  const urls = getLocalizedUrls('/');
  if (!urls) return [];

  return locales.map((locale) => ({ url: urls[locale], alternates: { languages: urls } }));
}
