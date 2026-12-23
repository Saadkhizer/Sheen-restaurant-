import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/* rev24: security headers, sent with every page and file.
   The policy is an allow-list: the browser refuses any script, frame, form
   target or connection that is not named here. When a new outside service is
   added (map embed, analytics, payment page), add its host to the right line.
   'unsafe-inline' is needed for scripts because the pages are pre-rendered and
   Next.js places small inline scripts in them. 'unsafe-eval' and ws: are only
   for the local dev server. Rollback: delete headers() below. */
const isDev = process.env.NODE_ENV !== "production";
let supabaseOrigin = "";
try {
  supabaseOrigin = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL || "").origin;
} catch {
  /* Demo mode has no Supabase project. */
}
const contentSecurityPolicy = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'" + (isDev ? " 'unsafe-eval'" : ""),
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "media-src 'self'",
  ["connect-src 'self'", supabaseOrigin, isDev ? "ws: wss:" : ""]
    .filter(Boolean)
    .join(" "),
  "frame-src https://www.google.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");
const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];
/* /rev24 */

/** @type {import('next').NextConfig} */
const nextConfig = {
  /* rev24: do not announce the framework in responses */
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  /* /rev24 */
  turbopack: {
    // Next.js infers the workspace root by walking up looking for a
    // lockfile. A stray lockfile in a parent folder (e.g. the user's home
    // directory) makes it pick the wrong root, which breaks file resolution.
    // Pinning this costs nothing and prevents a confusing warning + failure.
    root: __dirname,
  },
  images: {
    // next/image refuses remote hosts that are not listed here — add real
    // image CDN / Supabase storage hostnames per project.
    /* rev24: only the two Foodpanda photo folders the menu uses, not the whole host */
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.deliveryhero.io",
        pathname: "/image/global-menu-service/FP_PK/vendor/wgrb/**",
      },
      {
        protocol: "https",
        hostname: "images.deliveryhero.io",
        pathname: "/image/fd-pk/Products/**",
      },
    ],
    /* /rev24 */
  },
};

export default nextConfig;
