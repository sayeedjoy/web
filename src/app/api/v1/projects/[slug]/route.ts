import { apiJson, apiProblem, projectDetail } from "@/lib/api"
import { getAllProjects, getProjectBySlug } from "@/lib/project"

// GET /api/v1/projects/{slug}. See posts/[slug] for why unknown slugs reach
// the handler.
export function generateStaticParams() {
  return getAllProjects().map((project) => ({ slug: project.slug }))
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params
  const project = getProjectBySlug(slug)
  if (!project) {
    return apiProblem(404, "Not Found", `No project with the slug "${slug}".`)
  }
  return apiJson(projectDetail(project))
}
