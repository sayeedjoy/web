import Link from "next/link"

import { Section } from "@/components/site/section"
import { HoverHighlight } from "@/components/site/hover-highlight"
import content from "@/data/content"

/**
 * "Elsewhere", after the reference site: the site's other pages as a
 * two-column grid, each a name with one line on what's there. One hover
 * surface glides between them (HoverHighlight), and the line under the
 * name brightens a step where it lands.
 */
export function Elsewhere() {
  const { elsewhere } = content
  if (elsewhere.length === 0) return null

  return (
    <Section id="elsewhere" aria-labelledby="elsewhere-heading">
      <HoverHighlight className="flex flex-col gap-2">
        <div className="flex min-h-7 items-center">
          <h2
            id="elsewhere-heading"
            className="text-[15px] font-normal text-neutral-500 dark:text-neutral-400"
          >
            Elsewhere
          </h2>
        </div>
        <ul className="grid grid-cols-1 gap-x-8 gap-y-1 sm:grid-cols-2">
          {elsewhere.map((link) => {
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  data-highlight-item=""
                  className="group -mx-2.5 flex flex-col rounded-[10px] px-2.5 py-2 text-[15px] leading-6 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <span className="text-foreground">{link.label}</span>
                  <span className="text-neutral-500 transition-colors duration-150 group-data-highlighted:text-neutral-600 dark:text-neutral-400 dark:group-data-highlighted:text-neutral-300">
                    {link.description}
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </HoverHighlight>
    </Section>
  )
}
