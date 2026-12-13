import { Suspense } from "react"
import Link from "next/link"

import { Section, SectionLabel } from "@/components/site/section"
import content from "@/data/content"
import { getCachedContributions } from "@/lib/get-cached-contributions"
import {
  ContributionStrip,
  ContributionStripFallback,
} from "@/registry/github-contributions-3d/contribution-strip"

export function GitHub() {
  // The handle comes from the profile's GitHub social link, so the section
  // follows data/profile.ts instead of carrying its own copy of the username.
  const profileUrl = content.profile.socials.find(
    (s) => s.icon === "github"
  )?.href
  if (!profileUrl) return null

  const username = new URL(profileUrl).pathname.replace(/^\/|\/$/g, "")

  return (
    <Section>
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <SectionLabel className="mb-0">
          My activity on <b>GitHub</b>.
        </SectionLabel>
        <Link
          href="/components/github-contributions-3d"
          className="text-[11px] text-neutral-500 transition-colors hover:text-foreground dark:text-neutral-400"
        >
          get component →
        </Link>
      </div>

      <Suspense fallback={<ContributionStripFallback />}>
        <ContributionStrip
          data={getCachedContributions(username).catch(() => [])}
          weeks={46}
          theme="neutral"
        />
      </Suspense>
    </Section>
  )
}
