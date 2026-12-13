"use client"

import * as React from "react"
import { AnimatePresence, motion } from "motion/react"
import { ChevronDown, Code, Infinity as InfinityIcon } from "lucide-react"

export type TimelinePosition = {
  id: string
  title: string
  type?: string
  start: string
  /** null for a current role */
  end: string | null
  duration?: string
  bullets: string[]
}

export type TimelineCompany = {
  id: string
  name: string
  url?: string
  logo?: string
  location?: string
  positions: TimelinePosition[]
}

const EASE = [0.22, 1, 0.36, 1] as const

/**
 * Work history as a timeline: company row (24px round logo, 20px display
 * name, location on the right), then a rail that runs down the role tiles and
 * ends in a curl. Each role row toggles its bullet points; the first role
 * starts open. Content arrives as plain props from the server Experience
 * section.
 */
export function ExperienceTimeline({
  companies,
}: {
  companies: TimelineCompany[]
}) {
  const [open, setOpen] = React.useState<Set<string>>(() => {
    const first = companies[0]?.positions[0]?.id
    return new Set(first ? [first] : [])
  })

  const toggle = (id: string) =>
    setOpen((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  return (
    <div className="flex flex-col gap-[25px]">
      {companies.map((company) => {
        const current = company.positions.some((p) => p.end === null)
        const location = company.location ? (
          <>
            {company.location}
            {current ? (
              <span
                aria-hidden
                className="relative ml-2.5 inline-block size-2.5"
              >
                <span className="absolute -inset-1 animate-ping rounded-full bg-foreground/10 motion-reduce:hidden" />
                <span className="absolute -inset-1 rounded-full bg-foreground/10" />
                <span className="absolute inset-[2px] rounded-full bg-foreground" />
              </span>
            ) : null}
          </>
        ) : null

        return (
          <section key={company.id} className="w-full">
            {/* Company row */}
            <div className="flex items-center gap-3">
              <CompanyLink url={company.url} className="shrink-0">
                {company.logo ? (
                  // eslint-disable-next-line @next/next/no-img-element -- 24px mark
                  <img
                    src={company.logo}
                    alt=""
                    width={24}
                    height={24}
                    draggable={false}
                    className="size-6 rounded-full object-cover transition-opacity hover:opacity-70"
                  />
                ) : (
                  <span className="flex size-6 items-center justify-center rounded-full bg-neutral-100 text-xs text-neutral-500 tabular-nums dark:bg-neutral-900 dark:text-neutral-400">
                    {company.name.charAt(0)}
                  </span>
                )}
              </CompanyLink>
              <div className="flex h-6 min-w-0 flex-1 items-center justify-between gap-3">
                <h3 className="truncate font-display text-[20px] leading-6">
                  <CompanyLink
                    url={company.url}
                    className="transition-opacity hover:opacity-70"
                  >
                    {company.name}
                  </CompanyLink>
                </h3>
                {location ? (
                  <span className="hidden items-center text-sm whitespace-nowrap text-neutral-500 sm:flex dark:text-neutral-400">
                    {location}
                  </span>
                ) : null}
              </div>
            </div>

            {/* Location gets its own line under the name on phones. */}
            {location ? (
              <span className="mt-1 ml-9 flex items-center text-sm whitespace-nowrap text-neutral-500 sm:hidden dark:text-neutral-400">
                {location}
              </span>
            ) : null}

            {/* Rail + roles. The rail stops where the curl's arc begins
                (bottom offset + radius) so the two meet without a fork. */}
            <div className="relative mt-4 pb-2">
              <span
                aria-hidden
                className="absolute top-0 left-3 h-[calc(100%-26px)] w-px bg-neutral-300 dark:bg-neutral-700"
              />
              <span
                aria-hidden
                className="absolute bottom-[18px] left-3 size-4 rounded-bl-[8px] border-b border-l border-neutral-300 dark:border-neutral-700"
              />

              <div className="flex flex-col gap-5">
                {company.positions.map((position) => (
                  <Role
                    key={position.id}
                    position={position}
                    isOpen={open.has(position.id)}
                    onToggle={() => toggle(position.id)}
                  />
                ))}
              </div>
            </div>
          </section>
        )
      })}
    </div>
  )
}

function Role({
  position,
  isOpen,
  onToggle,
}: {
  position: TimelinePosition
  isOpen: boolean
  onToggle: () => void
}) {
  const panelId = `role-${position.id}`
  const hasBullets = position.bullets.length > 0

  return (
    <div className="relative">
      {/* Role row */}
      <button
        type="button"
        onClick={onToggle}
        disabled={!hasBullets}
        aria-expanded={hasBullets ? isOpen : undefined}
        aria-controls={hasBullets ? panelId : undefined}
        className="group flex w-full min-w-0 items-start gap-3 rounded-md text-left focus-visible:outline-hidden"
      >
        <span className="relative flex size-6 shrink-0 items-center justify-center rounded-md bg-neutral-100 shadow-[0_0_0_1px_var(--color-background),0_0_0_2px_rgba(228,228,231,0.5)] dark:bg-neutral-900 dark:shadow-[0_0_0_1px_var(--color-background),0_0_0_2px_rgba(255,255,255,0.08)]">
          <Code
            className="size-4 text-neutral-500"
            strokeWidth={1.5}
            aria-hidden
          />
        </span>
        <span className="text-base leading-6 font-medium text-foreground decoration-2 underline-offset-4 group-focus-visible:underline">
          {position.title}
        </span>
        {hasBullets ? (
          <span className="ml-auto flex size-6 shrink-0 items-center justify-center rounded-full text-neutral-400 transition-colors group-hover:bg-neutral-100 group-hover:text-foreground dark:group-hover:bg-white/10">
            <ChevronDown
              aria-hidden
              className={`size-4 transition-transform duration-300 ease-out motion-reduce:transition-none ${isOpen ? "rotate-180" : ""}`}
            />
          </span>
        ) : null}
      </button>

      {/* Meta line: type | start — end | duration */}
      <div className="mt-1 ml-9 flex flex-wrap items-center gap-2 text-sm leading-5 text-neutral-500 dark:text-neutral-400">
        {position.type ? (
          <>
            <span>{position.type}</span>
            <span
              aria-hidden
              className="h-4 w-px bg-neutral-300 dark:bg-neutral-700"
            />
          </>
        ) : null}
        <span>{position.start}</span>
        <span aria-hidden>–</span>
        {position.end ? (
          <span>{position.end}</span>
        ) : (
          <InfinityIcon
            className="size-[18px]"
            strokeWidth={1.333}
            aria-label="Present"
          />
        )}
        {position.duration ? (
          <>
            <span
              aria-hidden
              className="h-4 w-px bg-neutral-300 dark:bg-neutral-700"
            />
            <span>{position.duration}</span>
          </>
        ) : null}
      </div>

      {/* Bullets expand and collapse with the role row. */}
      <AnimatePresence initial={false}>
        {isOpen && hasBullets ? (
          <motion.div
            key="bullets"
            id={panelId}
            className="overflow-hidden"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: EASE }}
          >
            <ul className="mt-3 ml-[27px] space-y-[7.5px]">
              {position.bullets.map((bullet) => (
                <li
                  key={bullet}
                  className="flex items-start gap-1.5 text-[15px] leading-6 text-neutral-500 dark:text-neutral-400"
                >
                  <span
                    aria-hidden
                    className="flex w-[15px] shrink-0 justify-end text-neutral-950/25 dark:text-white/25"
                  >
                    •
                  </span>
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}

function CompanyLink({
  url,
  className,
  children,
}: {
  url?: string
  className?: string
  children: React.ReactNode
}) {
  if (!url) return <span className={className}>{children}</span>
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
    >
      {children}
    </a>
  )
}
