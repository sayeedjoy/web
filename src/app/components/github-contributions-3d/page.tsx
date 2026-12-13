import type { Metadata } from "next"
import Link from "next/link"
import { ArrowUpRight, ChevronRight } from "lucide-react"

import { CodeBlockCommand } from "@/components/code-block-command"
import { Footer } from "@/components/layout/footer"
import { Navbar } from "@/components/layout/navbar"
import { CopyPageMenu } from "@/components/site/copy-page-menu"
import { breadcrumbNode, JsonLd } from "@/components/site/json-ld"
import { CodeBlock } from "@/components/ui/code-block"
import { contributionLevel } from "@/lib/github-contributions-3d/calendar"
import type { Activity } from "@/lib/github-contributions-3d/types"
import { getCachedContributions } from "@/lib/get-cached-contributions"
import { pageMetadata } from "@/lib/seo"
import { ContributionStrip } from "@/registry/github-contributions-3d/contribution-strip"
import { SITE_URL } from "@/lib/site"

import { ComponentPreview } from "./component-preview"

import {
  ACTIVITY_TYPE,
  DESCRIPTION,
  FEATURES,
  FETCH_OPTIONS,
  FETCH_SIGNATURE,
  LICENSE_POINTS,
  LICENSE_URL,
  MARKDOWN_PATH,
  OTHER_EXPORTS,
  PAGE_PATH,
  PREVIEW_CODE,
  REFERENCES,
  REGISTRY_PATH,
  STRIP_PROPS,
  INSTALLED_PATHS,
  TITLE,
  USAGE,
  installCommands,
} from "./docs"

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PAGE_PATH,
  // Static file in public/, used in place of the site-wide card.
  image: `${PAGE_PATH}/og.png`,
})

/**
 * The code block derives its whole palette from one hex. A zero-saturation
 * accent keeps syntax highlighting on the site's monochrome scale, separated by
 * lightness alone, so it reads correctly in both themes.
 */
const CODE_ACCENT = "#737373"

/** Deterministic fallback dataset used only when the upstream API is unreachable. */
function buildSampleContributions(): Activity[] {
  const days: Activity[] = []
  const end = new Date(2026, 11, 6) // Fixed date for deterministic SSR
  const start = new Date(end)
  start.setDate(end.getDate() - 364)

  for (let i = 0; i < 365; i++) {
    const d = new Date(start)
    d.setDate(start.getDate() + i)
    const wave =
      Math.sin(i * 0.21) * 4 + Math.cos(i * 0.07) * 5 + ((i * 7) % 11)
    const count = i % 5 === 0 ? 0 : Math.max(0, Math.round(wave))
    const yyyy = d.getFullYear()
    const mm = String(d.getMonth() + 1).padStart(2, "0")
    const dd = String(d.getDate()).padStart(2, "0")
    days.push({
      date: `${yyyy}-${mm}-${dd}`,
      count,
      level: contributionLevel(count),
    })
  }
  return days
}

