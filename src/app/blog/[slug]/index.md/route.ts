import { getAllPosts, getPostBySlug } from "@/lib/blog"
import { markdownNotFound, markdownResponse } from "@/lib/markdown"

// Markdown twin of /blog/[slug], served at /blog/[slug]/index.md. Reachable two
// ways: directly, or via content negotiation in proxy.ts (a request to
// /blog/[slug] with `Accept: text/markdown` is rewritten here).
//
// Known posts are prerendered. Unknown slugs still reach the handler (no
// `dynamicParams = false`) so an agent gets a Markdown 404, not Next's HTML
// one. Build tracing ships content/blog with this route, so the runtime read
// works on serverless hosts too.

export function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }))
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params
  const post = getPostBySlug(slug)
  if (!post) {
    return markdownNotFound()
  }

  const { title, description, date, updatedAt, tags } = post.metadata
  const header = [
    `# ${title}`,
    description && `\n> ${description}`,
    `\n_Published ${date}${updatedAt ? ` · Updated ${updatedAt}` : ""}_`,
    tags?.length && `\nTags: ${tags.join(", ")}`,
  ]
    .filter(Boolean)
    .join("\n")

  return markdownResponse(`${header}\n\n${post.content.trim()}\n`)
}
