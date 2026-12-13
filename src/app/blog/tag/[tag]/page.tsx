import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { BackLink } from "@/components/layout/back-link"
import { Footer } from "@/components/layout/footer"
import { breadcrumbNode, JsonLd } from "@/components/site/json-ld"
import { Navbar } from "@/components/layout/navbar"
import { PostList } from "@/components/content/post-list"
import { getAllTags, getPostsByTag } from "@/lib/blog"
import { pageMetadata } from "@/lib/seo"

// Pre-render a page for each known tag; unknown tags 404.
export function generateStaticParams() {
  return getAllTags().map(({ tag }) => ({ tag }))
}

export const dynamicParams = false

export async function generateMetadata({
  params,
}: {
  params: Promise<{ tag: string }>
}): Promise<Metadata> {
  // params.tag is already URL-decoded by the App Router — use it as-is and only
  // re-encode when composing a URL.
  const { tag } = await params
  return pageMetadata({
    title: `#${tag}`,
    description: `Posts tagged "${tag}".`,
    path: `/blog/tag/${encodeURIComponent(tag)}`,
  })
}

export default async function TagPage({
  params,
}: {
  params: Promise<{ tag: string }>
}) {
  const { tag } = await params
  const posts = getPostsByTag(tag)
  if (posts.length === 0) notFound()

  return (
    <>
      <JsonLd
        data={breadcrumbNode([
          ["Home", "/"],
          ["Blog", "/blog"],
          [`#${tag}`, `/blog/tag/${encodeURIComponent(tag)}`],
        ])}
      />
      <Navbar />
      <main className="column pt-(--space-page)">
        <BackLink href="/blog" />

        <header className="mt-8 mb-8">
          <h1 className="text-base leading-5 font-medium text-foreground">
            #{tag}
          </h1>
          <p className="mt-2 text-muted-foreground">
            {posts.length} post{posts.length === 1 ? "" : "s"} tagged{" "}
            <span className="font-mono">{tag}</span>.
          </p>
        </header>

        <PostList posts={posts} withDescription />

        <Footer minimal />
      </main>
    </>
  )
}
