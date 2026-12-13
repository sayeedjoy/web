"use client"

import * as React from "react"
import { Check } from "lucide-react"

import { getContactEmail } from "@/app/actions"
import { MailIcon } from "@/components/icons/social-icons"
import { cn } from "@/lib/utils"

/* Copies text the address of which arrives later, still inside the click.
   Safari only lets a page write the clipboard during the gesture itself, and
   the address comes from a server action, so the clipboard is handed a
   promise of it at once (ClipboardItem), which it waits on. Browsers without
   that take the plain write after the fetch, then the old copy command. */
export async function copyLater(text: Promise<string>) {
  if (typeof ClipboardItem !== "undefined" && navigator.clipboard?.write) {
    try {
      const blob = text.then((t) => new Blob([t], { type: "text/plain" }))
      await navigator.clipboard.write([
        new ClipboardItem({ "text/plain": blob }),
      ])
      return true
    } catch {
      // Fall through to the plain write.
    }
  }
  const value = await text
  try {
    await navigator.clipboard.writeText(value)
    return true
  } catch {
    const area = document.createElement("textarea")
    area.value = value
    area.setAttribute("readonly", "")
    area.style.position = "fixed"
    area.style.opacity = "0"
    document.body.append(area)
    area.select()
    // oxlint-disable-next-line typescript/no-deprecated -- last-resort copy for browsers without the async clipboard
    const ok = document.execCommand("copy")
    area.remove()
    return ok
  }
}

/**
 * The header's mail icon: a click copies the contact email straight away,
 * and the glyph turns into a check while "Copied" shows under it. The
 * address comes from the server action at click time, so it never ships in
 * props or HTML.
 */
export function CopyEmailIcon({ className }: { className?: string }) {
  const [copied, setCopied] = React.useState(false)
  const timer = React.useRef(0)
  React.useEffect(() => () => window.clearTimeout(timer.current), [])

  async function onClick() {
    if (!(await copyLater(getContactEmail()))) return
    setCopied(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setCopied(false), 1400)
  }

  const glyph =
    "col-start-1 row-start-1 size-3.5 transition-[opacity,filter,scale] duration-200 ease-(--ease-emphasized)"

  return (
    <button
      type="button"
      aria-label={copied ? "Copied" : "Copy email address"}
      data-highlight-item=""
      onClick={onClick}
      className={cn("relative", className, "grid place-items-center")}
    >
      <MailIcon className={cn(glyph, copied && "scale-50 opacity-0 blur-xs")} />
      <Check
        aria-hidden="true"
        className={cn(
          glyph,
          "text-emerald-600 dark:text-emerald-300",
          copied
            ? "scale-100 opacity-100 delay-50"
            : "scale-50 opacity-0 blur-xs"
        )}
      />
      <span
        aria-live="polite"
        className={cn(
          "pointer-events-none absolute top-full left-1/2 mt-1 -translate-x-1/2 rounded-full bg-foreground px-1.5 py-0.5 text-[11px] leading-none font-medium whitespace-nowrap text-background transition-[opacity,translate] duration-200 ease-(--ease-emphasized)",
          copied ? "translate-y-0 opacity-100" : "-translate-y-1 opacity-0"
        )}
      >
        {copied ? "Copied" : ""}
      </span>
    </button>
  )
}
