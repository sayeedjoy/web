import { apiJson, apiProblem, postDetail } from "@/lib/api"
import { getAllPosts, getPostBySlug } from "@/lib/blog"

// GET /api/v1/posts/{slug}. Known posts are prerendered; unknown slugs still
// reach the handler (no `dynamicParams = false`) so the client gets a JSON
// problem document rather than Next's HTML 404.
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
    return apiProblem(404, "Not Found", `No post with the slug "${slug}".`)
  }
  return apiJson(postDetail(post))
}
