"use client"

import * as React from "react"
import { ArrowUpRight } from "lucide-react"

import { getContactEmail } from "@/app/actions"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const MESSAGE_MAX = 2000

/* Fields share the shadcn button's focus treatment (ring-3 ring-ring/50) so
   a tab through the form reads as one system. */
const FIELD =
  "w-full rounded-lg border border-border bg-background px-3 text-[15px] text-foreground transition-[border-color,box-shadow] outline-none placeholder:text-muted-foreground/70 hover:border-foreground/20 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"

function Field({
  id,
  label,
  aside,
  children,
}: {
  id: string
  label: string
  aside?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between">
        <label
          htmlFor={id}
          className="text-[14px] leading-5 font-medium text-foreground"
        >
          {label}
        </label>
        {aside}
      </div>
      {children}
    </div>
  )
}

/**
 * The /contact message form. Submits via `mailto:` only: there is no server
 * endpoint, network request, or secret involved, and the note under the
 * button says so. The recipient address is fetched from the server action
 * at submit time, so it is not embedded in the static bundle.
 */
export function ContactForm() {
  const [sending, setSending] = React.useState(false)
  const [length, setLength] = React.useState(0)

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSending(true)
    try {
      const data = new FormData(event.currentTarget)
      const name = String(data.get("name") ?? "").trim()
      const email = String(data.get("email") ?? "").trim()
      const message = String(data.get("message") ?? "").trim()

      const to = await getContactEmail()
      const subject = encodeURIComponent(`Hello from ${name || "your site"}`)
      const body = encodeURIComponent(
        `${message}\n\n— ${name}${email ? ` (${email})` : ""}`
      )
      window.location.href = `mailto:${to}?subject=${subject}&body=${body}`
    } finally {
      setSending(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="contact-name" label="Name">
          <input
            id="contact-name"
            name="name"
            required
            maxLength={120}
            autoComplete="name"
            placeholder="Your name"
            className={cn(FIELD, "h-10")}
          />
        </Field>
        <Field id="contact-email" label="Email">
          <input
            id="contact-email"
            name="email"
            type="email"
            required
            maxLength={254}
            autoComplete="email"
            placeholder="you@example.com"
            className={cn(FIELD, "h-10")}
          />
        </Field>
      </div>
      <Field
        id="contact-message"
        label="Message"
        aside={
          <span className="font-mono text-xs text-muted-foreground tabular-nums">
            {length}/{MESSAGE_MAX}
          </span>
        }
      >
        <textarea
          id="contact-message"
          name="message"
          required
          maxLength={MESSAGE_MAX}
          rows={6}
          placeholder="What's on your mind?"
          onChange={(event) => setLength(event.currentTarget.value.length)}
          className={cn(FIELD, "resize-none py-2.5 leading-relaxed")}
        />
      </Field>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1">
        <Button type="submit" disabled={sending}>
          {sending ? "Opening…" : "Send message"}
          <ArrowUpRight aria-hidden className="size-4" />
        </Button>
        <p className="font-mono text-xs text-muted-foreground">
          Opens in your mail app. Nothing is sent from this site.
        </p>
      </div>
    </form>
  )
}
