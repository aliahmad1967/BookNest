import createMiddleware from 'next-intl/middleware';
import { NextResponse, type NextRequest } from 'next/server';

import { isAuthPath, SESSION_COOKIE } from '@/lib/auth/constants';
import { isLocale, routing } from '@/i18n/routing';

const intlMiddleware = createMiddleware(routing);

/**
 * Optimistic gate: sends visitors without a session cookie to the localized
 * sign-in screen. The real authorization check happens in server layouts and
 * the data access layer, never here.
 */
export default function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const segments = pathname.split('/').filter(Boolean);
  const maybeLocale = segments[0];
  const locale = isLocale(maybeLocale) ? maybeLocale : routing.defaultLocale;
  const pathWithoutLocale = isLocale(maybeLocale)
    ? `/${segments.slice(1).join('/')}`
    : pathname || '/';
  const hasSessionCookie = request.cookies.has(SESSION_COOKIE);

  if (!hasSessionCookie && !isAuthPath(pathWithoutLocale)) {
    return NextResponse.redirect(new URL(`/${locale}/sign-in`, request.url));
  }

  return intlMiddleware(request);
}

export const config = {
  // Skip API routes, Next internals, and files with an extension.
  matcher: '/((?!api|trpc|_next|_vercel|.*\\..*).*)',
};
