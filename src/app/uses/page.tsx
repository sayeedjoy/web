import type { Metadata } from "next"

import { Footer } from "@/components/layout/footer"
import { Navbar } from "@/components/layout/navbar"
import { SectionIntro } from "@/components/site/section"
import uses from "@/data/uses"
import { pageMetadata } from "@/lib/seo"

import { UsesContent } from "./uses-content"

export const metadata: Metadata = pageMetadata({
  title: "Uses",
  description:
    "The desk, the PC build under it, and the software I use every day.",
  path: "/uses",
})

// Server component: reads the server-only `data/uses.ts` and passes plain,
// serializable props into the `UsesContent` client island (which owns the
// photo↔list highlight state and image fallbacks). `data/uses.ts` never reaches
// the client import graph this way.
export default function UsesPage() {
  return (
    <>
      <Navbar />
      <main className="column pt-(--space-page)">
        <header className="mb-8">
          <h1 className="text-base leading-5 font-medium text-foreground">
            What do I use?
          </h1>
          <SectionIntro className="mt-2 mb-0">{uses.intro}</SectionIntro>
        </header>

        <UsesContent data={uses} />

        <Footer minimal />
      </main>
    </>
  )
}
