import type { Metadata } from "next"

import {
  ContactChannels,
  type Channel,
} from "@/components/contact/contact-channels"
import { ContactForm } from "@/components/contact/contact-form"
import { EmailCopyHotkey } from "@/components/contact/email-copy-hotkey"
import { Footer } from "@/components/layout/footer"
import { Navbar } from "@/components/layout/navbar"
import { breadcrumbNode, JsonLd } from "@/components/site/json-ld"
import { Section, SectionIntro, SectionLabel } from "@/components/site/section"
import content from "@/data/content"
import { pageMetadata } from "@/lib/seo"

const { contact } = content

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description: contact.intro,
  path: "/contact",
})

/** "https://www.x.com/name/" → "x.com/name", the handle a row shows. */
function handleOf(href: string) {
  const url = new URL(href)
  return `${url.host.replace(/^www\./, "")}${url.pathname}`.replace(/\/$/, "")
}

/**
 * Ways to reach me: the channels as one hover list (email first, copied
 * through the server action, never rendered), then a message form that
 * hands off to the visitor's mail app. Reads the server-only `content` and
 * passes the client islands plain, public link data.
 */
export default function ContactPage() {
  const channels: Channel[] = contact.socials.map(({ label, href, icon }) => ({
    label,
    href,
    icon,
    handle: handleOf(href),
  }))

  return (
    <>
      <JsonLd
        data={breadcrumbNode([
          ["Home", "/"],
          ["Contact", "/contact"],
        ])}
      />
      <Navbar />
      <main className="column pt-(--space-page)">
        <header className="mb-4">
          <h1 className="text-base leading-5 font-medium text-foreground">
            Get in touch
          </h1>
          <SectionIntro className="mt-2 mb-0 text-balance">
            {contact.intro}
          </SectionIntro>
        </header>

        <Section aria-labelledby="contact-channels">
          <SectionLabel id="contact-channels" className="mb-2">
            Reach me <b>Directly</b>.
          </SectionLabel>
          <ContactChannels channels={channels} />
        </Section>

        <Section aria-labelledby="contact-message-heading">
          <SectionLabel id="contact-message-heading">
            Or send a <b>Message</b>.
          </SectionLabel>
          <ContactForm />
        </Section>

        <Footer minimal />
      </main>
      <EmailCopyHotkey />
    </>
  )
}
