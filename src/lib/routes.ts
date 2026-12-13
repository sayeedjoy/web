import type { MetadataRoute } from "next"

// The site's page manifest: every page route, and which of them have a
// Markdown twin. The proxy (Markdown negotiation and 404s), next.config.ts (the
// twins' canonical Link header), the sitemap, and llms.txt all read it, so a
// new page is registered here once.
//
// Plain data with no runtime imports: proxy.ts and next.config.ts import this
// file, so it must not read fs or import through the `@/` alias.
//
// e2e/routes.spec.ts checks this file against src/app: every page.tsx must
// resolve to a registered page, and every twin must have an index.md route.

type ChangeFrequency = NonNullable<
  MetadataRoute.Sitemap[number]["changeFrequency"]
>

interface Page {
  /** the route, e.g. "/about"; "/" is the home page */
  path: string
  /** sitemap hints */
  changeFrequency: ChangeFrequency
  priority: number
  /** whether the page has a Markdown twin at twinPath(path) */
  twin: boolean
  /**
   * The page's line in llms.txt's "Pages" section. Leave it out for a page
   * llms.txt lists elsewhere: component pages under "Components", /api under
   * "API".
   */
  llms?: { title: string; summary: string }
}

/** Static pages, in sitemap and llms.txt order. */
export const PAGES = [
  {
    path: "/",
    changeFrequency: "monthly",
    priority: 1,
    twin: true,
    llms: {
      title: "Home",
      summary: "Profile, experience, projects, and stack.",
    },
  },
  {
    path: "/about",
    changeFrequency: "monthly",
    priority: 0.8,
    twin: false,
    llms: {
      title: "About",
      summary: "Longer bio, what I do, interests, and links.",
    },
  },
  {
    path: "/blog",
    changeFrequency: "weekly",
    priority: 0.8,
    twin: false,
    llms: { title: "Blog", summary: "Writing on engineering and product." },
  },
  {
    path: "/project",
    changeFrequency: "weekly",
    priority: 0.8,
    twin: false,
    llms: { title: "Projects", summary: "Things I've built." },
  },
  {
    path: "/uses",
    changeFrequency: "monthly",
    priority: 0.6,
    twin: false,
    llms: { title: "Uses", summary: "Hardware, software, and editor setup." },
  },
  {
    path: "/contact",
    changeFrequency: "yearly",
    priority: 0.5,
    twin: false,
    llms: {
      title: "Contact",
      summary: "Email and profile links, plus a message form.",
    },
  },
  {
    path: "/components",
    changeFrequency: "monthly",
    priority: 0.7,
    twin: false,
    llms: {
      title: "Components",
      summary:
        "Open-source UI components, each installable with the shadcn CLI.",
    },
  },
  {
    path: "/components/github-contributions-3d",
    changeFrequency: "monthly",
    priority: 0.8,
    twin: true,
  },
  {
    path: "/skills",
    changeFrequency: "monthly",
    priority: 0.6,
    twin: false,
    llms: {
      title: "Skills",
      summary: "Agent skills I write for Claude Code and Codex.",
    },
  },
  { path: "/api", changeFrequency: "monthly", priority: 0.5, twin: false },
] as const satisfies readonly Page[]

/**
 * A registered static path. A page module that types its own path with this
 * (as component docs.ts files do) fails the type check until it is in PAGES.
 */
export type PagePath = (typeof PAGES)[number]["path"]

/**
 * MDX collections: /<name>/<slug> pages with a twin at /<name>/<slug>/index.md.
 * The sitemap, llms.txt, and the API list their items from src/lib/blog.ts and
 * src/lib/project.ts; this only says the routes exist.
 */
const COLLECTIONS = ["blog", "project"] as const

/** Dynamic pages with no twin. Paths arrive without a trailing slash. */
const HTML_ONLY_PATTERNS = [/^\/blog\/tag\/[^/]+$/]

const COLLECTION_ITEM = new RegExp(`^/(?:${COLLECTIONS.join("|")})/[^/]+$`)

const staticPages = new Map<string, Page>(
  PAGES.map((page) => [page.path, page])
)

/** Where a page's Markdown twin is served. */
export function twinPath(path: string): string {
  return path === "/" ? "/index.md" : `${path}/index.md`
}

function normalize(pathname: string): string {
  return pathname === "/" ? pathname : pathname.replace(/\/$/, "")
}

/**
 * The Markdown twin for a page path, or null when it has none. Any slug in a
 * collection maps, known or not: the twin answers an unknown slug with a
 * Markdown 404.
 */
export function markdownTwin(pathname: string): string | null {
  const path = normalize(pathname)
  if (staticPages.get(path)?.twin) return twinPath(path)
  if (COLLECTION_ITEM.test(path)) return twinPath(path)
  return null
}

/** Whether a path is a page on this site, with or without a twin. */
export function isPage(pathname: string): boolean {
  const path = normalize(pathname)
  return (
    staticPages.has(path) ||
    COLLECTION_ITEM.test(path) ||
    HTML_ONLY_PATTERNS.some((pattern) => pattern.test(path))
  )
}

/**
 * Each twin route and the page it mirrors, as next.config.ts header sources.
 * `:slug` is filled from the matched path.
 */
export const TWINS: readonly { source: string; canonical: string }[] = [
  ...PAGES.filter((page) => page.twin).map((page) => ({
    source: twinPath(page.path),
    canonical: page.path,
  })),
  ...COLLECTIONS.map((name) => ({
    source: `/${name}/:slug/index.md`,
    canonical: `/${name}/:slug`,
  })),
]
