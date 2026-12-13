import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

import { expect, test } from "@playwright/test"

import { PAGES, TWINS, isPage, markdownTwin, twinPath } from "../src/lib/routes"

// The page manifest (src/lib/routes.ts) against the routes on disk. No server
// and no browser: these tests read src/app and call the manifest directly, so
// a page added without registering it fails here, not in an agent's 404.

const APP_DIR = fileURLToPath(new URL("../src/app/", import.meta.url))

/** Every page.tsx under src/app, as a URL path with sample dynamic segments. */
function pageRoutes(): string[] {
  return fs
    .readdirSync(APP_DIR, { recursive: true, encoding: "utf-8" })
    .filter((file) => path.basename(file) === "page.tsx")
    .map((file) => {
      const segments = path
        .dirname(file)
        .split(path.sep)
        .filter((segment) => segment !== "." && !/^\(.*\)$/.test(segment))
        .map((segment) => (/^\[.+\]$/.test(segment) ? "sample" : segment))
      return `/${segments.join("/")}`
    })
}

/** The route.ts that serves a twin source, with `:slug` as `[slug]`. */
function twinRouteFile(source: string): string {
  const dir = source.replace(/:(\w+)/g, "[$1]")
  return path.join(APP_DIR, dir, "route.ts")
}

test.describe("page manifest", () => {
  test("every page route is registered", () => {
    const unregistered = pageRoutes().filter((route) => !isPage(route))
    expect(unregistered).toEqual([])
  })

  test("every registered page has a page route", () => {
    const routes = new Set(pageRoutes())
    const missing = PAGES.map((page) => page.path).filter((p) => !routes.has(p))
    expect(missing).toEqual([])
  })

  test("every twin has an index.md route", () => {
    const missing = TWINS.map((twin) => twin.source).filter(
      (source) => !fs.existsSync(twinRouteFile(source))
    )
    expect(missing).toEqual([])
  })

  test("markdownTwin maps pages to their twins", () => {
    expect(markdownTwin("/")).toBe("/index.md")
    expect(markdownTwin("/blog/a-post")).toBe("/blog/a-post/index.md")
    expect(markdownTwin("/blog/a-post/")).toBe("/blog/a-post/index.md")
    expect(markdownTwin("/project/a-project")).toBe(
      "/project/a-project/index.md"
    )
    expect(markdownTwin("/components/github-contributions-3d")).toBe(
      "/components/github-contributions-3d/index.md"
    )
  })

  test("markdownTwin returns null for pages without a twin", () => {
    for (const path of ["/about", "/blog", "/blog/tag/ai", "/now", "/a/b/c"]) {
      expect(markdownTwin(path), path).toBeNull()
    }
  })

  test("isPage accepts pages and rejects unknown paths", () => {
    for (const path of ["/", "/about", "/about/", "/blog/tag/ai", "/api"]) {
      expect(isPage(path), path).toBe(true)
    }
    for (const path of ["/now", "/blog/tag/ai/x", "/components/nope"]) {
      expect(isPage(path), path).toBe(false)
    }
  })

  test("twinPath puts the home twin at /index.md", () => {
    expect(twinPath("/")).toBe("/index.md")
    expect(twinPath("/about")).toBe("/about/index.md")
  })
})
