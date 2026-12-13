"use client"

import * as React from "react"

import type { Activity } from "@/components/home/github/contribution-graph"
import { Contribution3D } from "@/components/home/github/contribution-3d"
import { open002Sound } from "@/lib/open-002"
import { playSound } from "@/lib/sound-engine"
import { cn } from "@/lib/utils"

const CELL = 10
const GAP = 4
const PITCH = CELL + GAP
// 46 weeks × 14px − 4px = 640px: exactly the column's --measure, so the grid
// runs edge to edge with the text above it. Below that width the column is
// narrower and the grid scrolls (opening on the latest weeks). With 3px gaps no
// whole number of weeks lands on 640px, hence 4px; contribution-3d.tsx draws
// its tiles at exactly 2× these sizes, so change both together.
const WEEKS = 46

// GitHub's colour bands: none, 1–3, 4–8, 9–14, 15+.
const LEVEL_BG = [
  "bg-neutral-200 dark:bg-neutral-900",
  "bg-neutral-300 dark:bg-neutral-700",
  "bg-neutral-400 dark:bg-neutral-500",
  "bg-neutral-500 dark:bg-neutral-400",
  "bg-neutral-900 dark:bg-white",
]

function level(count: number) {
  if (count === 0) return 0
  if (count <= 3) return 1
  if (count <= 8) return 2
  if (count <= 14) return 3
  return 4
}

type Day = { count: number; label: string; level: number }

function buildWeeks(data: Activity[]) {
  // Each week is 7 slots indexed by weekday (Sun = 0), so a partial first
  // week keeps its days in the right rows.
  const weeks: (Day | undefined)[][] = []
  let week: (Day | undefined)[] = []
  for (const entry of data) {
    // Parse as a local date so the weekday matches the calendar day.
    const [y, m, d] = entry.date.split("-").map(Number)
    const date = new Date(y, m - 1, d)
    if (date.getDay() === 0 && week.length > 0) {
      weeks.push(week)
      week = []
    }
    week[date.getDay()] = {
      count: entry.count,
      level: level(entry.count),
      label: date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
    }
  }
  if (week.length > 0) weeks.push(week)
  const shown = weeks.slice(-WEEKS)

  // One label over the first week of each month; drop one that would crowd
  // the previous label (closer than 3 weeks), as GitHub does.
  const months: { label: string; week: number }[] = []
  let prev = ""
  shown.forEach((w, wi) => {
    const m = w.find(Boolean)?.label.split(" ")[0]
    if (!m || m === prev) return
    prev = m
    const last = months[months.length - 1]
    if (last && wi - last.week < 3) months.pop()
    months.push({ label: m, week: wi })
  })
  const tail = months[months.length - 1]
  if (tail && shown.length - tail.week < 2) months.pop()

  return { weeks: shown, months }
}

export function ContributionStrip({
  contributions,
}: {
  contributions: Promise<Activity[]>
}) {
  const data = React.use(contributions)
  const { weeks, months } = React.useMemo(() => buildWeeks(data), [data])
  const total = React.useMemo(
    () => data.reduce((sum, d) => sum + d.count, 0),
    [data]
  )
  const [hover, setHover] = React.useState<Day | null>(null)
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const cellsRef = React.useRef<HTMLDivElement>(null)
  // The cell block the 3D view flies out of; set while the view is open.
  const [origin, setOrigin] = React.useState<HTMLElement | null>(null)
  const open3d = origin !== null
  const openView = () => {
    if (open3d || !cellsRef.current) return
    // Fire-and-forget: audio must never block opening the 3D view.
    void playSound(open002Sound.dataUri, {
      volume: 0.5,
      playbackRate: 0.9,
    }).catch(() => {})
    setOrigin(cellsRef.current)
  }

  // On phones the grid overflows; open on the latest weeks.
  React.useEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollLeft = el.scrollWidth
  }, [weeks])

  // Same height as the rendered strip (measured: labels, 7 rows, caption), so
  // swapping the placeholder for the grid never shifts the page.
  if (weeks.length === 0) return <ContributionStripFallback />

  return (
    <div className="relative w-full select-none">
      {/* Hint out in the empty right margin, arrow pointing back at the grid.
          Desktop only: narrower screens have no margin to hold it. */}
      {!open3d ? (
        <button
          type="button"
          onClick={() => openView()}
          aria-label="View contributions in 3D"
          className="absolute top-6 left-full z-10 ml-3 hidden animate-[hint-bob_2.4s_ease-in-out_infinite] flex-row-reverse items-start gap-1 text-neutral-500 transition-colors hover:text-foreground motion-reduce:animate-none lg:flex dark:text-neutral-400"
        >
          <span className="rotate-[6deg] text-[10px] leading-tight whitespace-nowrap">
            click me
            <span className="block">for some magic ✦</span>
          </span>
          <svg
            viewBox="0 0 32 32"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="-mt-2 size-6 -scale-x-100 rotate-[60deg]"
          >
            <path d="M4 4c10 0 18 6 18 20" />
            <path d="M17 19l5 6 5-6" />
          </svg>
        </button>
      ) : null}
      <div
        ref={scrollRef}
        className="no-scrollbar overflow-x-auto pb-1"
        onPointerLeave={() => setHover(null)}
      >
        <div
          role="button"
          tabIndex={0}
          aria-label={`${total} GitHub contributions in the last year. View in 3D`}
          onClick={() => openView()}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault()
              openView()
            }
          }}
          className="min-w-max cursor-pointer rounded-sm outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <div
            className="relative mb-[10px] h-[15px]"
            style={{ width: WEEKS * PITCH - GAP }}
          >
            {months.map(({ label, week }) => (
              <span
                key={week}
                className="absolute top-0 text-[10px] leading-none whitespace-nowrap text-neutral-500 dark:text-neutral-400"
                style={{ left: week * PITCH }}
              >
                {label}
              </span>
            ))}
          </div>
          {/* Hidden instantly (no fade) while the 3D copy is out, so the copy
              can land back in place without a double image. */}
          <div
            ref={cellsRef}
            className={cn(
              "flex w-max flex-col gap-[4px]",
              open3d && "invisible"
            )}
          >
            {[0, 1, 2, 3, 4, 5, 6].map((day) => (
              <div key={day} className="flex gap-[4px]">
                {weeks.map((week, wi) => {
                  const cell = week[day]
                  return cell ? (
                    <div
                      key={wi}
                      className={`size-[10px] shrink-0 rounded-[2px] ${LEVEL_BG[cell.level]}`}
                      onPointerEnter={() => setHover(cell)}
                    />
                  ) : (
                    <div key={wi} className="size-[10px] shrink-0" />
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
      <p className="mt-[9px] text-[10px] text-neutral-500 tabular-nums dark:text-neutral-400">
        {hover
          ? `${hover.count} ${hover.count === 1 ? "contribution" : "contributions"} on ${hover.label}`
          : `${total.toLocaleString("en")} contributions in the last year`}
      </p>
      {origin ? (
        <Contribution3D
          weeks={weeks}
          months={months}
          total={total}
          origin={origin}
          onClosed={() => setOrigin(null)}
        />
      ) : null}
    </div>
  )
}

export function ContributionStripFallback() {
  return <div className="h-[156px] w-full" />
}
