import { apiProblem } from "@/lib/api"

// Any /api/... path no other route claims: a JSON problem document pointing
// at the docs, instead of Next's HTML 404 page. More specific routes
// (api/v1/...) always win over this catch-all.
export function GET() {
  return apiProblem(
    404,
    "Not Found",
    "No API endpoint at this path. See the docs for the available endpoints."
  )
}
