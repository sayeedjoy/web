/**
 * Server-only MDX collection loader, shared by `lib/blog.ts` and
 * `lib/project.ts`.
 *
 * A collection is a folder of `.mdx` files under `content/`. This module owns
 * everything the collections have in common: the directory read, frontmatter
 * parsing, required-field validation (a missing field fails the build), draft
 * filtering, newest-first ordering, and the per-request cache. Each collection
 * supplies only its own metadata shape.
 *
 * Uses Node `fs`, so it must ONLY be imported by Server Components, Server
 * Actions, or route handlers — never from a file marked `"use client"`.
 */
import fs from "fs"
import path from "path"
import { cache } from "react"

import matter from "gray-matter"

export interface Entry<M> {
  metadata: M
  /** filename without the .mdx extension */
  slug: string
  /** raw MDX body (frontmatter stripped) */
  content: string
}

interface BaseOptions<M> {
  /** the folder under content/, e.g. "blog" */
  dir: string
  /** names an entry in build errors, e.g. "Blog post" */
  label: string
  /** string frontmatter fields that must be present and non-empty */
  required: readonly string[]
  /** builds the metadata once required fields and `date` are validated */
  normalize: (data: Record<string, unknown>, date: string) => M
}

/**
 * `extend` computes extra fields from the parsed entry, e.g. reading time. It
 * is required whenever the collection declares extra fields (X has keys), so
 * an entry type can't promise a field nothing fills in.
 */
type CollectionOptions<M, X> = BaseOptions<M> &
  (object extends X
    ? { extend?: (entry: Entry<M>) => X }
    : { extend: (entry: Entry<M>) => X })

export interface Collection<T> {
  /**
   * Every entry, newest first. Drafts are excluded in production builds and
   * included during development so they can be previewed locally.
   *
   * Wrapped in React's `cache()` so the directory read and frontmatter parse
   * run once per request, even though one render reaches it several times
   * (generateStaticParams, generateMetadata, the page, and helpers built on it).
   */
  all: () => T[]
  bySlug: (slug: string) => T | undefined
}

/** YAML parses unquoted ISO dates into Date objects — normalize to yyyy-mm-dd. */
export function toISODate(value: unknown): string | undefined {
  if (value instanceof Date) return value.toISOString().slice(0, 10)
  if (typeof value === "string" && value) return value
  return undefined
}

export function defineCollection<
  M extends { date: string; draft?: boolean },
  X extends object = object,
>({
  dir,
  label,
  required,
  normalize,
  extend,
}: CollectionOptions<M, X>): Collection<Entry<M> & X> {
  const root = path.join(process.cwd(), "content", dir)

  function parse(file: string): Entry<M> & X {
    const slug = file.replace(/\.mdx$/, "")
    const { data, content } = matter(
      fs.readFileSync(path.join(root, file), "utf-8")
    )

    const missing = (field: string) =>
      new Error(
        `${label} "${slug}.mdx" is missing required frontmatter field "${field}".`
      )
    for (const field of required) {
      if (typeof data[field] !== "string" || !data[field]) throw missing(field)
    }
    const date = toISODate(data.date)
    if (!date) throw missing("date")

    const entry: Entry<M> = { metadata: normalize(data, date), slug, content }
    // Without `extend`, X has no keys (see CollectionOptions), so {} is an X.
    return { ...entry, ...(extend ? extend(entry) : ({} as X)) }
  }

  const all = cache((): (Entry<M> & X)[] => {
    if (!fs.existsSync(root)) return []
    return fs
      .readdirSync(root)
      .filter((file) => file.endsWith(".mdx"))
      .map(parse)
      .filter(
        (entry) =>
          process.env.NODE_ENV !== "production" || !entry.metadata.draft
      )
      .sort(
        (a, b) =>
          new Date(b.metadata.date).getTime() -
          new Date(a.metadata.date).getTime()
      )
  })

  return {
    all,
    bySlug: (slug) => all().find((entry) => entry.slug === slug),
  }
}
