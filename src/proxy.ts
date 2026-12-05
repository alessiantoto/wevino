import { NextRequest, NextResponse } from 'next/server';

/**
 * 🛡️ PROXY (Next.js 16) — rulează DOAR pe /admin/*.
 *
 * Localizarea storefront-ului (/ ↔ /ro, redirect /ro/* → /*) este rezolvată în next.config.ts
 * prin rewrites/redirects, adică fără funcție serverless. Proxy-ul rulează pe Node.js și ar
 * consuma Fluid Active CPU + Function Invocations la fiecare request de pagină (inclusiv
 * prefetch-uri și boți), așa că NU trebuie extins matcher-ul la rute publice.
 *
 * Rol: setează header-ul x-pathname folosit de app/admin/layout.tsx pentru a detecta pagina de login.
 */
export default function proxy(request: NextRequest) {
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-pathname', request.nextUrl.pathname);
  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  matcher: ['/admin/:path*'],
};
