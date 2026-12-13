import { API_BASE, apiJson } from "@/lib/api"
import { SITE_URL } from "@/lib/site"

// GET /api/v1 — the API's entry point: where the docs, the OpenAPI
// description, and each collection live, so a client can start here.
export const dynamic = "force-static"

export function GET() {
  return apiJson({
    docs: `${SITE_URL}/api`,
    openapi: `${SITE_URL}/openapi.json`,
    resources: {
      profile: `${SITE_URL}${API_BASE}/profile`,
      posts: `${SITE_URL}${API_BASE}/posts`,
      projects: `${SITE_URL}${API_BASE}/projects`,
    },
  })
}
