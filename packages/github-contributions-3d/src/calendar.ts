import type {
  Activity,
  ContributionTheme,
  ContributionThemeColors,
  ContributionThemeName,
  Day3D,
  Month3D,
} from "./types.js"

export const DEFAULT_API_URL = "https://github-contributions-api.jogruber.de/v4"

export const DEFAULT_WEEKS = 52

const GITHUB_USERNAME_RE = /^[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$/

export const THEMES: Record<ContributionThemeName, ContributionThemeColors> = {
  neutral: {
    light: ["#e5e5e5", "#d4d4d4", "#a3a3a3", "#737373", "#171717"],
    dark: ["#171717", "#404040", "#737373", "#a3a3a3", "#ffffff"],
  },
  github: {
    light: ["#ebedf0", "#9be9a8", "#40c463", "#30a14e", "#216e39"],
    dark: ["#161b22", "#0e4429", "#006d32", "#26a641", "#39d353"],
  },
}

export function resolveTheme(
  theme?: ContributionTheme
): ContributionThemeColors {
  if (!theme) return THEMES.neutral
  if (typeof theme === "string") return THEMES[theme] ?? THEMES.neutral
  return theme
}

/** GitHub's intensity bands: none, 1–3, 4–8, 9–14, 15+. */
export function contributionLevel(count: number): number {
  if (count <= 0) return 0
  if (count <= 3) return 1
  if (count <= 8) return 2
  if (count <= 14) return 3
  return 4
}

export function isValidGitHubUsername(username: string): boolean {
  return GITHUB_USERNAME_RE.test(username)
}

export function buildWeeks(
  data: Activity[],
  maxWeeks = DEFAULT_WEEKS
): { weeks: (Day3D | undefined)[][]; months: Month3D[] } {
  if (data.length === 0) return { weeks: [], months: [] }

  // Each week is 7 slots indexed by weekday (Sun = 0), so a partial first
  // week keeps its days in the right rows.
  const weeks: (Day3D | undefined)[][] = []
  let week: (Day3D | undefined)[] = []

  for (const entry of data) {
    // Parse as a local date so the weekday matches the calendar day.
    const [y, m, d] = entry.date.split("-").map(Number)
    if (!Number.isFinite(y) || !Number.isFinite(m) || !Number.isFinite(d)) {
      continue
    }
    const date = new Date(y, m - 1, d)
    if (date.getDay() === 0 && week.length > 0) {
      weeks.push(week)
      week = []
    }
    week[date.getDay()] = {
      count: entry.count,
      level: contributionLevel(entry.count),
      label: date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
    }
  }
  if (week.length > 0) weeks.push(week)

  const count = Math.max(1, Math.floor(maxWeeks))
  const shown = weeks.slice(-count)

  // One label over the first week of each month; drop one that would crowd
  // the previous label (closer than 3 weeks), as GitHub does.
  const months: Month3D[] = []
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

type GitHubContributionsApiResponse = {
  contributions?: Activity[]
}

export type FetchContributionsOptions = {
  apiUrl?: string
  signal?: AbortSignal
  fetchImpl?: typeof fetch
}

export async function fetchContributions(
  username: string,
  options: FetchContributionsOptions = {}
): Promise<Activity[]> {
  const trimmed = username.trim()
  if (!isValidGitHubUsername(trimmed)) {
    throw new Error(`Invalid GitHub username: "${username}"`)
  }

  const base = (options.apiUrl ?? DEFAULT_API_URL).replace(/\/+$/, "")
  const fetcher = options.fetchImpl ?? fetch
  const res = await fetcher(`${base}/${encodeURIComponent(trimmed)}?y=last`, {
    signal: options.signal,
  })

  if (!res.ok) {
    throw new Error(
      `Failed to fetch contributions for "${trimmed}" (HTTP ${res.status})`
    )
  }

  const json = (await res.json()) as GitHubContributionsApiResponse
  return Array.isArray(json.contributions) ? json.contributions : []
}
