import type { Metadata } from "next"

import { Achievements } from "@/components/home/achievements"
import { Elsewhere } from "@/components/home/elsewhere"
import { EmailCopyHotkey } from "@/components/contact/email-copy-hotkey"
import { Experience } from "@/components/home/experience/experience"
import { Footer } from "@/components/layout/footer"
import { GitHub } from "@/components/home/github/github"
import { Hero } from "@/components/home/hero"
import { homeGraph, JsonLd } from "@/components/site/json-ld"
import { Personal } from "@/components/home/personal"
import { Stack } from "@/components/home/stack"
import { Ventures } from "@/components/home/projects"
import { Writing } from "@/components/home/writing"
import { RSS_ALTERNATE } from "@/lib/seo"
import { SITE_URL } from "@/lib/site"

// Title, description and openGraph come from the root layout; the home page
// only adds its own canonical and alternates (markdown twin, RSS).
export const metadata: Metadata = {
  alternates: {
    canonical: SITE_URL,
    types: { ...RSS_ALTERNATE, "text/markdown": `${SITE_URL}/index.md` },
  },
}

export default function Page() {
  return (
    <>
      <JsonLd data={homeGraph()} />
      {/* The sections start arriving as the hero's last bio paragraph does
          (globals.css, `main > *`). */}
      <main className="column [--arrive-offset:0.24s]">
        <Hero />
        <Experience />
        <Stack />
        <Ventures />
        <Achievements />
        <GitHub />
        <Writing />
        <Personal />
        <Elsewhere />
        <Footer />
      </main>
      <EmailCopyHotkey />
    </>
  )
}
