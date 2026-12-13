import Image from "next/image"
import Link from "next/link"

import { ArrowRight, ArrowUpRight } from "lucide-react"

import { Section } from "@/components/site/section"
import { HoverHighlight } from "@/components/site/hover-highlight"
import { Leader } from "@/components/home/leader"
import {
  PointerPreview,
  type PreviewItem,
} from "@/components/home/pointer-preview"
import type { Venture } from "@/data/content"
import content from "@/data/content"
import { cn } from "@/lib/utils"

/* The 18px app-icon mark at the start of a row: soft corners at about two
   fifths of its size and a faint 1px edge drawn over the image, so a black
   icon still has a shape on a dark page and a white one on a light page. */
function Mark({ venture }: { venture: Venture }) {
  if (!venture.icon) {
    return (
      <span
        aria-hidden="true"
        className="inline-flex size-[18px] shrink-0 items-center justify-center rounded-[7px] bg-neutral-200 text-[10px] leading-none font-medium text-foreground dark:bg-neutral-800"
      >
        {venture.name.charAt(0)}
      </span>
    )
  }
  return (
    <Image
      src={venture.icon}
      alt=""
      width={18}
      height={18}
      className={cn(
        "block size-[18px] shrink-0 rounded-[7px] object-cover outline-1 -outline-offset-1 outline-black/7.5 dark:outline-white/10",
        venture.iconPlate && "bg-white object-contain p-px"
      )}
    />
  )
}

/* "factdrop.org", "github.com/sayeedjoy/portbaba". */
function domainOf(href: string) {
  const url = new URL(href)
  const path =
    url.hostname === "github.com" ? url.pathname.replace(/\/+$/, "") : ""
  return url.hostname.replace(/^www\./, "") + path
}

/* The arrow a highlighted row opens at its end. At rest the slot takes no
   room, so the years sit flush with the column's edge; on highlight it
   eases open to 14px and the year steps aside. ↗ rises in from below-left
   for another site, → slides in from the left for a page here, both out of
   a faint blur, and a press pushes it a step further on. */
function RowArrow({ external }: { external: boolean }) {
  const Icon = external ? ArrowUpRight : ArrowRight
  return (
    <span
      aria-hidden="true"
      className="-ml-2 inline-flex w-0 shrink-0 justify-end self-center overflow-visible transition-[width,margin] duration-200 ease-(--ease-emphasized) group-data-highlighted:ml-0 group-data-highlighted:w-3.5"
    >
      <span className="pointer-events-none inline-flex shrink-0 text-neutral-600 dark:text-neutral-300">
        <Icon
          strokeWidth={2}
          className={cn(
            "size-3.5 opacity-0 blur-[2px] transition-[translate,opacity,filter] duration-200 ease-(--ease-emphasized) group-data-highlighted:translate-0 group-data-highlighted:opacity-100 group-data-highlighted:blur-none",
            external
              ? "-translate-x-1 translate-y-1 group-data-highlighted:group-active:translate-x-0.5 group-data-highlighted:group-active:-translate-y-0.5"
              : "-translate-x-1.5 group-data-highlighted:group-active:translate-x-0.5"
          )}
        />
      </span>
    </span>
  )
}

/* One project: its mark, the name, its line, dots to the year. On a wide
   screen the line follows the name and wraps when long (never cut); on a
   phone it wraps in full under the name. The name's link stretches over
   the whole row (`.row-link`), so the row is one target. */
function ProjectRow({ venture }: { venture: Venture }) {
  // Prefer the internal project page; fall back to the live site.
  const external = !venture.slug
  const link = external ? (
    <a
      href={venture.href}
      target="_blank"
      rel="noopener noreferrer"
      className="row-link"
    >
      {venture.name}
    </a>
  ) : (
    <Link href={`/project/${venture.slug}`} className="row-link">
      {venture.name}
    </Link>
  )

  return (
    <li
      data-highlight-item=""
      className="row group relative -mx-2.5 rounded-[14px] px-2.5 py-1.5 [@media(hover:none)]:flex [@media(hover:none)]:min-h-11 [@media(hover:none)]:flex-col [@media(hover:none)]:justify-center [@media(hover:none)]:py-2"
    >
      <div
        data-preview={venture.name}
        className="flex min-w-0 flex-wrap items-baseline gap-x-2 text-[15px] leading-5 sm:flex-nowrap"
      >
        <span className="flex h-5 shrink-0 items-center self-start">
          <Mark venture={venture} />
        </span>
        <span className="inline-flex min-w-0 shrink-0 items-center font-medium text-foreground">
          <span className="min-w-0 truncate">{link}</span>
        </span>
        <span className="order-last min-w-0 basis-full pl-[26px] text-pretty text-neutral-500 first-letter:uppercase sm:order-none sm:basis-auto sm:truncate sm:pl-0 dark:text-neutral-400">
          {venture.description}
        </span>
        <Leader />
        <span className="shrink-0 text-[15px] text-neutral-500 tabular-nums transition-colors duration-150 group-data-highlighted:text-neutral-700 dark:text-neutral-400 dark:group-data-highlighted:text-neutral-200">
          {venture.year}
        </span>
        <RowArrow external={external} />
      </div>
    </li>
  )
}

export function Ventures() {
  const { ventures } = content
  if (ventures.length === 0) return null

  /* The card that follows the pointer: the site's screenshot, then its
     mark, name and domain, and its line in full. */
  const shots: PreviewItem[] = ventures.flatMap((venture) =>
    venture.preview
      ? [
          {
            key: venture.name,
            src: venture.preview,
            caption: (
              <>
                <span className="flex min-w-0 items-center gap-2">
                  <Mark venture={venture} />
                  <span className="shrink-0 font-medium text-foreground">
                    {venture.name}
                  </span>
                  <span className="ml-auto min-w-0 truncate text-xs text-neutral-400 dark:text-neutral-500">
                    {domainOf(venture.href)}
                  </span>
                </span>
                <span className="mt-1.5 block text-pretty first-letter:uppercase">
                  {venture.description}
                </span>
              </>
            ),
          },
        ]
      : []
  )

  return (
    <Section id="projects" aria-labelledby="projects-heading">
      <HoverHighlight className="flex flex-col gap-2">
        <div className="flex min-h-7 items-center justify-between gap-4">
          <h2
            id="projects-heading"
            className="text-[15px] font-normal text-neutral-500 dark:text-neutral-400"
          >
            Projects
          </h2>
          {/* Padded for the eye; a reader hears "5 projects". */}
          <span className="text-[15px] text-neutral-500 tabular-nums dark:text-neutral-400">
            <span aria-hidden="true">
              {String(ventures.length).padStart(2, "0")}
            </span>
            <span className="sr-only">{ventures.length} projects</span>
          </span>
        </div>
        <PointerPreview items={shots}>
          <ul aria-label="Projects" className="flex flex-col">
            {ventures.map((venture) => (
              <ProjectRow key={venture.name} venture={venture} />
            ))}
          </ul>
        </PointerPreview>
      </HoverHighlight>
    </Section>
  )
}
