import type { Metadata } from "next"

import { ProjectList } from "@/components/content/project-list"
import { Footer } from "@/components/layout/footer"
import { Navbar } from "@/components/layout/navbar"
import { getAllProjects } from "@/lib/project"
import { pageMetadata } from "@/lib/seo"

export const metadata: Metadata = pageMetadata({
  title: "Projects",
  description: "Things I've designed, built, and shipped.",
  path: "/project",
})

export default function ProjectIndexPage() {
  const projects = getAllProjects()

  return (
    <>
      <Navbar />
      <main className="column pt-(--space-page)">
        <header className="mb-8">
          <div className="flex items-baseline justify-between gap-4">
            <h1 className="font-display text-2xl leading-tight font-medium tracking-tight text-foreground sm:text-[1.75rem]">
              Projects
            </h1>
            <span className="text-sm text-muted-foreground tabular-nums">
              <span aria-hidden="true">
                {String(projects.length).padStart(2, "0")}
              </span>
              <span className="sr-only">
                {projects.length} project{projects.length === 1 ? "" : "s"}
              </span>
            </span>
          </div>
          <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
            Things I&apos;ve designed, built, and shipped.
          </p>
        </header>

        <ProjectList projects={projects} />

        <Footer />
      </main>
    </>
  )
}
