import type { Metadata } from "next"

import { BackLink } from "@/components/layout/back-link"
import { Footer } from "@/components/layout/footer"
import { Navbar } from "@/components/layout/navbar"
import { breadcrumbNode, JsonLd } from "@/components/site/json-ld"
import content from "@/data/content"
import { openApiSpec } from "@/lib/api"
import { pageMetadata } from "@/lib/seo"
import { SITE_URL } from "@/lib/site"

// Human-readable docs for the public API, rendered from the same OpenAPI
// description /openapi.json serves (lib/api.ts), so the two never drift. The
// route handlers it documents live beside it under api/v1; this page and
// those handlers share the /api prefix without colliding.

const { name } = content.profile

// The root title template appends the name ("API - Sayeed Joy"), so the tab
// and search title still carry both the name and "API".
export const metadata: Metadata = pageMetadata({
  title: "API",
  description: `Docs for the ${name} API: a public, read-only JSON REST API for blog posts, projects, and the profile, plus Markdown versions of every content page.`,
  path: "/api",
})

type Operation = {
  tags?: string[]
  summary?: string
  description?: string
}

// One section per OpenAPI tag, in the spec's tag order.
function endpointsByTag() {
  const spec = openApiSpec()
  return spec.tags.map((tag) => ({
    ...tag,
    endpoints: Object.entries(spec.paths).flatMap(([path, item]) => {
      const op = (item as { get?: Operation }).get
      return op?.tags?.includes(tag.name) ? [{ path, ...op }] : []
    }),
  }))
}

export default function ApiDocsPage() {
  const groups = endpointsByTag()

  return (
    <>
      <JsonLd
        data={breadcrumbNode([
          ["Home", "/"],
          [`${name} API`, "/api"],
        ])}
      />
      <Navbar />
      <main className="column pt-(--space-page)">
        <BackLink href="/" />

        <header className="mt-8 mb-8">
          <h1 className="text-base leading-5 font-medium text-foreground">
            {name} API
          </h1>
          <p className="mt-2 text-muted-foreground">
            A public, read-only REST API for this site’s blog posts, projects,
            and profile, returned as JSON. No key or sign-up: every endpoint is
            a plain <span className="font-mono">GET</span> that any origin may
            call. Pages are also available as Markdown, for agents and LLMs.
          </p>
          <p className="mt-3 text-muted-foreground">
            The machine-readable description is{" "}
            {/* oxlint-disable-next-line nextjs/no-html-link-for-pages -- a route handler serving a file, not a page; <Link> would try a client-side navigation */}
            <a
              href="/openapi.json"
              className="text-foreground underline underline-offset-4"
            >
              openapi.json
            </a>{" "}
            (OpenAPI 3.1), and{" "}
            {/* oxlint-disable-next-line nextjs/no-html-link-for-pages -- a route handler serving a file, not a page; <Link> would try a client-side navigation */}
            <a
              href="/llms.txt"
              className="text-foreground underline underline-offset-4"
            >
              llms.txt
            </a>{" "}
            maps every page. Errors use RFC 9457 problem details. Base URL:{" "}
            <span className="font-mono text-foreground">{SITE_URL}</span>
          </p>
        </header>

        {groups.map((group) => (
          <section key={group.name} className="mb-10">
            <h2 className="mb-1 text-base leading-5 font-medium text-foreground">
              {group.name === "API" ? "JSON API" : group.name}
            </h2>
            <p className="mb-4 text-muted-foreground">{group.description}</p>
            <ul className="flex flex-col gap-5">
              {group.endpoints.map((endpoint) => (
                <li key={endpoint.path}>
                  <h3 className="font-mono text-sm break-all text-foreground">
                    <span className="text-muted-foreground">GET </span>
                    {endpoint.path.includes("{") ? (
                      endpoint.path
                    ) : (
                      <a
                        href={endpoint.path}
                        className="underline-offset-4 hover:underline"
                      >
                        {endpoint.path}
                      </a>
                    )}
                  </h3>
                  <p className="mt-1 text-muted-foreground">
                    {endpoint.summary}
                    {/* Spec descriptions are Markdown; drop the code ticks. */}
                    {endpoint.description
                      ? `. ${endpoint.description.replaceAll("`", "")}`
                      : "."}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        ))}

        <section className="mb-10">
          <h2 className="mb-3 text-base leading-5 font-medium text-foreground">
            Example
          </h2>
          <pre className="overflow-x-auto rounded-xl border border-dashed border-neutral-200 p-4 font-mono text-xs text-foreground dark:border-neutral-800">
            {`curl ${SITE_URL}/api/v1/posts\ncurl -H "Accept: text/markdown" ${SITE_URL}/`}
          </pre>
        </section>

        <Footer minimal />
      </main>
    </>
  )
}
