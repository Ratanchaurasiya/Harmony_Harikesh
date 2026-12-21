import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://www.googletagmanager.com https://www.google-analytics.com`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data: https://fonts.gstatic.com",
  "media-src 'self' blob: https://lmslhpm3dkciwcny.public.blob.vercel-storage.com",
  `connect-src 'self'${isDev ? " ws: wss:" : ""} https://projects.advaityaprojects.com https://lmslhpm3dkciwcny.public.blob.vercel-storage.com https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://stats.g.doubleclick.net https://www.googletagmanager.com`,
  "frame-src 'self' https://www.google.com https://maps.google.com https://www.googletagmanager.com",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join('; ');

// Static export: `npm run build` writes a fully static site to the `out/` folder.
// Note: custom headers (CSP etc.) are not applied in static export; configure them on your web host.
const isStaticExport = !isDev;

const nextConfig: NextConfig = {
  ...(isStaticExport ? { output: "export" as const, trailingSlash: true } : {}),
  poweredByHeader: false,
  compress: true,
  images: {
    // Image Optimization API is unavailable in static export.
    unoptimized: true,
  },
  ...(isStaticExport ? {} : { headers }),
};

async function headers() {
    return [
      {
        // Brand and campaign media change rarely; let browsers and CDNs cache them.
        source: "/media/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }],
      },
      {
        source: "/:path*",
        headers: [
          { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains; preload" },
          { key: "Content-Security-Policy", value: CONTENT_SECURITY_POLICY },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
    ];
}

export default nextConfig;
