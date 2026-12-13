import { Section, SectionLabel } from "@/components/site/section"
import content from "@/data/content"

import { ExperienceTimeline, type TimelineCompany } from "./experience-timeline"

const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ")

/** "10.2022" → { label: "Oct 2022", months: 24273 }; "2020" → year only. */
function parsePeriod(value: string) {
  const [a, b] = value.split(".")
  if (b) {
    const month = Number(a)
    return {
      label: `${MONTHS[month - 1]} ${b}`,
      months: Number(b) * 12 + month - 1,
      exact: true,
    }
  }
  return { label: value, months: Number(value) * 12, exact: false }
}

/** "10m", "2y", or "1y 3m"; year-only periods count whole years. */
function duration(start: string, end?: string) {
  if (!end) return undefined
  const s = parsePeriod(start)
  const e = parsePeriod(end)
  const total = e.months - s.months
  if (total <= 0) return undefined
  const years = Math.floor(total / 12)
  const months = total % 12
  if (!s.exact || !e.exact) return `${years}y`
  return [years ? `${years}y` : "", months ? `${months}m` : ""]
    .filter(Boolean)
    .join(" ")
}

/** A description paragraph becomes one bullet per sentence. */
function toBullets(description?: string) {
  return (description ?? "")
    .split(/(?<=\.)\s+/)
    .map((s) => s.trim())
    .filter(Boolean)
}

export function Experience() {
  if (content.work.length === 0) return null

  // Only plain display strings cross into the client timeline.
  const companies: TimelineCompany[] = content.work.map((org) => ({
    id: org.id,
    name: org.companyName,
    url: org.companyWebsite,
    logo:
      org.companyLogo ??
      (org.icon ? `/${org.icon.replace(/^\//, "")}` : undefined),
    location: org.location,
    positions: org.positions.map((p) => ({
      id: p.id,
      title: p.title,
      type: p.employmentType,
      start: parsePeriod(p.employmentPeriod.start).label,
      end: p.employmentPeriod.end
        ? parsePeriod(p.employmentPeriod.end).label
        : null,
      duration: duration(p.employmentPeriod.start, p.employmentPeriod.end),
      bullets: toBullets(p.description),
    })),
  }))

  return (
    <Section id="work">
      <SectionLabel>
        Where I&apos;ve <b>Worked</b>.
      </SectionLabel>
      <ExperienceTimeline companies={companies} />
    </Section>
  )
}
