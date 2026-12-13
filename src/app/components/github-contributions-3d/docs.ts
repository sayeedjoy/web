import { convertNpmCommand } from "@/lib/convert-npm-command"
import type { PagePath } from "@/lib/routes"

// Single source of truth for the GitHub Contributions 3D docs. The HTML page
// (page.tsx) and its Markdown twin (index.md/route.ts) both render from this
// module, so "Copy page as Markdown" never drifts from what is on screen.
//
// Plain data only: no server-only imports, so it is safe to import from any
// file. Absolute URLs are built by the callers from SITE_URL.

// Typed as a registered path, so this page can't drift out of the page
// manifest (src/lib/routes.ts) that the sitemap and Markdown routing read.
export const PAGE_PATH: PagePath = "/components/github-contributions-3d"
export const MARKDOWN_PATH = `${PAGE_PATH}/index.md`
export const REGISTRY_PATH = "/r/github-contributions-3d.json"

export const TITLE = "GitHub Contributions 3D"
export const DESCRIPTION =
  "A GitHub contribution graph that lifts off the page into a shaded isometric 3D plinth on click. It draws to a single 2D canvas with no WebGL."

/**
 * The shadcn registry install, per package manager. This is the only install
 * path the docs show: the npm package isn't published yet.
 */
export function installCommands(siteUrl: string) {
  return convertNpmCommand(`npx shadcn@latest add ${siteUrl}${REGISTRY_PATH}`)
}

/** Where the CLI puts the files, for the install note and API reference. */
export const INSTALLED_PATHS = [
  "components/github-contributions-3d/",
  "lib/github-contributions-3d/",
] as const

export const PREVIEW_CODE = `import { ContributionStrip } from "@/components/github-contributions-3d/contribution-strip"

export function ContributionStripDemo() {
  return <ContributionStrip username="sayeedjoy" weeks={46} theme="neutral" />
}`

export const FEATURES = [
  {
    title: "3D on click",
    description:
      "The flat grid lifts into an isometric plinth with per-column height and shading.",
  },
  {
    title: "No WebGL",
    description:
      "Everything draws to one 2D canvas, so there is no Three.js and no GPU context to manage.",
  },
  {
    title: "Light and dark",
    description:
      "Two built-in palettes, or pass your own five-step scale for each mode.",
  },
  {
    title: "Pointer-follow tilt",
    description:
      "The plinth leans toward the cursor, and hovering a column pops it up with its date and count.",
  },
  {
    title: "Sound",
    description:
      "Optional Web Audio cues on open, glint, hover and close, using bundled CC0 samples.",
  },
  {
    title: "Server or client data",
    description:
      "Pass a username to fetch in the browser, or hand it data (or a promise) from the server.",
  },
  {
    title: "Accessible",
    description:
      "The strip is a labelled button, the 3D view is a dialog that closes on Escape, and motion respects reduced-motion settings.",
  },
  {
    title: "You own the source",
    description:
      "The shadcn CLI copies every file into your project, so you can read and change all of it.",
  },
] as const

export const USAGE = [
  {
    title: "Fetch by username",
    description:
      "The simplest setup. The component fetches the last year of contributions in the browser.",
    filename: "components/activity.tsx",
    code: `import { ContributionStrip } from "@/components/github-contributions-3d/contribution-strip"

export function Activity() {
  return <ContributionStrip username="sayeedjoy" theme="github" />
}`,
  },
  {
    title: "Server data",
    description:
      "Fetch on the server so the grid renders with the page and the data can be cached.",
    filename: "app/page.tsx",
    code: `import { ContributionStrip } from "@/components/github-contributions-3d/contribution-strip"
import { fetchContributions } from "@/lib/github-contributions-3d/calendar"

export default async function Page() {
  const data = await fetchContributions("sayeedjoy")
  return <ContributionStrip data={data} weeks={46} theme="neutral" />
}`,
  },
  {
    title: "Streaming with a promise",
    description:
      "data also accepts a promise. The component reads it with React 19's use(), so wrap it in Suspense.",
    filename: "app/page.tsx",
    code: `import { Suspense } from "react"
import {
  ContributionStrip,
  ContributionStripFallback,
} from "@/components/github-contributions-3d/contribution-strip"
import { fetchContributions } from "@/lib/github-contributions-3d/calendar"

export default function Page() {
  const data = fetchContributions("sayeedjoy")
  return (
    <Suspense fallback={<ContributionStripFallback />}>
      <ContributionStrip data={data} />
    </Suspense>
  )
}`,
  },
  {
    title: "Custom colors",
    description:
      "Pass five colors per mode, from empty to busiest. They are used in both the flat and 3D views.",
    filename: "components/activity.tsx",
    code: `<ContributionStrip
  username="sayeedjoy"
  theme={{
    light: ["#f1f5f9", "#bfdbfe", "#60a5fa", "#2563eb", "#1e3a8a"],
    dark: ["#0f172a", "#1e3a8a", "#1d4ed8", "#3b82f6", "#93c5fd"],
  }}
/>`,
  },
] as const

type ApiRow = { name: string; type: string; def: string; desc: string }

