import * as githubContributions3d from "./github-contributions-3d/docs"

// Every component doc page under /components, in display order. The /components
// index and llms.txt read this list. Each entry comes from that page's own docs
// module, so the index never drifts from the page's title and description.
//
// A new component page also needs an entry with `twin: true` in PAGES
// (src/lib/routes.ts), which gives it a sitemap entry and Markdown routing.
// Its docs module types PAGE_PATH as PagePath, so the type check fails until
// that entry exists.

export interface ComponentEntry {
  title: string
  description: string
  /** the doc page, e.g. "/components/github-contributions-3d" */
  path: string
  /** the page's Markdown twin */
  markdownPath: string
}

export const components: ComponentEntry[] = [
  {
    title: githubContributions3d.TITLE,
    description: githubContributions3d.DESCRIPTION,
    path: githubContributions3d.PAGE_PATH,
    markdownPath: githubContributions3d.MARKDOWN_PATH,
  },
]
