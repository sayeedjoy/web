import type { Metadata } from "next"
import Image from "next/image"

import { BackLink } from "@/components/layout/back-link"
import { Footer } from "@/components/layout/footer"
import { Navbar } from "@/components/layout/navbar"
import { Section, SectionLabel } from "@/components/site/section"
import content from "@/data/content"
import { pageMetadata } from "@/lib/seo"

import { AboutLinks } from "./_components/about-links"
import { BioLine } from "./_components/bio-line"
import { CapabilityCards } from "./_components/capability-cards"

export const metadata: Metadata = pageMetadata({
  title: "About",
  description:
    "Something about me — what I do, what I'm into, and how to reach me.",
  path: "/about",
})

/** One of the two narrow lists that sit beside the bio. */
function Rail({ label, items }: { label: string; items: string[] }) {
  return (
    <div>
      <h2 className="mb-3 font-mono text-xs tracking-[0.18em] text-muted-foreground uppercase">
        {label}
      </h2>
      <ul className="space-y-2 text-base text-foreground">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  )
}

export default function AboutPage() {
  const { profile, about } = content

  return (
    <>
      <Navbar />
      <main className="column pt-(--space-page)">
        <header className="flex items-start gap-3.5">
          <Image
            src="/photos/joy-1.webp"
            alt={profile.name}
            width={44}
            height={44}
            priority
            className="size-11 rounded-full object-cover"
          />
          <div>
            <h1 className="text-base leading-5 font-medium text-foreground">
              {about.greeting}
            </h1>
            <BackLink href="/" label={about.caption} className="mt-0.5" />
          </div>
        </header>

        {/* Bio on the left, the two rails on the right. */}
        <div className="mt-8 grid gap-10 sm:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] sm:gap-10">
          <div className="space-y-4 text-base leading-relaxed text-muted-foreground">
            {about.bio.map((line, i) => (
              <BioLine key={i} segments={line} />
            ))}
          </div>
          <div className="space-y-8">
            <Rail label="What I do" items={about.whatIDo} />
            <Rail label="Interests" items={about.interests} />
          </div>
        </div>

        <Section className="pt-12">
          <CapabilityCards />
        </Section>

        <Section className="pt-8">
          <SectionLabel>
            Find me <b>Elsewhere</b>.
          </SectionLabel>
          <AboutLinks links={about.links} />
        </Section>

        <Footer minimal />
      </main>
    </>
  )
}