export const STRIP_PROPS: ApiRow[] = [
  {
    name: "data",
    type: "Activity[] | Promise<Activity[]>",
    def: "—",
    desc: "Contribution entries. Takes precedence over username.",
  },
  {
    name: "username",
    type: "string",
    def: "—",
    desc: "GitHub username to fetch in the browser when data is omitted.",
  },
  {
    name: "apiUrl",
    type: "string",
    def: "DEFAULT_API_URL",
    desc: "Base URL of the contributions API used with username.",
  },
  {
    name: "weeks",
    type: "number",
    def: "52",
    desc: "Number of trailing weeks shown in both views.",
  },
  {
    name: "theme",
    type: '"neutral" | "github" | { light; dark }',
    def: '"neutral"',
    desc: "Built-in palette, or a custom five-step scale per mode.",
  },
  {
    name: "sound",
    type: "boolean",
    def: "true",
    desc: "Plays Web Audio cues on open, glint, hover and close.",
  },
  {
    name: "hint",
    type: "ReactNode | false",
    def: '"click me…"',
    desc: "Callout in the right margin on desktop. Pass false to hide it.",
  },
  {
    name: "className",
    type: "string",
    def: "—",
    desc: "Extra class on the outer wrapper.",
  },
]

export const FETCH_OPTIONS: ApiRow[] = [
  {
    name: "apiUrl",
    type: "string",
    def: "DEFAULT_API_URL",
    desc: "Base URL of the contributions API.",
  },
  {
    name: "signal",
    type: "AbortSignal",
    def: "—",
    desc: "Cancels the request.",
  },
  {
    name: "fetchImpl",
    type: "typeof fetch",
    def: "fetch",
    desc: "Custom fetch, for example one with caching options.",
  },
]

export const FETCH_SIGNATURE = `fetchContributions(
  username: string,
  options?: FetchContributionsOptions
): Promise<Activity[]>`

export const ACTIVITY_TYPE = `type Activity = {
  date: string // "YYYY-MM-DD"
  count: number // contributions that day
  level: number // 0–4 intensity bucket
}`

export const OTHER_EXPORTS = [
  {
    name: "ContributionStripFallback",
    desc: "Skeleton with the strip's dimensions, for Suspense fallbacks.",
  },
  {
    name: "Contribution3D",
    desc: "The 3D view on its own, for building a custom trigger.",
  },
  {
    name: "THEMES",
    desc: "The built-in neutral and github palettes.",
  },
  {
    name: "contributionLevel(count)",
    desc: "Maps a daily count to a 0–4 level.",
  },
  {
    name: "isValidGitHubUsername(name)",
    desc: "Checks a string against GitHub's username rules.",
  },
  {
    name: "DEFAULT_API_URL, DEFAULT_WEEKS",
    desc: "The defaults the component uses.",
  },
] as const

export const REFERENCES = [
  {
    label: "Source code",
    href: "https://github.com/sayeedjoy/devfolio/tree/main/packages/github-contributions-3d",
    desc: "The package source, tests and build scripts.",
  },
  {
    label: "shadcn registry item",
    href: REGISTRY_PATH,
    desc: "The JSON the shadcn CLI installs from.",
  },
  {
    label: "GitHub Contributions API",
    href: "https://github.com/grubersjoe/github-contributions-api",
    desc: "The default data source behind username and fetchContributions.",
  },
  {
    label: "Kenney Interface Sounds",
    href: "https://kenney.nl/assets/interface-sounds",
    desc: "The CC0 samples used for the sound effects.",
  },
  {
    label: "Motion",
    href: "https://motion.dev",
    desc: "The animation library behind the open and close transitions.",
  },
] as const

export const LICENSE_URL =
  "https://github.com/sayeedjoy/devfolio/blob/main/packages/github-contributions-3d/LICENSE"

export const LICENSE_POINTS = [
  "The component is MIT licensed. You can use, copy, modify and ship it in personal and commercial projects. Keep the copyright notice in copies of the source.",
  "The bundled sound effects are by Kenney and released under CC0. No attribution is required.",
  "Contribution data comes from GitHub through a third-party API by default. Respect GitHub's terms and the API's rate limits, or point apiUrl at your own endpoint.",
  "A link back to this page is appreciated but not required.",
] as const

/** The page as Markdown, for the index.md twin and the Copy page menu. */
export function componentMarkdown(siteUrl: string) {
  const install = installCommands(siteUrl)
  const paths = INSTALLED_PATHS.map((p) => `\`${p}\``).join(" and ")
  const code = (src: string, lang = "tsx") => `\`\`\`${lang}\n${src}\n\`\`\``
  const table = (rows: ApiRow[]) =>
    [
      "| Name | Type | Default | Description |",
      "| --- | --- | --- | --- |",
      ...rows.map(
        (r) =>
          `| \`${r.name}\` | \`${r.type.replaceAll("|", "\\|")}\` | ${r.def === "—" ? "—" : `\`${r.def}\``} | ${r.desc} |`
      ),
    ].join("\n")

  return `# ${TITLE}

> ${DESCRIPTION}

Live demo: ${siteUrl}${PAGE_PATH}

## Installation

${code(install.pnpm, "bash")}

Run the shadcn CLI. It copies the component, the canvas engine and the sound assets into ${paths}, and installs \`motion\`.

## Features

${FEATURES.map((f) => `- **${f.title}.** ${f.description}`).join("\n")}

## Usage

${USAGE.map((u) => `### ${u.title}\n\n${u.description}\n\n${code(u.code)}`).join("\n\n")}

## API Reference

### ContributionStrip

${table(STRIP_PROPS)}

### fetchContributions

${code(FETCH_SIGNATURE, "ts")}

${table(FETCH_OPTIONS)}

### Activity

${code(ACTIVITY_TYPE, "ts")}

### Other exports

From \`@/lib/github-contributions-3d/calendar\` and the component files.

${OTHER_EXPORTS.map((e) => `- \`${e.name}\`: ${e.desc}`).join("\n")}

## Reference

${REFERENCES.map((r) => `- [${r.label}](${r.href.startsWith("/") ? siteUrl + r.href : r.href}): ${r.desc}`).join("\n")}

## License and usage

${LICENSE_POINTS.map((p) => `- ${p}`).join("\n")}

Full license: ${LICENSE_URL}
`
}
