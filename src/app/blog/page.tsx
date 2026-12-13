import type { Metadata } from "next"

import { Footer } from "@/components/layout/footer"
import { Navbar } from "@/components/layout/navbar"
import { PostList } from "@/components/content/post-list"
import { getAllPosts } from "@/lib/blog"
import { pageMetadata } from "@/lib/seo"

export const metadata: Metadata = pageMetadata({
  title: "Blog",
  description: "Writing on engineering, design, and building things.",
  path: "/blog",
})

export default function BlogIndexPage() {
  const posts = getAllPosts()

  return (
    <>
      <Navbar />
      <main className="column pt-(--space-page)">
        <header className="mb-6">
          <h1 className="text-base leading-5 font-medium text-foreground">
            Blog
          </h1>
          <p className="mt-2 text-muted-foreground">
            Writing on engineering, design, and building things.
          </p>
        </header>

        <PostList posts={posts} />

        <Footer minimal />
      </main>
    </>
  )
}
