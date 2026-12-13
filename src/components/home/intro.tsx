import Image from "next/image"
import Link from "next/link"

import { ArrowRight, ArrowUpRight } from "lucide-react"

import { PlaceCard } from "@/components/home/place-card"
import type { BioSegment, Venture } from "@/data/content"
import content from "@/data/content"
import { cn } from "@/lib/utils"

type LinkSegment = Extract<BioSegment, { type: "link" }>

/** Inline style that staggers a block's `animate-enter` fade-up. */
const enter = (delay: number) =>
  ({ "--enter-delay": `${delay}s` }) as React.CSSProperties

/* "linkarena.app", "github.com/sayeedjoy/portbaba". */
function domainOf(href: string) {
  const url = new URL(href)
  const path =
    url.hostname === "github.com" ? url.pathname.replace(/\/+$/, "") : ""
  return url.hostname.replace(/^www\./, "") + path
}

/* The project a bio link points at, by its live URL or its project page,
   so its preview card can borrow the project's line and domain. */
function ventureFor(href: string): Venture | undefined {
  return content.ventures.find(
    (v) => v.href === href || (v.slug && `/project/${v.slug}` === href)
  )
}

/* The 18px app-icon mark set in a line of text, centred on the lowercase
   letters, with a faint 1px edge drawn over the image. */
function InlineMark({ src, className }: { src: string; className?: string }) {
  return (
    // oxlint-disable-next-line nextjs/no-img-element -- an 18px mark inline in a sentence; next/image's wrapper would break the line box
    <img
      src={src}
      alt=""
      width={18}
      height={18}
      decoding="async"
      draggable={false}
      className={cn(
        "inline-block size-[18px] rounded-[7px] object-cover align-[-0.225em] outline-1 -outline-offset-1 outline-black/7.5 dark:outline-white/10",
        className
      )}
    />
  )
}

function Anchor({
  href,
  className,
  children,
  ...props
}: React.ComponentProps<"a"> & { href: string }) {
  return href.startsWith("/") ? (
    <Link href={href} className={className} {...props}>
      {children}
    </Link>
  ) : (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      {...props}
    >
      {children}
    </a>
  )
}

/* The card that rises under a bio link on hover or keyboard focus (CSS
   only: `.preview` in globals.css): the site's screenshot, its mark, name
   and domain, and one line on what it is. Only the screenshot is a link,
   and under the pointer a link-out arrow rises into its centre. It repeats
   what the link says, so screen readers and the keyboard skip it. */
function PreviewCard({ seg }: { seg: LinkSegment }) {
  if (!seg.preview) return null
  const venture = ventureFor(seg.href)
  // The live site's domain, even when the link opens the project page here.
  const site = venture?.href ?? (seg.href.startsWith("/") ? null : seg.href)
  const Arrow = seg.href.startsWith("/") ? ArrowRight : ArrowUpRight
  return (
    <span aria-hidden="true" className="preview-card">
      <span className="preview-surface">
        <Anchor
          href={seg.href}
          tabIndex={-1}
          draggable={false}
          className="preview-link relative block overflow-hidden rounded-[12px]"
        >
          {/* The card is only hidden (it has to stay in layout to animate),
              so a lazy image beside the bio still loads with the page. The
              optimizer keeps that cost to a card-sized file, not the full
              screenshot. */}
          <Image
            src={seg.preview}
            alt=""
            width={640}
            height={320}
            sizes="18rem"
            fetchPriority="low"
            draggable={false}
            className="preview-still block aspect-2/1 w-full rounded-[12px] object-cover object-top"
          />
          <span className="absolute inset-0 grid place-items-center">
            <span className="preview-open grid size-8 place-items-center rounded-full bg-popover/85 text-foreground shadow-(--raised-shadow) backdrop-blur-sm">
              <Arrow className="size-3.5" />
            </span>
          </span>
        </Anchor>
        <span className="block px-2 pt-2.5 pb-1.5">
          <span className="flex items-center gap-2">
            {seg.logo ? (
              <InlineMark src={seg.logo} className="shrink-0" />
            ) : null}
            <span className="font-medium text-foreground">{seg.text}</span>
            {site ? (
              <span className="ml-auto text-xs text-neutral-400 dark:text-neutral-500">
                {domainOf(site)}
              </span>
            ) : null}
          </span>
          {venture ? (
            <span className="mt-1.5 block text-pretty first-letter:uppercase">
              {venture.description}
            </span>
          ) : null}
        </span>
      </span>
    </span>
  )
}

/* A name in the bio: its mark and the name in the foreground's ink, kept
   together on one line. Pointing at it eases it back to 72%. A link with no
   mark ends on a small ↗ when it leaves the site. */
function IntroLink({ seg }: { seg: LinkSegment }) {
  const link = (
    <Anchor
      href={seg.href}
      className={cn(
        "intro-link rounded-[5px] font-medium text-foreground",
        seg.logo && "whitespace-nowrap"
      )}
    >
      {seg.logo ? (
        <InlineMark src={seg.logo} className="mr-[0.3em] ml-[0.08em]" />
      ) : null}
      {seg.text}
      {!seg.logo && !seg.href.startsWith("/") ? (
        <span aria-hidden="true" className="intro-link-arrow">
          ↗
        </span>
      ) : null}
    </Anchor>
  )
  if (!seg.preview) return link
  return (
    <span className="preview">
      {link}
      <PreviewCard seg={seg} />
    </span>
  )
}

/**
 * The home bio, in the reference site's shape: plain sentences a step
 * brighter than the page's muted grey, with each name set as its mark and
 * the name, a preview card of the site under the ones that have one, and
 * the place opening a globe.
 */
export function Intro() {
  const { bio } = content.profile
  return (
    <div className="intro mt-6 flex flex-col gap-4 text-base text-fg-3">
      {bio.map((paragraph, i) => (
        <p key={i} className="animate-enter" style={enter(0.05 + i * 0.07)}>
          {paragraph.map((seg, j) => {
            if (typeof seg === "string") return <span key={j}>{seg}</span>
            if (seg.type === "place")
              return <PlaceCard key={j} text={seg.text} lonlat={seg.lonlat} />
            if (seg.type === "link") return <IntroLink key={j} seg={seg} />
            return (
              <span key={j} className="font-medium text-foreground">
                {seg.text}
              </span>
            )
          })}
        </p>
      ))}
    </div>
  )
}
