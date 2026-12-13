import { useId } from "react"

import { cn } from "@/lib/utils"

export type MedalTier = "gold" | "silver" | "bronze"

type Ramp = readonly [hi: string, body: string, shade: string]

// Each metal is a highlight / body / shade ramp from src/app/globals.css.
const ramp = (name: string): Ramp => [
  `var(--${name}-1)`,
  `var(--${name}-2)`,
  `var(--${name}-3)`,
]

const PLACE: Record<MedalTier, number> = { gold: 1, silver: 2, bronze: 3 }

// A band of light that crosses the badge once when an ancestor marked
// `group/award` is hovered. It snaps back unseen, so it never runs in reverse.
const GLINT =
  "transition-none group-hover/award:translate-x-20 group-hover/award:transition-[translate] group-hover/award:duration-700 group-hover/award:ease-out motion-reduce:hidden"

/** The gradients every badge is lit with, all from the top left. */
function Metal({ id, ramp: [hi, body, shade] }: { id: string; ramp: Ramp }) {
  return (
    <>
      <linearGradient id={`${id}-rim`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" style={{ stopColor: hi }} />
        <stop offset="0.5" style={{ stopColor: body }} />
        <stop offset="1" style={{ stopColor: shade }} />
      </linearGradient>
      {/* The same ramp reversed, so the face reads as set into the rim. */}
      <linearGradient id={`${id}-groove`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" style={{ stopColor: shade }} />
        <stop offset="1" style={{ stopColor: hi }} />
      </linearGradient>
      <linearGradient id={`${id}-face`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" style={{ stopColor: hi }} />
        <stop offset="0.75" style={{ stopColor: body }} />
      </linearGradient>
      <radialGradient id={`${id}-spec`}>
        <stop offset="0" stopColor="white" stopOpacity="0.6" />
        <stop offset="1" stopColor="white" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={`${id}-glint`}>
        <stop offset="0" stopColor="white" stopOpacity="0" />
        <stop offset="0.5" stopColor="white" stopOpacity="0.8" />
        <stop offset="1" stopColor="white" stopOpacity="0" />
      </linearGradient>
    </>
  )
}

/**
 * A podium medal: a struck disc on a ribbon, with its place on the face. The
 * ribbon starts at the very top of the box, so pull the medal up onto a rule
 * or a card edge and it hangs from it.
 */
export function Medal({
  tier,
  className,
}: {
  tier: MedalTier
  className?: string
}) {
  const id = useId()
  const metal = ramp(tier)
  const [hi, body, shade] = metal

  return (
    <svg
      viewBox="0 0 48 70"
      width={48}
      height={70}
      role="img"
      aria-label={`${tier} medal`}
      className={cn(
        "block shrink-0 text-neutral-800 drop-shadow-[0_1px_1px_rgb(0_0_0/0.18)] dark:text-neutral-700",
        className
      )}
    >
      <defs>
        <Metal id={id} ramp={metal} />
        <linearGradient id={`${id}-fold`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="black" stopOpacity="0" />
          <stop offset="1" stopColor="black" stopOpacity="0.45" />
        </linearGradient>
        <clipPath id={`${id}-clip`}>
          <circle cx="24" cy="46" r="22" />
        </clipPath>
      </defs>

      {/* Ribbon: a dark strap with one stripe of the metal, darkening where
          it runs in behind the disc. */}
      <rect x="13" width="22" height="30" fill="currentColor" />
      <rect x="21" width="6" height="30" style={{ fill: body }} />
      <rect x="13" y="14" width="22" height="16" fill={`url(#${id}-fold)`} />

      <circle cx="24" cy="46" r="22" fill={`url(#${id}-rim)`} />
      <circle
        cx="24"
        cy="46"
        r="21.5"
        fill="none"
        strokeOpacity="0.5"
        style={{ stroke: shade }}
      />
      {/* Reeded edge: 50 ticks around the rim. */}
      <circle
        cx="24"
        cy="46"
        r="19.5"
        fill="none"
        strokeWidth="2"
        strokeDasharray="0.8 1.65"
        strokeOpacity="0.3"
        style={{ stroke: shade }}
      />
      <circle cx="24" cy="46" r="17" fill={`url(#${id}-groove)`} />
      <circle cx="24" cy="46" r="16" fill={`url(#${id}-face)`} />
      <circle cx="18" cy="39" r="10" fill={`url(#${id}-spec)`} />
      <path
        d="M38.97 50.01A15.5 15.5 0 0 1 19.99 60.97"
        fill="none"
        strokeLinecap="round"
        strokeOpacity="0.3"
        style={{ stroke: shade }}
      />

      {/* The place, struck into the face: a light lip under a dark numeral. */}
      <g textAnchor="middle" fontSize="18" fontWeight="700">
        <text x="24.4" y="53.1" style={{ fill: hi }}>
          {PLACE[tier]}
        </text>
        <text x="24" y="52.4" style={{ fill: shade }}>
          {PLACE[tier]}
        </text>
      </g>

      <path
        d="M3.96 40.63A20.75 20.75 0 0 1 29.37 25.96"
        fill="none"
        stroke="white"
        strokeLinecap="round"
        strokeOpacity="0.7"
      />
      <g clipPath={`url(#${id}-clip)`}>
        <path
          d="M-16 24h12l-10 44h-12z"
          fill={`url(#${id}-glint)`}
          className={GLINT}
        />
      </g>
    </svg>
  )
}

const hexagon = (r: number) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = ((60 * i - 90) * Math.PI) / 180
    return `${(24 + r * Math.cos(a)).toFixed(2)},${(25 + r * Math.sin(a)).toFixed(2)}`
  }).join(" ")

function Star() {
  return (
    <svg viewBox="0 0 24 24" className="size-[11px]" fill="currentColor">
      <path d="M12 1.6l3.2 6.6 7.2 1-5.2 5.1 1.2 7.2L12 18.1l-6.4 3.4 1.2-7.2L1.6 9.2l7.2-1z" />
    </svg>
  )
}

/**
 * A plain graphite pin for a milestone that is not a podium finish, stamped
 * with a short mark. A "★" in the mark is drawn as a star: "2★", "★★★".
 */
export function Pin({ mark, className }: { mark: string; className?: string }) {
  const id = useId()

  return (
    <span
      aria-hidden="true"
      className={cn("relative block h-[50px] w-12 shrink-0", className)}
    >
      <svg
        viewBox="0 0 48 50"
        width={48}
        height={50}
        className="block drop-shadow-[0_1px_1px_rgb(0_0_0/0.18)]"
        strokeLinejoin="round"
      >
        <defs>
          <Metal id={id} ramp={ramp("graphite")} />
          <clipPath id={`${id}-clip`}>
            <polygon points={hexagon(23)} />
          </clipPath>
        </defs>
        <polygon
          points={hexagon(21)}
          strokeWidth="4"
          fill={`url(#${id}-rim)`}
          stroke={`url(#${id}-rim)`}
        />
        <polygon
          points={hexagon(17.5)}
          strokeWidth="2"
          fill={`url(#${id}-groove)`}
          stroke={`url(#${id}-groove)`}
        />
        <polygon
          points={hexagon(16.5)}
          strokeWidth="2"
          fill={`url(#${id}-face)`}
          stroke={`url(#${id}-face)`}
        />
        <circle cx="17" cy="17" r="11" fill={`url(#${id}-spec)`} />
        <path
          d="M5.4 13.6L24 2.9"
          fill="none"
          stroke="white"
          strokeLinecap="round"
          strokeOpacity="0.6"
        />
        <g clipPath={`url(#${id}-clip)`}>
          <path
            d="M-16 0h12l-11 50h-12z"
            fill={`url(#${id}-glint)`}
            className={GLINT}
          />
        </g>
      </svg>
      <span className="absolute inset-0 flex items-center justify-center gap-px text-[11px] leading-none font-bold tracking-tight text-white tabular-nums [text-shadow:0_0.5px_1px_var(--graphite-3)]">
        {mark
          .split(/(★)/)
          .map((part, i) => (part === "★" ? <Star key={i} /> : part))}
      </span>
    </span>
  )
}
