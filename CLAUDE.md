# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

`DevFolio` — a personal portfolio and blog, open-sourced as a reusable template. Next.js 16 (App Router) + React 19 + Tailwind v4 + shadcn/ui. Minimal and content-first: a narrow centered column (`max-w-2xl`), light/dark via `next-themes`.

Routes: `/`, `/about`, `/uses`, `/contact`, `/skills`, `/api`, `/blog`, `/blog/[slug]`, `/blog/tag/[tag]`, `/project`, `/project/[slug]`, `/components`, `/components/github-contributions-3d`, plus the machine-readable routes below.

`/components` lists the entries in `src/app/components/catalog.ts`, which llms.txt also reads; each entry pulls its title and description from that component's `docs.ts`. The sitemap gets component pages from the page manifest (`src/lib/routes.ts`) instead. `/skills` reads `src/data/skills.ts` directly; the list is empty for now, so the page shows "No skills found."

## Next.js version warning

This is Next.js **16**, which has breaking changes from the versions in your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing Next-specific code, and heed deprecation notices rather than assuming APIs from memory.

Three vendored skills sit in `.claude/skills/` (mirrored at `.agents/skills/`, pinned by `skills-lock.json` — edit upstream, not the copies):

- `next-best-practices` — topic-scoped Next 16 notes (RSC boundaries, async APIs, metadata, route handlers, caching)
- `vercel-react-best-practices` — one rule per file under `rules/`
- `frontend-design`

## Commands

This project uses **pnpm**. Node `>=20.9`; `.nvmrc` pins 22.

