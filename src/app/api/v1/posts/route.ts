import { apiJson, postSummary } from "@/lib/api"
import { getAllPosts } from "@/lib/blog"

// GET /api/v1/posts — every published post, newest first.
export const dynamic = "force-static"

export function GET() {
  return apiJson({ posts: getAllPosts().map(postSummary) })
}
