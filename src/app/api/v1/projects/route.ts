import { apiJson, projectSummary } from "@/lib/api"
import { getAllProjects } from "@/lib/project"

// GET /api/v1/projects — every published project, newest first.
export const dynamic = "force-static"

export function GET() {
  return apiJson({ projects: getAllProjects().map(projectSummary) })
}
