import type { NextConfig } from "next";
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

const nextConfig: NextConfig = {
  // Image Optimization
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'media.wevino.be',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'ftnzhlngqsnwrjkakvci.supabase.co',
      },
    ],
    // Ultra-optimized sizes for Vercel Free Plan (Strict limit: 5K transforms, 4h CPU)
    // Only 2 device breakpoints (mobile & desktop) and 2 component thumbnail sizes
    deviceSizes: [640, 1200],
    imageSizes: [96, 256],
    // WebP only: AVIF takes 5x more CPU time to compute on Serverless!
    formats: ['image/webp'],
    // Cache versioned assets for 1 year
    minimumCacheTTL: 31536000,
    unoptimized: true, // Direct serving to preserve 100% of Vercel Transformation quota
  },

  // Performance & Security
  compress: true,
  poweredByHeader: false, // Hide "X-Powered-By: Next.js"
  
  // SWC & Turbopack Optimizations - Keep dev memory lean & avoid corrupting persistent dev cache
  experimental: {
    staticGenerationMaxConcurrency: 8,
    staticGenerationMinPagesPerWorker: 200,
    serverActions: {
      bodySizeLimit: '10mb',
    },
    optimizePackageImports: [
      'lucide-react',
      'framer-motion',
      'date-fns',
      'recharts',
      '@tiptap/react',
      '@tiptap/starter-kit',
      '@base-ui/react',
      '@react-email/components',
    ],
    turbopackFileSystemCacheForDev: false,
  },

  // Exclude dev-only / unreferenced heavy packages from Vercel Serverless Function traces
  outputFileTracingExcludes: {
    '/*': [
      './node_modules/@swc/core*/**/*',
      './node_modules/@next/swc*/**/*',
      './node_modules/typescript/**/*',
      './node_modules/@ts-morph/**/*',
      './node_modules/prettier/**/*',
      './node_modules/eslint*/**/*',
      './node_modules/pg/**/*',
      './node_modules/three/**/*',
      './node_modules/stats-gl/**/*',
      './node_modules/three-stdlib/**/*',
      './node_modules/@mediapipe/**/*',
      './node_modules/hls.js/**/*',
      './node_modules/googleapis/**/*',
    ],
  },

  // ── Localizare fără funcție serverless (FR default, NL/EN/DE prefixate) ─────────
  // Default locale este 'fr' (localePrefix: 'as-needed'), deci URL-urile FR nu au prefix (/shop),
  // iar /nl/*, /en/* și /de/* rezolvă direct către [locale]. Rewrites/redirects din config sunt rezolvate
  // direct la nivel de routing Vercel (CDN), fără nicio funcție Node.js în proxy.ts (admin-only).
  redirects: async () => [
    // Legacy Webnode (old www.wevino.be sitemap) -> New App Routes (single-hop permanent redirects)
    { source: '/wijnlijst', destination: '/nl/shop', permanent: true },
    { source: '/nl/wijnlijst', destination: '/nl/shop', permanent: true },
    { source: '/liste-des-vins', destination: '/shop', permanent: true },
    { source: '/fr/liste-des-vins', destination: '/shop', permanent: true },
    { source: '/winelist', destination: '/en/shop', permanent: true },
    { source: '/wine-list', destination: '/en/shop', permanent: true },
    { source: '/en/winelist', destination: '/en/shop', permanent: true },
    { source: '/en/wine-list', destination: '/en/shop', permanent: true },
    { source: '/weinkarte', destination: '/de/shop', permanent: true },
    { source: '/de/weinkarte', destination: '/de/shop', permanent: true },

    { source: '/over-ons', destination: '/nl/about', permanent: true },
    { source: '/nl/over-ons', destination: '/nl/about', permanent: true },
    { source: '/fr/over-ons', destination: '/about', permanent: true },
    { source: '/fr/a-propos', destination: '/about', permanent: true },
    { source: '/a-propos', destination: '/about', permanent: true },
    { source: '/en/over-ons', destination: '/en/about', permanent: true },
    { source: '/en/about-us', destination: '/en/about', permanent: true },

    { source: '/verkoopsvoorwaarden', destination: '/nl/termeni-si-conditii', permanent: true },
    { source: '/nl/verkoopsvoorwaarden', destination: '/nl/termeni-si-conditii', permanent: true },
    { source: '/conditions-de-vente', destination: '/termeni-si-conditii', permanent: true },
    { source: '/fr/conditions-de-vente', destination: '/termeni-si-conditii', permanent: true },
    { source: '/en/verkoopsvoorwaarden', destination: '/en/termeni-si-conditii', permanent: true },
    { source: '/en/terms', destination: '/en/termeni-si-conditii', permanent: true },
    { source: '/terms', destination: '/en/termeni-si-conditii', permanent: true },
    { source: '/conditions-generales', destination: '/termeni-si-conditii', permanent: true },

    // Renamed wine slug redirect (Sous Roche Dumay -> Sur le Sentier du Clou 2024)
    {
      source: '/product/francoise-et-denis-clair-saint-aubin-1er-cru-sous-roche-dumay-2024-saint-aubin',
      destination: '/product/francoise-et-denis-clair-saint-aubin-1er-cru-sur-le-sentier-du-clou-2024-saint-aubin',
      permanent: true,
    },
    {
      source: '/:locale(nl|en|de)/product/francoise-et-denis-clair-saint-aubin-1er-cru-sous-roche-dumay-2024-saint-aubin',
      destination: '/:locale/product/francoise-et-denis-clair-saint-aubin-1er-cru-sur-le-sentier-du-clou-2024-saint-aubin',
      permanent: true,
    },

    // Legacy /ro and prefixed /fr default-locale cleanup
    { source: '/ro/admin/:path*', destination: '/admin/:path*', permanent: true },
    { source: '/ro', destination: '/', permanent: true },
    { source: '/ro/:path*', destination: '/:path*', permanent: true },
    { source: '/fr/admin/:path*', destination: '/admin/:path*', permanent: true },
    { source: '/fr', destination: '/', permanent: true },
    { source: '/fr/:path*', destination: '/:path*', permanent: true },
  ],
  rewrites: async () => ({
    beforeFiles: [
      { source: '/', destination: '/fr' },
      {
        // Tot ce nu e deja /fr, /nl, /en, /de, /admin, /api, /auth, /_next sau fișier static (conține punct)
        source: '/:path((?!fr(?:/|$)|nl(?:/|$)|en(?:/|$)|de(?:/|$)|admin(?:/|$)|api(?:/|$)|auth(?:/|$)|_next(?:/|$)|.*\\.).+)',
        destination: '/fr/:path',
      },
    ],
    afterFiles: [],
    fallback: [],
  }),

  // Security Headers
  headers: async () => {
    return [
      {
        source: '/:path*',
        headers: [
          // Prevent MIME type sniffing
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          // Prevent clickjacking
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          // Enable XSS protection
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
          // Referrer policy
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          // Permissions policy - restrict sensitive features
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(self)',
          },
          // Content Security Policy to protect against XSS and injection
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-eval' 'unsafe-inline' https://js.stripe.com https://maps.googleapis.com https://www.googletagmanager.com https://widget.packeta.com https://backup.widget.packeta.com https://*.packeta.com",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "img-src 'self' blob: data: https://media.wevino.be https://images.unsplash.com https://ftnzhlngqsnwrjkakvci.supabase.co https://maps.gstatic.com https://maps.googleapis.com https://*.stripe.com https://flagcdn.com",
              "media-src 'self' https://media.wevino.be https://ftnzhlngqsnwrjkakvci.supabase.co",
              "font-src 'self' https://fonts.gstatic.com",
              "connect-src 'self' https://media.wevino.be https://ftnzhlngqsnwrjkakvci.supabase.co https://api.stripe.com https://r.stripe.com https://maps.googleapis.com https://www.google-analytics.com https://*.google-analytics.com https://ipapi.co https://www.zasilkovna.cz https://*.packeta.com",
              "frame-src 'self' https://js.stripe.com https://hooks.stripe.com https://widget.packeta.com https://backup.widget.packeta.com https://*.packeta.com",
              "object-src 'none'",
              "base-uri 'self'",
              "form-action 'self'",
              "frame-ancestors 'none'",
              "upgrade-insecure-requests",
            ].join('; '),
          },
          // Force HTTPS (only for production)
          ...(process.env.NODE_ENV === 'production'
            ? [
                {
                  key: 'Strict-Transport-Security',
                  value: 'max-age=31536000; includeSubDomains',
                },
              ]
            : []),
        ],
      },
      // Performance caching headers (vitals) - Only applied in production
      ...(process.env.NODE_ENV === 'production' 
        ? [
            // Cache optimized images (/_next/image) for 1 year
            {
              source: '/_next/image',
              headers: [
                {
                  key: 'Cache-Control',
                  value: 'public, max-age=31536000, immutable',
                },
              ],
            },
            // Cache static assets (JS/CSS chunks) for 1 year
            {
              source: '/_next/static/:path*',
              headers: [
                {
                  key: 'Cache-Control',
                  value: 'public, max-age=31536000, immutable',
                },
              ],
            },
            // Cache font files for 1 year
            {
              source: '/fonts/:path*',
              headers: [
                {
                  key: 'Cache-Control',
                  value: 'public, max-age=31536000, immutable',
                },
              ],
            },
            // Cache public static images for 30 days (with stale-while-revalidate)
            {
              source: '/images/:path*',
              headers: [
                {
                  key: 'Cache-Control',
                  value: 'public, max-age=2592000, stale-while-revalidate=86400',
                },
              ],
            },
          ] 
        : []),
    ];
  },
};

export default withNextIntl(nextConfig);
