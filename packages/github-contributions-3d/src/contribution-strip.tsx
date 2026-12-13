"use client"

import * as React from "react"

import { DEFAULT_WEEKS, buildWeeks, fetchContributions } from "./calendar.js"
import { Contribution3D, getThemeAttributes } from "./contribution-3d.js"
import { open002Sound, playSound } from "./sounds.js"
import type {
  Activity,
  ContributionStripProps,
  ContributionTheme,
  Day3D,
} from "./types.js"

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
      <span className="gc3d-hint-line">for some magic ✦</span>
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

  const { themeAttr, style: themeStyle } = getThemeAttributes(theme)
  const rootClassName = className
    ? `gc3d-scope gc3d-root ${className}`
    : "gc3d-scope gc3d-root"

  const hintNode = resolveHintNode(hint)

  return (
    <div
      className={rootClassName}
      data-gc3d-theme={themeAttr}
      style={themeStyle}
    >
      {!open3d && hintNode !== null ? (
        <button
          type="button"
          onClick={() => openView()}
          aria-label="View contributions in 3D"
          className="gc3d-hint"
        >
          <span className="gc3d-hint-text">{hintNode}</span>
          <svg
            viewBox="0 0 32 32"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="gc3d-hint-arrow"
          >
            <path d="M4 4c10 0 18 6 18 20" />
            <path d="M17 19l5 6 5-6" />
          </svg>
        </button>
      ) : null}

      <div
        ref={scrollRef}
        className="gc3d-scroll"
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
          className="gc3d-trigger"
        >
          <div
            className="gc3d-months"
            style={{ width: weeks.length * PITCH - GAP }}
          >
            {months.map(({ label, week }) => (
              <span
                key={week}
                className="gc3d-month-label"
                style={{ left: week * PITCH }}
              >
                {label}
              </span>
            ))}
          </div>

          <div
            ref={cellsRef}
            className={open3d ? "gc3d-cells gc3d-invisible" : "gc3d-cells"}
          >
            {[0, 1, 2, 3, 4, 5, 6].map((day) => (
              <div key={day} className="gc3d-row">
                {weeks.map((week, wi) => {
                  const cell = week[day]
                  return cell ? (
                    <div
                      key={wi}
                      className={`gc3d-cell gc3d-level-${cell.level}`}
                      onPointerEnter={() => setHover(cell)}
                    />
                  ) : (
                    <div key={wi} className="gc3d-cell-empty" />
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      <p className="gc3d-footer">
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
      <div className="gc3d-scope gc3d-error" role="status">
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
  return <div className="gc3d-fallback" aria-hidden="true" />
}
