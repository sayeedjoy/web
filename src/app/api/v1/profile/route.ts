import { apiJson, profileResource } from "@/lib/api"

// GET /api/v1/profile — see lib/api.ts for the resource shape.
export const dynamic = "force-static"

export function GET() {
  return apiJson(profileResource())
}
