import { createServerClient } from '@supabase/ssr';
import { NextRequest, NextResponse } from 'next/server';

/**
 * 🛡️ PROXY (Next.js 16) — runs ONLY on /admin and /admin/*.
 *
 * Storefront i18n routing (fr/nl/en/de) is handled by next-intl / routing config,
 * keeping public routes free of serverless proxy overhead.
 *
 * Role:
 * 1. Attaches the x-pathname header used by app/admin/layout.tsx to isolate /admin/login.
 * 2. Refreshes the Supabase SSR auth session cookies on admin routes so Server Components
 *    always see up-to-date session state on both http://localhost:3000 and production.
 */
export default async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-pathname', pathname);

  let response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (supabaseUrl && supabaseAnonKey) {
    try {
      const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value }) =>
              request.cookies.set(name, value)
            );
            const updatedHeaders = new Headers(request.headers);
            updatedHeaders.set('x-pathname', pathname);
            response = NextResponse.next({
              request: {
                headers: updatedHeaders,
              },
            });
            cookiesToSet.forEach(({ name, value, options }) =>
              response.cookies.set(name, value, options)
            );
          },
        },
      });

      await supabase.auth.getUser();
    } catch {
      // Preserve x-pathname pass-through even if Supabase session refresh fails transiently
    }
  }

  return response;
}

export const config = {
  matcher: ['/admin', '/admin/:path*'],
};
