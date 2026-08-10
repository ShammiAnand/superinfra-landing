import type { NextConfig } from "next";

// Vercel already sets Strict-Transport-Security. The rest are ours to set.
// The CSP is deliberately limited to frame-ancestors: a script-src policy on a
// Next.js app needs per-request nonces, which a prerendered static page cannot
// carry, and broken hydration is a worse outcome than the directive's absence.
const securityHeaders = [
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
];

const nextConfig: NextConfig = {
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