- `pnpm dev` — dev server (Turbopack), pinned to `-H localhost -p 1408`
- `pnpm build` — production build
- `pnpm start` — production server, binds `-H 0.0.0.0 -p ${PORT:-3000}` for deployment
- `pnpm lint` — oxlint (`.oxlintrc.json`, a port of `eslint-config-next`'s core-web-vitals + typescript rules)
- `pnpm typecheck` — `tsc --noEmit`
- `pnpm format` — oxfmt write over `**/*.{ts,tsx}`; `pnpm format:check` to verify
- `pnpm test:e2e` — Playwright (chromium only); `pnpm test:e2e:ui` for the UI runner

Standard verification is `pnpm typecheck && pnpm build`. Off Vercel, the build throws unless `SITE_URL` is set (`cp .env.example .env`; see "Site URL"). The Playwright suite is a thin smoke test (`e2e/`), not broad coverage. It asserts real content (the owner's name, the R2 Manager project), so `src/data/` edits can break it.

Playwright's `webServer` starts `pnpm dev` itself and reuses an already-running one outside CI, so don't hand-start a server first. Single file / single test:

```bash
pnpm exec playwright test e2e/home.spec.ts
pnpm exec playwright test -g "primary navigation"
```

## Content model

Site content is split one file per section under `src/data/`. `src/data/content.ts` composes those slices into a single typed default export and re-exports `src/data/types.ts`, so `@/data/content` stays the one import surface for the app.

`src/app/uses/page.tsx` reads `src/data/uses.ts` directly and passes its data as plain props to the colocated `uses-content.tsx` client component.

Add sections or fields by editing `src/data/*.ts` and `src/data/types.ts` — don't hardcode content in components.

`work.ts` and `experience.ts` are two different shapes of the same work history (detailed multi-position entries vs. a compact list) consumed by different components; updating one does not update the other.

## Server-only boundary

`src/data/content.ts`, `src/lib/blog.ts`, and `src/lib/project.ts` are server-only: import them only from Server Components, Server Actions, or route handlers. Never import them into a `"use client"` file, and never surface their values through `NEXT_PUBLIC_*` env vars or a public API route. `src/lib/blog.ts` and `src/lib/project.ts` use Node `fs`; `src/data/content.ts` keeps the raw dataset out of the client JS bundle.

The email is held to a stricter standard. It is set in `src/data/content.ts` (not `src/data/contact.ts`) and exposed only through `getContactEmail()` in `src/app/actions.ts`, returned to the browser on an explicit user gesture: the `C` hotkey, a copy-email button, link or `/contact` row, the DevTools console's `email()` command, or contact-form submit. Don't put it into props or rendered HTML.

`src/lib/console-greeting.ts` is the one place server content is deliberately passed to the client on every page: `src/app/layout.tsx` spreads its result into the `console-greeting` island, so anything it returns ships in the HTML. The email must stay out of it.

`src/components/contact/contact-form.tsx` (on `/contact`) looks like it posts somewhere but doesn't: it awaits `getContactEmail()` at submit time and hands off to `mailto:`. There is no inbox, endpoint, or secret behind it — keep it that way unless asked.

The public README intentionally no longer documents this boundary, but the code still depends on it.

## MDX content pipeline

Posts live in `content/blog/*.mdx` and `content/project/*.mdx`. `src/lib/blog.ts` and `src/lib/project.ts` read them with `fs` + `gray-matter`, validate frontmatter (a missing `title`, `description`, or `date` throws and fails the build), compute reading time, and wrap the directory read in React `cache()` so a single request parses it once across `generateStaticParams`, `generateMetadata`, and the page. Posts marked `draft: true` are hidden in production and visible in dev.

Rendering happens in `src/components/content/mdx.tsx` via `next-mdx-remote`. Plugin order matters: `src/lib/rehype-mermaid.ts` must run **before** `rehype-pretty-code`, since it lifts ` ```mermaid ` blocks into a custom `<mermaid>` element so Shiki never mangles the diagram source; the client component `src/components/content/mermaid.tsx` renders it.

## Machine-readable surface

The site is built to be consumed by crawlers and agents, not only browsers:

- The home page, blog posts, and projects have a markdown twin at `<route>/index.md` (e.g. `src/app/blog/[slug]/index.md/route.ts`). `/about`, `/uses`, and the `/blog` and `/project` indexes have none.
- `/llms.txt`, `/openapi.json`, `/rss.xml`, `/sitemap.xml`, `/robots.txt`, and `.well-known/{api-catalog,oauth-authorization-server,oauth-protected-resource}`.
- `next.config.ts` advertises the api-catalog and llms.txt through a `Link` header on every response.
- `src/proxy.ts` rewrites requests that want Markdown (`?format=md`, or `Accept` ranking `text/markdown` at least as high as HTML, q-values honored — `wantsMarkdown()` in `src/lib/markdown.ts`) to the page's `index.md` twin, found by `markdownTwin()` in `src/lib/routes.ts`. The matcher covers every extensionless page path outside `/api/` and `/.well-known/`: a Markdown request for a path that has no twin and fails `isPage()` gets a Markdown 404 (`markdownNotFound()`).
- Markdown responses set `Vary: Accept` themselves via `markdownResponse()` — don't rely on the proxy for it: on Vercel a header the proxy adds to a rewritten response doesn't reach the cached twin, and on app pages Next's renderer replaces `Vary` outright, so the HTML variant currently can't carry `Accept`. The twins have no `dynamicParams = false`, so unknown slugs get a Markdown 404 instead of Next's HTML one.
- A public read-only JSON API lives under `/api/v1` (`profile`, `posts`, `posts/{slug}`, `projects`, `projects/{slug}`). Resource shapes, responses, and the OpenAPI 3.1 spec are in `src/lib/api.ts`; `/openapi.json` serves that spec and the `/api` page renders it as docs, so add an endpoint there once. Each resource picks fields explicitly — never add the email. Errors are RFC 9457 `application/problem+json`; `src/app/api/[...path]` turns unknown API paths into one.

`src/lib/routes.ts` is the page manifest: `PAGES` lists every static page with its sitemap hints, its `llms.txt` line, and whether it has a twin. The proxy, the sitemap, `llms.txt`, and the twins' canonical headers in `next.config.ts` all read it. Adding a page means adding one `PAGES` entry. A new content collection needs an `index.md` twin and its name in `COLLECTIONS`, and a dynamic page without a twin goes in `HTML_ONLY_PATTERNS`. The file has no runtime imports, because `next.config.ts` and the proxy import it. `e2e/routes.spec.ts` fails when a `page.tsx` isn't registered or a twin has no route, and a component `docs.ts` types `PAGE_PATH` as `PagePath`, so the type check fails until its page is in `PAGES`.

Page metadata goes through `pageMetadata()` in `src/lib/seo.ts`, never a hand-built `alternates`/`openGraph`: Next replaces those keys whole, so a page that sets its own would drop the root's siteName, locale, fallback OG image and RSS alternate. That fallback is `/og.png`, rendered once at build by `src/app/og.png/route.tsx` from `name`, `role` and `public/og-avatar.jpg` (a JPEG copy of the avatar — Satori can't decode WebP). A page can override it with `pageMetadata({ image })`, as `/components/github-contributions-3d` does with the static `public/components/github-contributions-3d/og.png`. The root layout sets only `twitter.card` on purpose — Next fills each page's card from its openGraph. Structured data comes from `src/components/site/json-ld.tsx` (`personNode()`, `breadcrumbNode()`). A markdown twin's canonical is a `Link` header set in `next.config.ts`, not in the route: config headers override route-handler headers.

## Site URL

`src/lib/site.ts` resolves the canonical origin as `SITE_URL` → Vercel host → localhost, and **throws during a production build** when none resolves, so localhost URLs are never published to crawlers and feeds. It is a plain (non-`NEXT_PUBLIC_`) env var by design.

## Components & conventions

- `src/app/page.tsx` stacks section components inside a `max-w-2xl` centered `<main>`. Sections are Server Components by default.
- Interactivity lives in thin client islands (`theme-provider`, `email-copy-hotkey`, `live-clock`, `hover-preview`, `contact-form`, `contact-channels`, `mermaid`, `uses-content`, `console-greeting`, and a few others). Keep them thin and pass only minimal, non-sensitive props.
- `src/app/about/_components/shader-background.tsx` wraps exactly one shader (`GrainGradient` from `@paper-design/shaders-react`), used only by `capability-cards.tsx`. The single-purpose wrapper is deliberate — it lets the bundler drop every other shader in that package. Importing more shaders directly undoes that. It also freezes `speed` under `prefers-reduced-motion`.
- `src/components/site/hover-preview.tsx` — reusable `<HoverPreview src="/projects/hover/x.webp">` wrapper. Wrap any row and it parks a screenshot in the free page gutter on hover/focus, falling back to a card over the column when neither gutter fits, and rendering nothing on coarse pointers or without a `src`. The card takes each image's own aspect ratio (read on first load, cached per path), so binding a screenshot is just a path — portrait and landscape shots both fit uncropped. Project screenshots live in `public/projects/hover/`; bound from `Venture.preview`, `ExperienceItem.preview`, `ExperienceItemType.preview` (company level only — nesting one per position would open two cards), and the `preview` frontmatter field on project MDX.
- `src/components/site/copy-page-menu.tsx` — reusable "Copy page" split button: copies the page's Markdown twin, links to it, and opens it in ChatGPT / Claude / Cursor. Only use it on a page that has an `index.md` twin. Build `markdownUrl` and `pageUrl` on the server from `SITE_URL` and pass them in. `subject` sets the wording ("Ask about this component"); `registryUrl` adds "Open in v0" for shadcn registry items. Brand icons are in `src/components/icons/ai-icons.tsx` (from thesvg.org).
- `src/components/ui/` — shadcn. Add with `npx shadcn@latest add <name>`. `components.json` uses style `base-nova`, lucide icons, and registers extra registries (`@ncdai`, `@soundcn`, `@kibo-ui`).
- Stack icons: `src/lib/stackicon.ts` maps stack names to React icon components. Inline logos from theSVG live in `src/components/icons/custom-icons.tsx`. `HOME_STACK_GROUPS` selects and orders the home badges. Every entry must be a key of `MY_STACKS`.
- The theme toggle plays a click sound: `src/components/layout/theme-provider.tsx` → `src/lib/sound-engine.ts` (Web Audio, cached decoded buffers) with the sample inlined as a data URI in `src/lib/switch-005.ts`.
- `@/*` resolves inside `src/`. Route-specific components for `/about` and `/uses` live alongside their routes.

## Styling

Colors come from CSS-variable tokens in `src/app/globals.css` (`bg-background`, `text-foreground`, accent tokens). Don't hardcode hex values — both light and dark must read correctly. Fonts are Geist and Geist Mono via `next/font/google`, exposed as `--font-sans` / `--font-mono`.

## Security headers & CSP

`next.config.ts` applies a CSP plus `X-Frame-Options: DENY`, nosniff, Referrer-Policy, and Permissions-Policy to every route. `script-src` relaxes `'unsafe-eval'` only in dev (React/Turbopack need it); production stays stricter, with `connect-src 'self'`, `frame-ancestors 'none'`, and `object-src 'none'`. Adding external scripts, fonts, or network calls requires updating these directives or they will be blocked.

`images.remotePatterns` allows `res.cloudinary.com` for blog covers, and image quality is capped at the optimized default of 75.

## Code style

oxfmt (Prettier-compatible): no semicolons, double quotes, 2-space tabs, 80 cols, `es5` trailing commas, and `endOfLine: "lf"` (this repo is developed on Windows — write LF, don't "fix" line endings), with `sortTailwindcss` ordering classes against `src/app/globals.css` (`.oxfmtrc.json`; `cn` and `cva` are registered as class-bearing functions). Lint suppressions use `// oxlint-disable-next-line <rule> -- reason`; oxlint also honors the older `eslint-disable` comments still in the tree. Match the existing commented, explanatory style in `src/lib/` and the config files.