export default async function GitHubContributions3DPage() {
  const fetched = await getCachedContributions("sayeedjoy").catch(() => [])
  const isFallbackData = fetched.length === 0
  const initialData = isFallbackData ? buildSampleContributions() : fetched
  const install = installCommands(SITE_URL)

  return (
    <>
      <JsonLd
        data={breadcrumbNode([
          ["Home", "/"],
          ["Components", "/components"],
          [TITLE, PAGE_PATH],
        ])}
      />
      <Navbar />
      <main className="column pt-(--space-page)">
        <nav aria-label="Breadcrumb">
          <ol className="flex items-center gap-1.5 text-sm whitespace-nowrap text-muted-foreground">
            <li>
              <Link
                href="/"
                className="transition-colors hover:text-foreground"
              >
                Home
              </Link>
            </li>
            {/* Separators sit inside the <li>s: an <ol> may only hold list items. */}
            <li className="flex items-center gap-1.5">
              <ChevronRight className="size-3.5 shrink-0" aria-hidden="true" />
              <Link
                href="/components"
                className="transition-colors hover:text-foreground"
              >
                Components
              </Link>
            </li>
            <li
              aria-current="page"
              className="flex min-w-0 items-center gap-1.5 text-foreground"
            >
              <ChevronRight
                className="size-3.5 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
              <span className="truncate">{TITLE}</span>
            </li>
          </ol>
        </nav>

        <header className="mt-5 mb-8">
          <h1 className="text-3xl font-semibold tracking-tight text-foreground">
            {TITLE}
          </h1>
          <p className="mt-2 text-[15px] leading-relaxed text-pretty text-muted-foreground">
            {DESCRIPTION}
          </p>
          <div className="mt-5 flex justify-end">
            <CopyPageMenu
              markdownPath={MARKDOWN_PATH}
              markdownUrl={`${SITE_URL}${MARKDOWN_PATH}`}
              pageUrl={`${SITE_URL}${PAGE_PATH}`}
              subject="component"
              registryUrl={`${SITE_URL}${REGISTRY_PATH}`}
            />
          </div>
        </header>

        <ComponentPreview
          preview={
            <div className="flex flex-col gap-5">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>@sayeedjoy{isFallbackData ? " (sample data)" : ""}</span>
                <span>click grid to open 3D view</span>
              </div>
              <ContributionStrip
                data={initialData}
                weeks={46}
                theme="neutral"
              />
            </div>
          }
          code={
            <CodeBlock
              filename="components/contribution-strip-demo.tsx"
              code={PREVIEW_CODE}
              accent={CODE_ACCENT}
            />
          }
        />

        <DocSection id="installation" title="Installation">
          <CodeBlockCommand
            {...install}
            show={["pnpm", "npm", "yarn", "bun"]}
          />
          <Prose className="mt-3 mb-0">
            Run the shadcn CLI. It copies the component, the canvas engine and
            the sound assets into{" "}
            {INSTALLED_PATHS.map((path, i) => (
              <span key={path}>
                {i > 0 ? " and " : null}
                <InlineCode>{path}</InlineCode>
              </span>
            ))}
            , and installs <InlineCode>motion</InlineCode>.
          </Prose>
        </DocSection>

        <DocSection id="features" title="Features">
          <ul className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
            {FEATURES.map((feature) => (
              <li key={feature.title}>
                <p className="text-sm font-medium text-foreground">
                  {feature.title}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {feature.description}
                </p>
              </li>
            ))}
          </ul>
        </DocSection>

        <DocSection id="usage" title="Usage">
          {USAGE.map((example) => (
            <div key={example.title} className="mt-8 first:mt-0">
              <SubHeading>{example.title}</SubHeading>
              <Prose>{example.description}</Prose>
              <CodeBlock
                filename={example.filename}
                code={example.code}
                accent={CODE_ACCENT}
              />
            </div>
          ))}
        </DocSection>

        <DocSection id="api-reference" title="API Reference">
          <SubHeading>ContributionStrip</SubHeading>
          <Prose>The component. Pass either data or a username.</Prose>
          <ApiTable rows={STRIP_PROPS} label="Prop" />

          <SubHeading>fetchContributions</SubHeading>
          <Prose>
            Fetches the last year of contributions for a username. Use it on the
            server, or anywhere you want the data yourself.
          </Prose>
          <CodeBlock
            filename="signature"
            language="ts"
            code={FETCH_SIGNATURE}
            accent={CODE_ACCENT}
            showLineNumbers={false}
          />
          <div className="mt-3">
            <ApiTable rows={FETCH_OPTIONS} label="Option" />
          </div>

          <SubHeading>Activity</SubHeading>
          <Prose>One day of contributions, as returned by the API.</Prose>
          <CodeBlock
            filename="types.ts"
            language="ts"
            code={ACTIVITY_TYPE}
            accent={CODE_ACCENT}
            showLineNumbers={false}
          />

          <SubHeading>Other exports</SubHeading>
          <Prose>
            From <InlineCode>@/lib/github-contributions-3d/calendar</InlineCode>{" "}
            and the component files.
          </Prose>
          <dl className="divide-y divide-border rounded-xl border border-border">
            {OTHER_EXPORTS.map((item) => (
              <div
                key={item.name}
                className="flex flex-col gap-1 px-3.5 py-2.5 sm:flex-row sm:gap-4"
              >
                <dt className="shrink-0 font-mono text-xs text-foreground sm:w-56">
                  {item.name}
                </dt>
                <dd className="text-sm text-muted-foreground">{item.desc}</dd>
              </div>
            ))}
          </dl>
        </DocSection>

        <DocSection id="reference" title="Reference">
          <ul className="divide-y divide-border rounded-xl border border-border">
            {REFERENCES.map((ref) => {
              const external = !ref.href.startsWith("/")
              return (
                <li key={ref.label}>
                  <a
                    href={ref.href}
                    {...(external
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : {})}
                    className="group flex items-center gap-3 px-3.5 py-2.5 transition-colors hover:bg-muted/40"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium text-foreground">
                        {ref.label}
                      </span>
                      <span className="block text-sm text-muted-foreground">
                        {ref.desc}
                      </span>
                    </span>
                    <ArrowUpRight
                      className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground"
                      aria-hidden="true"
                    />
                  </a>
                </li>
              )
            })}
          </ul>
        </DocSection>

        <DocSection id="license" title="License and usage">
          <ul className="flex list-disc flex-col gap-2 pl-5 text-sm leading-relaxed text-muted-foreground marker:text-border">
            {LICENSE_POINTS.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
          <Prose className="mt-4 mb-0">
            Read the{" "}
            <a
              href={LICENSE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-foreground underline underline-offset-4 hover:no-underline"
            >
              full MIT license
            </a>
            .
          </Prose>
        </DocSection>

        <Footer minimal />
      </main>
    </>
  )
}

/** A top-level docs section with an anchored heading, shadcn-docs style. */
function DocSection({
  id,
  title,
  children,
}: {
  id: string
  title: string
  children: React.ReactNode
}) {
  return (
    <section id={id} className="scroll-mt-24 pt-14">
      <h2 className="mb-4 text-xl font-semibold tracking-tight text-foreground">
        <a href={`#${id}`} className="hover:underline hover:underline-offset-4">
          {title}
        </a>
      </h2>
      {children}
    </section>
  )
}

function SubHeading({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="mt-8 mb-2 text-base font-medium text-foreground first:mt-0">
      {children}
    </h3>
  )
}

function InlineCode({ children }: { children: React.ReactNode }) {
  return (
    <code className="rounded-sm bg-muted px-1 py-0.5 font-mono text-xs text-foreground">
      {children}
    </code>
  )
}

function Prose({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  return (
    <p
      className={`mb-3 text-sm leading-relaxed text-muted-foreground ${className ?? ""}`}
    >
      {children}
    </p>
  )
}

function ApiTable({
  rows,
  label,
}: {
  rows: readonly { name: string; type: string; def: string; desc: string }[]
  label: string
}) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <table className="w-full border-collapse text-left text-xs">
        <thead>
          <tr className="border-b border-border bg-muted/40 text-[11px] text-muted-foreground">
            <th className="px-3 py-2 font-medium">{label}</th>
            <th className="px-3 py-2 font-medium">Type</th>
            <th className="px-3 py-2 font-medium">Default</th>
            <th className="px-3 py-2 font-medium">Description</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((row) => (
            <tr key={row.name}>
              <td className="px-3 py-2.5 align-top font-mono font-medium text-foreground">
                {row.name}
              </td>
              <td className="px-3 py-2.5 align-top font-mono text-[11px] text-muted-foreground">
                {row.type}
              </td>
              <td className="px-3 py-2.5 align-top font-mono text-[11px] text-muted-foreground">
                {row.def}
              </td>
              <td className="px-3 py-2.5 align-top text-muted-foreground">
                {row.desc}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
