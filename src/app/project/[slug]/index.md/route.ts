import { markdownNotFound, markdownResponse } from "@/lib/markdown"
import { getAllProjects, getProjectBySlug } from "@/lib/project"

// Markdown twin of /project/[slug], served at /project/[slug]/index.md. See the
// blog equivalent and proxy.ts for the content-negotiation entry point, and
// for why unknown slugs reach the handler.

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
    return markdownNotFound()
  }

  const { title, subtitle, date, liveUrl, playStoreUrl, githubUrl } =
    project.metadata
  const links = [
    playStoreUrl && `[Get it on Google Play](${playStoreUrl})`,
    liveUrl && `[Live](${liveUrl})`,
    githubUrl && `[Source](${githubUrl})`,
  ].filter(Boolean)
  const header = [
    `# ${title}`,
    subtitle && `\n> ${subtitle}`,
    `\n_${date}_`,
    links.length && `\n${links.join(" · ")}`,
  ]
    .filter(Boolean)
    .join("\n")

  return markdownResponse(`${header}\n\n${project.content.trim()}\n`)
}
