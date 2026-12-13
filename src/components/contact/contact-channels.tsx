"use client"

import * as React from "react"
import { ArrowUpRight, Check, Copy } from "lucide-react"

import { getContactEmail } from "@/app/actions"
import { copyLater } from "@/components/contact/copy-email-icon"
import {
  GitHubIcon,
  LinkedInIcon,
  MailIcon,
  XIcon,
} from "@/components/icons/social-icons"
import { HoverHighlight } from "@/components/site/hover-highlight"
import type { SocialLink } from "@/data/types"

export type Channel = {
  label: string
  href: string
  /** what the row shows on the right, e.g. "x.com/sayeedjoydev" */
  handle: string
  icon?: SocialLink["icon"]
}

const ICONS = { github: GitHubIcon, linkedin: LinkedInIcon, x: XIcon }

/* One row, as in the Elsewhere grid: no fill of its own, the shared
   HoverHighlight surface slides behind it. `w-[calc(…)]` because a <button>
   shrinks to fit where an <a> stretches into the negative margin. */
const ROW =
  "group -mx-2.5 flex w-[calc(100%+1.25rem)] items-center gap-3 rounded-[10px] px-2.5 py-2.5 text-left text-[15px] leading-6 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
const ICON =
  "size-4 shrink-0 text-muted-foreground transition-colors duration-150 group-data-highlighted:text-foreground"
const VALUE =
  "ml-auto truncate font-mono text-[13px] text-muted-foreground transition-colors duration-150 group-data-highlighted:text-foreground/80"
const TRAILING = "size-3.5 shrink-0 text-muted-foreground"

/**
 * The email row never renders the address: a click asks the server action
 * for it and writes it straight to the clipboard, the same contract as the
 * `C` hotkey (shown here as a hint on devices with a keyboard and pointer).
 */
function EmailRow() {
  const [copied, setCopied] = React.useState(false)
  const timer = React.useRef(0)
  React.useEffect(() => () => window.clearTimeout(timer.current), [])

  async function onClick() {
    if (!(await copyLater(getContactEmail()))) return
    setCopied(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setCopied(false), 2000)
  }

  return (
    <button
      type="button"
      onClick={onClick}
      data-highlight-item=""
      className={ROW}
    >
      <MailIcon className={ICON} />
      <span className="text-foreground">Email</span>
      <span aria-live="polite" className={VALUE}>
        {copied ? "copied to clipboard" : "copy address"}
      </span>
      <kbd
        aria-hidden
        className="hidden h-5 min-w-5 items-center justify-center rounded-md border border-border px-1 font-mono text-[11px] text-muted-foreground [@media(hover:hover)]:inline-flex"
      >
        C
      </kbd>
      {copied ? <Check className={TRAILING} /> : <Copy className={TRAILING} />}
    </button>
  )
}

/**
 * The ways to reach me on /contact: email first, then each profile with its
 * handle in mono at the right and an arrow that eases out on hover. Takes
 * plain, public link data only; never the email.
 */
export function ContactChannels({ channels }: { channels: Channel[] }) {
  return (
    <HoverHighlight>
      <ul className="flex flex-col">
        <li>
          <EmailRow />
        </li>
        {channels.map((channel) => {
          const Icon = channel.icon ? ICONS[channel.icon] : null
          return (
            <li key={channel.href}>
              <a
                href={channel.href}
                target="_blank"
                rel="noopener noreferrer"
                data-highlight-item=""
                className={ROW}
              >
                {Icon ? <Icon className={ICON} /> : <span className="size-4" />}
                <span className="text-foreground">{channel.label}</span>
                <span className={VALUE}>{channel.handle}</span>
                <ArrowUpRight
                  aria-hidden
                  className={`${TRAILING} transition-transform duration-150 group-data-highlighted:translate-x-0.5 group-data-highlighted:-translate-y-0.5`}
                />
              </a>
            </li>
          )
        })}
      </ul>
    </HoverHighlight>
  )
}
