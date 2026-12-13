import type { Metadata } from "next"
import Link from "next/link"

import { ArrowUpRight } from "lucide-react"

import { Footer } from "@/components/layout/footer"
import { Navbar } from "@/components/layout/navbar"
import { HoverHighlight } from "@/components/site/hover-highlight"
import { pageMetadata } from "@/lib/seo"

import { components } from "./catalog"

const DESCRIPTION =
  "Open-source UI components I've built, each installable with the shadcn CLI."

export const metadata: Metadata = pageMetadata({
  title: "Components",
  description: DESCRIPTION,
  path: "/components",
})

/**
 * Index of the component doc pages: a name and one line each, linking to the
 * full docs. Rows share the Elsewhere grid's hover surface (HoverHighlight).
 */
export default function ComponentsIndexPage() {
  return (
    <>
      <Navbar />
      <main className="column pt-(--space-page)">
        <header className="mb-6">
          <h1 className="text-base leading-5 font-medium text-foreground">
            Components
          </h1>
          <p className="mt-2 text-muted-foreground">{DESCRIPTION}</p>
        </header>

        {components.length === 0 ? (
          <p className="text-muted-foreground">No components found.</p>
        ) : (
          <HoverHighlight>
            <ul className="flex flex-col gap-1">
              {components.map((component) => (
                <li key={component.path}>
                  <Link
                    href={component.path}
                    data-highlight-item=""
                    className="group -mx-2.5 flex items-start gap-4 rounded-[10px] px-2.5 py-2 text-[15px] leading-6 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                  >
                    <span className="flex min-w-0 flex-col">
                      <span className="text-foreground">{component.title}</span>
                      <span className="text-pretty text-neutral-500 transition-colors duration-150 group-data-highlighted:text-neutral-600 dark:text-neutral-400 dark:group-data-highlighted:text-neutral-300">
                        {component.description}
                      </span>
                    </span>
                    <ArrowUpRight className="mt-1 ml-auto size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </Link>
                </li>
              ))}
            </ul>
          </HoverHighlight>
        )}

        <Footer minimal />
      </main>
    </>
  )
}
