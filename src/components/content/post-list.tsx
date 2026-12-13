import Link from "next/link"

import type { Post } from "@/lib/blog"

/**
 * Shared post listing — one title per row. Used by the /blog index and tag
 * archive pages, matching the homepage Writing section. The date and reading
 * time live on the post page.
 *
 * `withDescription` adds each post's one-line description under its title.
 * Tag archives use it: with only a post or two, a list of bare titles left the
 * page with almost no text in its HTML for crawlers and agents to read.
 */
export function PostList({
  posts,
  withDescription = false,
}: {
  posts: Post[]
  withDescription?: boolean
}) {
  if (posts.length === 0) {
    return (
      <p className="text-muted-foreground">No posts yet — check back soon.</p>
    )
  }

  return (
    <ul className="flex flex-col">
      {posts.map((post) => (
        <li key={post.slug}>
          <Link
            href={`/blog/${post.slug}`}
            className="group relative isolate -mx-4 block rounded-xl px-4 py-2.5"
          >
            {/* Hover card: the project cards' dashed surface, faded in behind
                the row. It fills the row's own padding rather than bleeding
                past it, so it never runs under the rows above and below. */}
            <span
              aria-hidden="true"
              className="absolute inset-0 -z-10 rounded-xl border border-dashed border-neutral-200 bg-neutral-100/70 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 dark:border-neutral-800 dark:bg-neutral-900/60"
            />
            {/* The size and leading of the Achievements headlines, the site's
                other list of rows, at medium weight: semibold is too heavy
                across two lines. It runs the full width and only then wraps;
                balancing the lines broke them early and left the row half
                empty. */}
            <span className="block text-[15px] leading-5 font-medium text-foreground transition-colors group-hover:text-link">
              {post.metadata.title}
            </span>
            {withDescription && (
              <span className="mt-1 block text-pretty text-muted-foreground">
                {post.metadata.description}
              </span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  )
}
