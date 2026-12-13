"use client"

// Isometric "skyline" of the contribution calendar: every day is a prism whose
// height follows its count. Pure SVG, painted back to front, so no WebGL or 3D
// library ships for it. Weeks run down-right, weekdays run down-left.

const COS = Math.cos(Math.PI / 6)
const SIN = 0.5
// Footprint edge of one day, in px, and the share of it the prism fills (the
// rest is the gap between neighbours).
const UNIT = 9.5
const FILL = 0.78
const MAX_HEIGHT = 56
const MIN_HEIGHT = 1.5

// Top faces use the same bands as the flat grid; the two visible sides get a
// black wash on top, darker on the left, to read as shading in both themes.
const TOP_FILL = [
  "fill-neutral-200 dark:fill-neutral-800",
  "fill-neutral-300 dark:fill-neutral-700",
  "fill-neutral-400 dark:fill-neutral-500",
  "fill-neutral-500 dark:fill-neutral-400",
  "fill-neutral-900 dark:fill-white",
]

export type SkylineDay = { count: number; label: string; level: number }

type Point = [number, number]

const pts = (p: Point[]) => p.map(([x, y]) => `${x},${y}`).join(" ")

export function ContributionSkyline({
  weeks,
  total,
  onHover,
}: {
  weeks: (SkylineDay | undefined)[][]
  total: number
  onHover: (day: SkylineDay | null) => void
}) {
  const max = Math.max(1, ...weeks.flat().map((d) => d?.count ?? 0))
  const ex: Point = [UNIT * COS, UNIT * SIN] // one week along
  const ey: Point = [-UNIT * COS, UNIT * SIN] // one weekday along
  const width = (weeks.length + 7) * UNIT * COS
  const height = (weeks.length + 7) * UNIT * SIN + MAX_HEIGHT
  const origin: Point = [7 * UNIT * COS, MAX_HEIGHT]

  // Painter's order: larger week + weekday sits nearer the viewer.
  const cells: { w: number; d: number; day: SkylineDay }[] = []
  weeks.forEach((week, w) =>
    week.forEach((day, d) => day && cells.push({ w, d, day }))
  )
  cells.sort((a, b) => a.w + a.d - (b.w + b.d))

  const inset = (1 - FILL) / 2

  return (
    <svg
      role="img"
      aria-label={`${total} GitHub contributions in the last year, as a 3D chart`}
      viewBox={`0 0 ${width} ${height}`}
      className="mx-auto block h-auto w-full max-w-[480px]"
      onPointerLeave={() => onHover(null)}
    >
      {cells.map(({ w, d, day }) => {
        // sqrt keeps one huge day from flattening every other bar.
        const h =
          day.count === 0
            ? MIN_HEIGHT
            : MIN_HEIGHT + Math.sqrt(day.count / max) * (MAX_HEIGHT - 4)
        const at = (a: number, b: number, lift = 0): Point => [
          origin[0] + a * ex[0] + b * ey[0],
          origin[1] + a * ex[1] + b * ey[1] - lift,
        ]
        const a0 = w + inset
        const a1 = w + inset + FILL
        const b0 = d + inset
        const b1 = d + inset + FILL
        const right = [at(a1, b0), at(a1, b1), at(a1, b1, h), at(a1, b0, h)]
        const left = [at(a0, b1), at(a1, b1), at(a1, b1, h), at(a0, b1, h)]
        const top = [at(a0, b0, h), at(a1, b0, h), at(a1, b1, h), at(a0, b1, h)]
        const fill = TOP_FILL[day.level]

        return (
          <g key={`${w}-${d}`} onPointerEnter={() => onHover(day)}>
            <polygon points={pts(right)} className={fill} />
            <polygon points={pts(right)} className="fill-black/15" />
            <polygon points={pts(left)} className={fill} />
            <polygon points={pts(left)} className="fill-black/30" />
            <polygon points={pts(top)} className={fill} />
          </g>
        )
      })}
    </svg>
  )
}
