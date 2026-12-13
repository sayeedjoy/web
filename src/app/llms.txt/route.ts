import { components } from "@/app/components/catalog"
import content from "@/data/content"
import { getAllPosts } from "@/lib/blog"
import { getAllProjects } from "@/lib/project"
import { PAGES, twinPath } from "@/lib/routes"
import { SITE_URL } from "@/lib/site"

// Served at /llms.txt — a concise, LLM-friendly map of the site.
// Spec: https://llmstxt.org
//
// Static content (server data + MDX), so prerender at build time like rss.xml.
export const dynamic = "force-static"

export function GET() {
  const { profile, education, experience, ventures, achievements, stack } =
    content
  const { name } = profile

  // Section of markdown links; omitted entirely when there are no items.
  const section = (title: string, lines: string[]) =>
    lines.length ? `\n## ${title}\n\n${lines.join("\n")}\n` : ""

  // Short, self-contained statements answer engines can quote verbatim.
  const facts = [
    ...experience.items.map(
      (e) => `- Experience: ${e.role} at ${e.company} (${e.range})`
    ),
    ...education.flatMap((school) =>
      school.positions.map(
        (p) =>
          `- Education: ${p.title}, ${school.companyName} (${p.employmentPeriod.start}–${p.employmentPeriod.end ?? "present"})`
      )
    ),
    ...ventures.map(
      (v) => `- Building: [${v.name}](${v.href}), ${v.description}`
    ),
    ...achievements.map((a) => `- Achievement: ${a.title}`),
    `- Stack: ${stack.map((s) => s.name).join(", ")}`,
    `- Profiles: ${profile.socials.map((s) => `[${s.label}](${s.href})`).join(", ")}`,
  ]

  // Deep links point at the `.md` twins so agents get clean markdown, not HTML.
  const writing = getAllPosts().map(
    (p) =>
      `- [${p.metadata.title}](${SITE_URL}/blog/${p.slug}/index.md): ${p.metadata.description}`
  )
  const projects = getAllProjects().map(
    (p) =>
      `- [${p.metadata.title}](${SITE_URL}/project/${p.slug}/index.md): ${p.metadata.subtitle}`
  )

  // A page's own line, from the page manifest. A page with a twin links to
  // it, the same as the deep links above.
  const pages = PAGES.flatMap((page) =>
    "llms" in page
      ? [
          `- [${page.llms.title}](${SITE_URL}${page.twin ? twinPath(page.path) : page.path}): ${page.llms.summary}`,
        ]
      : []
  )

  const componentDocs = components.map(
    (c) => `- [${c.title}](${SITE_URL}${c.markdownPath}): ${c.description}`
  )

  const body = `# ${name}

> ${profile.summary}
${section(`About ${name}`, facts)}
## Pages

${pages.join("\n")}
${section("Components", componentDocs)}${section("Writing", writing)}${section("Projects", projects)}
## API

- [API docs](${SITE_URL}/api): The ${name} API, a public, read-only JSON REST API. No key needed.
- [OpenAPI description](${SITE_URL}/openapi.json): OpenAPI 3.1 spec for every endpoint.
- [Profile](${SITE_URL}/api/v1/profile): Role, summary, bio, and profile links as JSON.
- [Posts](${SITE_URL}/api/v1/posts): Every blog post as JSON; \`/api/v1/posts/{slug}\` adds the Markdown body.
- [Projects](${SITE_URL}/api/v1/projects): Every project as JSON; \`/api/v1/projects/{slug}\` adds the write-up.
- Markdown: request the home page, a post, or a project with \`Accept: text/markdown\` (or \`?format=md\`) to get Markdown instead of HTML.

## Optional

- [RSS feed](${SITE_URL}/rss.xml)
- [Sitemap](${SITE_URL}/sitemap.xml)
`

  return new Response(body, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=3600, must-revalidate",
    },
  })
}
