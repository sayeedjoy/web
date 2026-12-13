import Image from "next/image"
import Link from "next/link"

import dayjs from "dayjs"
import { ArrowUpRight } from "lucide-react"

import { GooglePlayIcon } from "@/components/icons/custom-icons"
import { HoverHighlight } from "@/components/site/hover-highlight"
import { HoverPreview } from "@/components/site/hover-preview"
import { StackIcon } from "@/components/site/stack-icon"
import type { Project } from "@/lib/project"
import { MY_STACKS } from "@/lib/stackicon"
import { cn } from "@/lib/utils"

/**
 * Shared project listing on /project — app mark, title, date, subtitle, and
 * stack pills, with sliding HoverHighlight surface and desktop HoverPreview.
 */
export function ProjectList({ projects }: { projects: Project[] }) {
  if (projects.length === 0) {
    return (
      <p className="text-muted-foreground">
        No projects yet — check back soon.
      </p>
    )
  }

  return (
    <HoverHighlight>
      <ul className="flex flex-col divide-y divide-hairline">
        {projects.map((project) => {
          const {
            title,
            subtitle,
            date,
            icon,
            iconPlate,
            preview,
            stack,
            playStoreUrl,
          } = project.metadata

          return (
            <li key={project.slug} className="py-1.5 first:pt-0 last:pb-0">
              <HoverPreview src={preview} className="-mx-3">
                <Link
                  href={`/project/${project.slug}`}
                  data-highlight-item=""
                  className="group flex flex-col gap-3 rounded-[14px] px-3 py-3.5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <div className="flex items-start gap-3.5">
                    <span
                      className={cn(
                        "flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xl outline-1 -outline-offset-1 outline-black/8 dark:outline-white/12",
                        iconPlate && "bg-white p-1"
                      )}
                    >
                      {icon ? (
                        <Image
                          src={icon}
                          alt=""
                          width={40}
                          height={40}
                          className={cn(
                            "size-full",
                            iconPlate ? "object-contain" : "object-cover"
                          )}
                        />
                      ) : (
                        <span className="text-sm font-semibold text-muted-foreground">
                          {title.charAt(0)}
                        </span>
                      )}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-[15px] leading-snug font-medium text-foreground">
                          {title}
                        </span>
                        {playStoreUrl && (
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-hairline bg-background px-2 py-0.5 text-[11px] leading-none font-medium text-muted-foreground">
                            <GooglePlayIcon size={11} />
                            <span>Play Store</span>
                          </span>
                        )}
                        <span className="ml-auto shrink-0 text-sm text-muted-foreground tabular-nums">
                          {dayjs(date).format("YYYY")}
                        </span>
                        <ArrowUpRight
                          className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground"
                          aria-hidden="true"
                        />
                      </div>

                      <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-pretty text-muted-foreground">
                        {subtitle}
                      </p>

                      {stack.length > 0 && (
                        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                          {stack.map((name) => (
                            <span
                              key={name}
                              className="inline-flex items-center gap-1.5 rounded-full bg-neutral-100 px-2 py-1 text-xs leading-none text-neutral-700 dark:bg-neutral-900/80 dark:text-neutral-300"
                            >
                              {MY_STACKS[name] && (
                                <StackIcon name={name} size={13} />
                              )}
                              <span>{name}</span>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </Link>
              </HoverPreview>
            </li>
          )
        })}
      </ul>
    </HoverHighlight>
  )
}
