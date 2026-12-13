/**
 * Server-only blog data layer.
 *
 * The `content/blog/` collection: its frontmatter schema and typed query
 * helpers. Loading, validation, drafts, and caching live in `lib/collection.ts`.
 * Like `data/content.ts`, this reaches Node `fs` and must ONLY be imported by
 * Server Components, Server Actions, or route handlers — never from a file
 * marked `"use client"`. Blog posts are public by design, but keeping the
 * import discipline avoids accidentally pulling `fs` into a client bundle.
 */
import { defineCollection, toISODate, type Entry } from "./collection"

export interface PostMetadata {
  title: string
  description: string
  /** ISO yyyy-mm-dd publish date */
  date: string
  /** ISO yyyy-mm-dd last-updated date */
  updatedAt?: string
  tags?: string[]
  /** OG image path under /public, e.g. "/blog/foo/cover.png" */
  image?: string
  /** drafts are hidden in production, visible in dev */
  draft?: boolean
}

export interface Post extends Entry<PostMetadata> {
  /** computed reading time in minutes */
  readMinutes: number
}

/** ~200 wpm; always at least 1 minute. */
function readingTime(body: string): number {
  const words = body.trim().split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.ceil(words / 200))
}

const posts = defineCollection({
  dir: "blog",
  label: "Blog post",
  required: ["title", "description"],
  normalize: (data, date): PostMetadata => ({
    title: data.title as string,
    description: data.description as string,
    date,
    updatedAt: toISODate(data.updatedAt),
    tags: Array.isArray(data.tags) ? (data.tags as string[]) : undefined,
    image: typeof data.image === "string" ? data.image : undefined,
    draft: data.draft === true,
  }),
  extend: (post) => ({ readMinutes: readingTime(post.content) }),
})

/** All posts, newest first. Drafts appear only in development. */
export const getAllPosts: () => Post[] = posts.all

export const getPostBySlug: (slug: string) => Post | undefined = posts.bySlug

/** The N most recent posts (for the homepage Writing section). */
export function getRecentPosts(limit = 5): Post[] {
  return getAllPosts().slice(0, limit)
}

/** De-duplicated tags with post counts, sorted by frequency then name. */
export function getAllTags(): { tag: string; count: number }[] {
  const counts = new Map<string, number>()
  for (const post of getAllPosts()) {
    for (const tag of post.metadata.tags ?? []) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1)
    }
  }
  return [...counts.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag))
}

export function getPostsByTag(tag: string): Post[] {
  return getAllPosts().filter((post) => post.metadata.tags?.includes(tag))
}
