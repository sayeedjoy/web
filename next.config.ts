import type { NextConfig } from "next"

// The page manifest lists the twins. Relative path: the `@/` alias isn't
// available to the config.
import { TWINS } from "./src/lib/routes"

// React + Turbopack use eval() in dev for debugging features; production never
// does. Only relax script-src for eval when running the dev server.
const isDev = process.env.NODE_ENV !== "production"
const scriptSrc = isDev
  ? "script-src 'self' 'unsafe-inline' 'unsafe-eval'"
  : "script-src 'self' 'unsafe-inline'"

const DISCOVERY_LINKS = [
  '</.well-known/api-catalog>; rel="api-catalog"',
  '</llms.txt>; rel="describedby"; type="text/markdown"',
].join(", ")

// Security headers applied to every route. CSP is intentionally permissive for
// inline styles (Next injects them) but blocks framing and object embeds.
const securityHeaders = [
  {
    // Advertise machine-readable discovery entry points to agents/crawlers on
    // every response: the API catalog (RFC 9727) and the llms.txt site map.
    key: "Link",
    value: DISCOVERY_LINKS,
  },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      // Next.js requires inline styles; scripts allow inline for hydration bootstrap.
      scriptSrc,
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob:",
      "font-src 'self' data:",
      "connect-src 'self'",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "object-src 'none'",
    ].join("; "),
  },
]

const nextConfig: NextConfig = {
  experimental: {
    agentUpgrade: "latest",
  },
  images: {
    // Blog cover images may be hosted on Cloudinary (see post frontmatter).
    // next/image optimizes them and serves from /_next/image (same origin),
    // so the CSP's `img-src 'self'` still covers what the browser loads.
    remotePatterns: [{ protocol: "https", hostname: "res.cloudinary.com" }],
    // Keep every generated variant on the measured size/quality budget.
    qualities: [75],
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Same-key headers don't merge — the last matching rule wins, and config
      // headers also override ones a route handler sets — so each twin repeats
      // the discovery links alongside its canonical.
      // Each Markdown twin points at the HTML page it mirrors, so search
      // engines treat the twin as an alternate rather than duplicate content.
      ...TWINS.map(({ source, canonical }) => ({
        source,
        headers: [
          {
            key: "Link",
            value: `${DISCOVERY_LINKS}, <${canonical}>; rel="canonical"`,
          },
        ],
      })),
    ]
  },
}

export default nextConfig
