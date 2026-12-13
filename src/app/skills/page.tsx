import type { Metadata } from "next"

import { ArrowUpRight } from "lucide-react"

import { Footer } from "@/components/layout/footer"
import { Navbar } from "@/components/layout/navbar"
import { skills, skillsDescription } from "@/data/skills"
import { pageMetadata } from "@/lib/seo"

export const metadata: Metadata = pageMetadata({
  title: "Skills",
  description: skillsDescription,
  path: "/skills",
})

/**
 * The agent skills I write, grouped. Each row is the skill's invocable name in
 * mono over one line on what it does; a skill with a public `href` links out.
 * With none listed, the page says so.
 */
export default function SkillsPage() {
  return (
    <>
      <Navbar />
      <main className="column pt-(--space-page)">
        <header className="mb-6">
          <h1 className="text-base leading-5 font-medium text-foreground">
            Skills
          </h1>
        </header>

        {skills.length === 0 ? (
          <p className="text-muted-foreground">No skills found.</p>
        ) : (
          <div className="flex flex-col gap-10">
            {skills.map((group) => (
              <section
                key={group.title}
                aria-labelledby={`skills-${group.title}`}
              >
                <h2
                  id={`skills-${group.title}`}
                  className="mb-3 text-[15px] font-normal text-neutral-500 dark:text-neutral-400"
                >
                  {group.title}
                </h2>
                <ul className="flex flex-col gap-5">
                  {group.items.map((skill) => (
                    <li key={skill.name} className="text-[15px] leading-6">
                      {skill.href ? (
                        <a
                          href={skill.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group inline-flex items-center gap-1 font-mono text-sm text-foreground transition-colors hover:text-link"
                        >
                          {skill.name}
                          <ArrowUpRight className="size-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </a>
                      ) : (
                        <span className="font-mono text-sm text-foreground">
                          {skill.name}
                        </span>
                      )}
                      <p className="mt-1 text-pretty text-neutral-500 dark:text-neutral-400">
                        {skill.description}
                      </p>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}

        <Footer minimal />
      </main>
    </>
  )
}
