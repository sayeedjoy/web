import { SITE_URL } from "@/lib/site"

// Shared plumbing for the Markdown side of the site: the twins at
// <route>/index.md, the content negotiation in src/proxy.ts, and the Markdown
// 404 agents get for unknown paths. No server-only data is read here, so the
// proxy can import it.

/**
 * Whether a request asks for Markdown: `?format=md`, or an Accept header that
 * ranks `text/markdown` at least as high as HTML (RFC 9110 §12.5.1 q-values).
 *
 * Only an explicit `text/markdown` counts — `*\/*` and `text/*` keep browsers
 * and generic clients on HTML. A tie goes to Markdown: a client only lists
 * `text/markdown` on purpose. `text/markdown;q=0` is an explicit refusal.
 */
export function wantsMarkdown(accept: string | null, format?: string | null) {
  if (format === "md") return true
  if (!accept) return false

  // Weight per media range; a range the header doesn't list stays undefined.
  const weights = new Map<string, number>()
  for (const part of accept.split(",")) {
    const [type, ...params] = part.trim().toLowerCase().split(";")
    const qParam = params.map((p) => p.trim()).find((p) => p.startsWith("q="))
    const parsed = qParam ? Number(qParam.slice(2)) : 1
    const q = Number.isFinite(parsed) ? Math.min(Math.max(parsed, 0), 1) : 1
    const range = type.trim()
    weights.set(range, Math.max(weights.get(range) ?? 0, q))
  }

  const markdown = weights.get("text/markdown") ?? 0
  // HTML's weight comes from its most specific listed range (RFC 9110), so an
  // explicit `text/html;q=0` isn't overridden by a `*/*` wildcard.
  const html =
    weights.get("text/html") ?? weights.get("text/*") ?? weights.get("*/*") ?? 0
  return markdown > 0 && markdown >= html
}

/**
 * A Markdown response. Every one carries `Vary: Accept`, set here on the
 * response itself rather than by the proxy: the same URL serves HTML or
 * Markdown, and on Vercel a header the proxy adds to a rewritten response
 * doesn't survive onto the cached twin. Vercel's docs use the same mechanism.
 */
export function markdownResponse(
  body: string,
  {
    status = 200,
    cacheControl = "public, max-age=3600, must-revalidate",
  }: { status?: number; cacheControl?: string } = {}
) {
  return new Response(body, {
    status,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": cacheControl,
      Vary: "Accept",
    },
  })
}

/**
 * The 404 an agent gets when it asks for Markdown at a path that doesn't
 * exist: a real 404 status, a short explanation, and the entry points it can
 * navigate from instead of an HTML error page.
 */
export function markdownNotFound() {
  const body = `# 404: Page not found

There is no page at this address. It may have moved, or the link may be
mistyped. Start from one of these instead:

- [llms.txt](${SITE_URL}/llms.txt): an LLM-friendly map of every page on this site.
- [Home](${SITE_URL}/index.md): the profile, projects, and writing, as Markdown.
- [Sitemap](${SITE_URL}/sitemap.xml): every public URL.
- [API docs](${SITE_URL}/api): the read-only JSON API for posts, projects, and profile.
`
  return markdownResponse(body, { status: 404, cacheControl: "no-store" })
}
