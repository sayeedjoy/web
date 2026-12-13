"use client"

import * as React from "react"
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  FileText,
  Link2,
} from "lucide-react"

import {
  ClaudeIcon,
  CursorIcon,
  OpenAIIcon,
  V0Icon,
} from "@/components/icons/ai-icons"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuLinkItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

/**
 * "Copy page" split button with a menu of Markdown and AI-assistant actions,
 * shadcn-docs style. Works on any page that has a Markdown twin
 * (<route>/index.md, see src/proxy.ts): the button copies the twin, and the
 * assistant links point at it.
 *
 * Pass only public URLs. Build the absolute ones on the server from SITE_URL,
 * because this is a client island and SITE_URL is server-only.
 */
export type CopyPageMenuProps = {
  /** Same-origin path of the page's Markdown twin, fetched on copy. */
  markdownPath: string
  /** Absolute URL of the Markdown twin, given to the AI assistants. */
  markdownUrl: string
  /** Absolute canonical URL of the page, for "Copy page link". */
  pageUrl: string
  /**
   * What the page is, used in the menu label ("Ask about this component") and
   * the assistant prompt. Defaults to "page".
   */
  subject?: string
  /**
   * URL of a shadcn registry item. When set, the menu adds "Open in v0", which
   * imports the item's source directly instead of sending a prompt.
   */
  registryUrl?: string
  className?: string
}

const COPIED_MS = 1800

/**
 * Copy the twin's Markdown. Safari only lets an async clipboard write through
 * while the click's user activation lasts, so the fetch goes into a
 * ClipboardItem as a promise instead of being awaited before the write.
 */
async function copyMarkdown(path: string) {
  const text = () =>
    fetch(path).then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      return res.text()
    })

  if (typeof ClipboardItem !== "undefined" && navigator.clipboard.write) {
    const blob = text().then((t) => new Blob([t], { type: "text/plain" }))
    await navigator.clipboard.write([new ClipboardItem({ "text/plain": blob })])
    return
  }
  await navigator.clipboard.writeText(await text())
}

export function CopyPageMenu({
  markdownPath,
  markdownUrl,
  pageUrl,
  subject = "page",
  registryUrl,
  className,
}: CopyPageMenuProps) {
  const [copied, setCopied] = React.useState(false)
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  React.useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current)
    },
    []
  )

  const run = (task: () => Promise<void>) => {
    task()
      .then(() => {
        setCopied(true)
        if (timer.current) clearTimeout(timer.current)
        timer.current = setTimeout(() => setCopied(false), COPIED_MS)
      })
      // Clipboard denied or the twin failed to load: leave the label as is.
      .catch(() => {})
  }

  const copyPage = () => run(() => copyMarkdown(markdownPath))
  const copyText = (text: string) => () =>
    run(() => navigator.clipboard.writeText(text))

  const prompt = encodeURIComponent(
    `I'm looking at this ${subject}: ${markdownUrl}\nHelp me understand it. Be ready to explain concepts, give examples, or help debug based on it.`
  )
  const assistants: {
    label: string
    href: string
    icon: React.ComponentType<{ className?: string }>
  }[] = [
    {
      label: "Open in ChatGPT",
      href: `https://chatgpt.com/?hints=search&q=${prompt}`,
      icon: OpenAIIcon,
    },
    {
      label: "Open in Claude",
      href: `https://claude.ai/new?q=${prompt}`,
      icon: ClaudeIcon,
    },
    {
      label: "Open in Cursor",
      href: `https://cursor.com/link/prompt?text=${prompt}`,
      icon: CursorIcon,
    },
  ]
  if (registryUrl) {
    assistants.push({
      label: "Open in v0",
      href: `https://v0.dev/chat/api/open?url=${encodeURIComponent(registryUrl)}`,
      icon: V0Icon,
    })
  }

  return (
    <div className={cn("inline-flex shrink-0 rounded-lg shadow-xs", className)}>
      <Button
        variant="outline"
        onClick={copyPage}
        className="rounded-r-none border-r-0"
      >
        {copied ? (
          <Check data-icon="inline-start" />
        ) : (
          <Copy data-icon="inline-start" />
        )}
        {copied ? "Copied" : "Copy page"}
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="outline"
              size="icon"
              aria-label="More page actions"
              className="rounded-l-none [&_svg]:transition-transform aria-expanded:[&_svg]:rotate-180"
            />
          }
        >
          <ChevronDown />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-64 p-1.5">
          <DropdownMenuGroup>
            <MenuAction
              icon={Copy}
              title="Copy page as Markdown"
              hint="For LLMs and notes"
              onClick={copyPage}
            />
            <DropdownMenuLinkItem
              href={markdownPath}
              target="_blank"
              rel="noopener"
            >
              <FileText />
              <MenuText title="View as Markdown" hint="Plain text reference" />
              <ArrowUpRight className="ml-auto text-muted-foreground" />
            </DropdownMenuLinkItem>
            <MenuAction
              icon={Link2}
              title="Copy page link"
              onClick={copyText(pageUrl)}
            />
          </DropdownMenuGroup>
          <DropdownMenuSeparator className="my-1.5" />
          <DropdownMenuGroup>
            <DropdownMenuLabel>Ask about this {subject}</DropdownMenuLabel>
            {assistants.map(({ label, href, icon: Icon }) => (
              <DropdownMenuLinkItem
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Icon className="size-4" />
                <span>{label}</span>
                <ArrowUpRight className="ml-auto text-muted-foreground" />
              </DropdownMenuLinkItem>
            ))}
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

function MenuText({ title, hint }: { title: string; hint?: string }) {
  return (
    <span className="flex min-w-0 flex-col">
      <span>{title}</span>
      {hint ? (
        <span className="text-xs text-muted-foreground">{hint}</span>
      ) : null}
    </span>
  )
}

function MenuAction({
  icon: Icon,
  title,
  hint,
  onClick,
}: {
  icon: React.ComponentType<{ className?: string }>
  title: string
  hint?: string
  onClick: () => void
}) {
  return (
    <DropdownMenuItem onClick={onClick}>
      <Icon />
      <MenuText title={title} hint={hint} />
    </DropdownMenuItem>
  )
}
