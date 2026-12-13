import { markdownResponse } from "@/lib/markdown"
import { SITE_URL } from "@/lib/site"

import { componentMarkdown } from "../docs"

// Markdown twin of /components/github-contributions-3d, served at
// /components/github-contributions-3d/index.md. Reachable directly, through
// content negotiation in proxy.ts, and from the page's "Copy page" menu. It
// renders from the same docs module as the HTML page.
//
// Static content, so prerender at build time like the home twin.
export const dynamic = "force-static"

export function GET() {
  return markdownResponse(componentMarkdown(SITE_URL))
}
