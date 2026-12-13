"use client"

import * as React from "react"

import {
  DEFAULT_WEEKS,
  buildWeeks,
  fetchContributions,
} from "@/lib/github-contributions-3d/calendar"
import { open002Sound, playSound } from "@/lib/github-contributions-3d/sounds"
import type {
  Activity,
  ContributionStripProps,
  ContributionTheme,
  Day3D,
} from "@/lib/github-contributions-3d/types"
import { cn } from "@/lib/utils"

import { Contribution3D, getTailwindTheme } from "./contribution-3d"

const CELL = 10
const GAP = 4
const PITCH = CELL + GAP

const reactUse = (React as { use?: <T>(promise: Promise<T>) => T }).use

function isPromiseLike<T>(value: unknown): value is Promise<T> {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as PromiseLike<T>).then === "function"
  )
}

type StripViewProps = {
  data: Activity[]
  weeks: number
  theme: ContributionTheme
  sound: boolean
  hint?: React.ReactNode | false
  className?: string
}

function resolveHintNode(hint?: React.ReactNode | false): React.ReactNode {
  if (hint === false) return null
  if (hint !== undefined) return hint
  return (
    <>
      click me
      <span className="block">for some magic ✦</span>
    </>
  )
}

function ContributionStripView({
  data,
  weeks: maxWeeks,
  theme,
  sound,
  hint,
  className,
}: StripViewProps) {
  const { weeks, months } = React.useMemo(
    () => buildWeeks(data, maxWeeks),
    [data, maxWeeks]
  )
  const total = React.useMemo(
    () => data.reduce((sum, d) => sum + d.count, 0),
    [data]
  )
  const [hover, setHover] = React.useState<Day3D | null>(null)
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const cellsRef = React.useRef<HTMLDivElement>(null)
  const [origin, setOrigin] = React.useState<HTMLElement | null>(null)
  const open3d = origin !== null

  const openView = () => {
    if (open3d || !cellsRef.current) return
    if (sound) {
      void playSound(open002Sound.dataUri, {
        volume: 0.5,
        playbackRate: 0.9,
      }).catch(() => {})
    }
    setOrigin(cellsRef.current)
  }

  React.useEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollLeft = el.scrollWidth
  }, [weeks])

  if (weeks.length === 0) return <ContributionStripFallback />

  const { levelClasses, style: themeStyle } = getTailwindTheme(theme)
  const hintNode = resolveHintNode(hint)

  return (
    <div
      className={cn("relative w-full select-none", className)}
      style={themeStyle}
    >
      {!open3d && hintNode !== null ? (
        <button
          type="button"
          onClick={() => openView()}
          aria-label="View contributions in 3D"
          className="absolute top-6 left-full z-10 ml-3 hidden animate-[hint-bob_2.4s_ease-in-out_infinite] flex-row-reverse items-start gap-1 text-neutral-500 transition-colors hover:text-foreground motion-reduce:animate-none lg:flex dark:text-neutral-400"
        >
          <span className="rotate-[6deg] font-mono text-[10px] leading-tight whitespace-nowrap">
            {hintNode}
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
        className="[scrollbar-width:none] overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden"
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
            style={{ width: weeks.length * PITCH - GAP }}
          >
            {months.map(({ label, week }) => (
              <span
                key={week}
                className="absolute top-0 font-mono text-[10px] leading-none whitespace-nowrap text-neutral-500 dark:text-neutral-400"
                style={{ left: week * PITCH }}
              >
                {label}
              </span>
            ))}
          </div>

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
                      className={cn(
                        "size-[10px] shrink-0 rounded-[2px]",
                        levelClasses[cell.level]
                      )}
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

      <p className="mt-[9px] font-mono text-[10px] text-neutral-500 tabular-nums dark:text-neutral-400">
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
          theme={theme}
          sound={sound}
          onClosed={() => setOrigin(null)}
        />
      ) : null}
    </div>
  )
}

function React19PromiseStrip({
  promise,
  usePromise,
  ...rest
}: Omit<StripViewProps, "data"> & {
  promise: Promise<Activity[]>
  usePromise: <T>(value: Promise<T>) => T
}) {
  const data = usePromise(promise)
  return <ContributionStripView data={data} {...rest} />
}

function LegacyPromiseStrip({
  promise,
  ...rest
}: Omit<StripViewProps, "data"> & { promise: Promise<Activity[]> }) {
  const [state, setState] = React.useState<{
    promise: Promise<Activity[]>
    data: Activity[]
  } | null>(null)

  React.useEffect(() => {
    let active = true
    promise
      .then((resolved) => {
        if (active) setState({ promise, data: resolved })
      })
      .catch(() => {
        if (active) setState({ promise, data: [] })
      })
    return () => {
      active = false
    }
  }, [promise])

  if (!state || state.promise !== promise) {
    return <ContributionStripFallback />
  }
  return <ContributionStripView data={state.data} {...rest} />
}

function UsernameContributionStrip({
  username,
  apiUrl,
  ...rest
}: Omit<StripViewProps, "data"> & { username: string; apiUrl?: string }) {
  const requestKey = `${apiUrl ?? ""}:${username}`
  const [state, setState] = React.useState<{
    key: string
    data: Activity[] | null
    error: string | null
  } | null>(null)

  React.useEffect(() => {
    const controller = new AbortController()
    fetchContributions(username, { apiUrl, signal: controller.signal })
      .then((data) => {
        setState({ key: requestKey, data, error: null })
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        const message =
          err instanceof Error ? err.message : "Failed to load contributions"
        setState({ key: requestKey, data: null, error: message })
      })
    return () => controller.abort()
  }, [username, apiUrl, requestKey])

  if (!state || state.key !== requestKey) {
    return <ContributionStripFallback />
  }
  if (state.error || !state.data) {
    return (
      <div
        className="flex min-h-[156px] w-full items-center font-mono text-[11px] text-neutral-500 dark:text-neutral-400"
        role="status"
      >
        {state.error ?? "Unable to load GitHub contributions."}
      </div>
    )
  }
  return <ContributionStripView data={state.data} {...rest} />
}

export function ContributionStrip({
  data,
  username,
  apiUrl,
  weeks = DEFAULT_WEEKS,
  theme = "neutral",
  sound = true,
  hint,
  className,
}: ContributionStripProps) {
  const shared = { weeks, theme, sound, hint, className }

  if (data !== undefined) {
    if (isPromiseLike<Activity[]>(data)) {
      return reactUse ? (
        <React19PromiseStrip promise={data} usePromise={reactUse} {...shared} />
      ) : (
        <LegacyPromiseStrip promise={data} {...shared} />
      )
    }
    return <ContributionStripView data={data} {...shared} />
  }

  if (username) {
    return (
      <UsernameContributionStrip
        username={username}
        apiUrl={apiUrl}
        {...shared}
      />
    )
  }

  return <ContributionStripFallback />
}

export function ContributionStripFallback() {
  return <div className="h-[156px] w-full" aria-hidden="true" />
}
