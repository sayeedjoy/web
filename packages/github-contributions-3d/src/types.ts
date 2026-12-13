import type * as React from "react"

export type Activity = {
  date: string
  count: number
  level: number
}

export type Day3D = {
  count: number
  label: string
  level: number
}

export type Month3D = {
  label: string
  week: number
}

export type ColorScale = readonly [string, string, string, string, string]

export type ContributionThemeColors = {
  light: ColorScale
  dark: ColorScale
}

export type ContributionThemeName = "neutral" | "github"

export type ContributionTheme = ContributionThemeName | ContributionThemeColors

export type ContributionStripProps = {
  /** Contribution activity array or React 19 Promise. Takes precedence over `username`. */
  data?: Activity[] | Promise<Activity[]>
  /** GitHub username to fetch client-side when `data` is not supplied. */
  username?: string
  /** Base URL for the contributions API (defaults to github-contributions-api.jogruber.de/v4). */
  apiUrl?: string
  /** Number of trailing weeks to display (default: 52). */
  weeks?: number
  /** Palette preset ("neutral" | "github") or custom 5-step light/dark color scale. */
  theme?: ContributionTheme
  /** Enable tactile Web Audio sound effects (default: true). */
  sound?: boolean
  /** Desktop margin callout text/element, or `false` to hide. */
  hint?: React.ReactNode | false
  /** Additional class name on the outer wrapper. */
  className?: string
}

export type Contribution3DProps = {
  weeks: (Day3D | undefined)[][]
  months: Month3D[]
  total: number
  /** The on-page cell block the 3D view flies out of and back into. */
  origin: HTMLElement
  /** Palette preset or custom 5-step light/dark colors. */
  theme?: ContributionTheme
  /** Enable Web Audio sound effects (default: true). */
  sound?: boolean
  onClosed: () => void
}
