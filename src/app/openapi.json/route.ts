import { openApiSpec } from "@/lib/api"

// Machine-readable OpenAPI 3.1 description of this site's agent-facing,
// non-UI endpoints: the JSON API, markdown twins, llms.txt, feeds. Linked from
// /.well-known/api-catalog (RFC 9727). Served at /openapi.json; the spec itself
// lives in lib/api.ts, which the /api docs page renders too.
//
// Static document, so prerender at build time like rss.xml.
export const dynamic = "force-static"

export function GET() {
  return new Response(JSON.stringify(openApiSpec(), null, 2), {
    headers: {
      "Content-Type": "application/openapi+json; charset=utf-8",
      "Cache-Control": "public, max-age=3600, must-revalidate",
      "Access-Control-Allow-Origin": "*",
    },
  })
}
