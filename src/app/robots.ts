import type { MetadataRoute } from 'next';
import { locales } from '@/shared/config/region';
import { getSiteUrl } from '@/shared/seo/metadata';

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();
  if (!siteUrl) return { rules: { userAgent: '*', disallow: '/' } };

  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/crm', ...locales.map((locale) => `/${locale}/crm`)],
    },
    sitemap: new URL('/sitemap.xml', siteUrl).href,
  };
}
