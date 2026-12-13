import { NextResponse, type NextRequest } from "next/server"

import { markdownNotFound, wantsMarkdown } from "@/lib/markdown"
import { isPage, markdownTwin } from "@/lib/routes"

// Content negotiation for LLM / agent clients: when a request explicitly asks
// for markdown (`Accept: text/markdown` ranked at least as high as HTML, or a
// `?format=md` query), serve that page's markdown representation instead of
// the HTML. Which pages have a twin, and where it lives, comes from the page
// manifest in src/lib/routes.ts. Each twin is also reachable directly.
//
// A Markdown request for a page with no twin still gets the HTML page. Any
// other path the matcher lets through doesn't exist, so it gets a Markdown 404.
//
// `proxy` is Next 16's replacement for the deprecated `middleware` convention.

export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl

  if (
    wantsMarkdown(request.headers.get("accept"), searchParams.get("format"))
  ) {
    const twin = markdownTwin(pathname)
    if (twin) {
      const url = request.nextUrl.clone()
      url.pathname = twin
      url.searchParams.delete("format")
      // The twin sets `Vary: Accept` on its own response (lib/markdown.ts);
      // setting it here too would only duplicate it.
      return NextResponse.rewrite(url)
    }
    if (!isPage(pathname)) return markdownNotFound()
  }

  // The same URL can return HTML or markdown depending on the request, so
  // tell caches to key on Accept. (Next's page renderer currently replaces
  // this with its own Vary on app pages; see the note in CLAUDE.md.)
  const response = NextResponse.next()
  response.headers.set("Vary", "Accept")
  return response
}

export const config = {
  // Every page path, so unknown ones can answer Markdown requests with a
  // Markdown 404. Skipped before the handler runs: Next internals, the JSON
  // API (which has its own JSON 404), /.well-known documents, and any path
  // whose last segment has a file extension (public files, /llms.txt, the
  // index.md twins, feeds).
  matcher: ["/((?!_next/|api/|\\.well-known/|.*\\.\\w+$).*)"],
}
