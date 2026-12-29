import createMiddleware from 'next-intl/middleware';
import { NextResponse, type NextRequest } from 'next/server';
import { routing } from '@/shared/i18n/routing';

const localize = createMiddleware(routing);

export default function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const crm = path.match(/^\/(?:(uk|en)\/)?crm(?:\/|$)/);
  const preferredLocale = request.cookies.get('NEXT_LOCALE')?.value;

  if (
    crm &&
    routing.locales.some((locale) => locale === preferredLocale) &&
    crm[1] !== preferredLocale
  ) {
    const url = request.nextUrl.clone();
    url.pathname = '/' + preferredLocale + path.replace(/^\/(?:uk|en)(?=\/)/, '');
    const response = NextResponse.redirect(url);
    response.headers.set('Cache-Control', 'private, no-store');
    return response;
  }

  return localize(request);
}

export const config = {
  matcher: '/((?!api|_next|_vercel|.*\\..*).*)',
};
