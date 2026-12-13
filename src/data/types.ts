/**
 * Shared content types and helpers.
 *
 * PRIVACY: like the rest of `data/`, this module backs the server-only content
 * graph. It only declares types and a pure helper (no secret values), but keep
 * the import rule in mind — content *values* live in the sibling section files
 * and must never reach a `"use client"` module.
 */

// Type-only import: erased at compile time, so it pulls no runtime code from the
// client component and keeps this module off the client bundle's import graph.
import type { ExperienceItemType } from "@/components/home/experience/work-experience"

export type { ExperienceItemType }

export interface ExperienceItem {
  range: string
  role: string
  company: string
  /** External URL for the company — wraps the company name in a link. */
  href?: string
  /** path under /public, e.g. "/logos/foo.png" — shown next to the company */
  logo?: string
  /**
   * path under /public, e.g. "/previews/foo.png" — the screenshot the hover
   * preview parks in the page gutter while the row is hovered.
   */
  preview?: string
  description: string
}

export interface Venture {
  name: string
  description: string
  /** external/live URL — used as the fallback link when `slug` is absent */
  href: string
  /**
   * Slug of the matching MDX project in `content/project/`. When set, the
   * homepage entry links to the internal `/project/<slug>` detail page instead
   * of opening `href` in a new tab.
   */
  slug?: string
  /** path under /public, e.g. "/icons/foo.png" — the square icon on the left */
  icon?: string
  /**
   * Set for transparent artwork with no tile of its own: the card sits it on a
   * padded white rounded square so it matches icons that ship one (R2 Manager).
   */
  iconPlate?: boolean
  /** path under /public, e.g. "/previews/foo.png" */
  preview?: string
  /** the year it shipped, shown at the end of its home-page row */
  year: string
}

/** A link in the home page's "Elsewhere" grid: a page, and a line on it. */
export interface ElsewhereLink {
  label: string
  description: string
  /** an internal path, e.g. "/about" or "/contact" */
  href: string
}

/** One agent skill on the /skills page. */
export interface Skill {
  /** the skill's folder name, which is also how it is invoked */
  name: string
  description: string
  /** public source, once there is one */
  href?: string
}

/** A titled group of skills on the /skills page. */
export interface SkillGroup {
  title: string
  items: Skill[]
}

export interface Achievement {
  /**
   * "Event — Result". The em dash splits it and the row reads the two as one
   * sentence, "Result at Event".
   */
  title: string
  description: string
  /**
   * A podium finish, drawn as a medal on a ribbon: gold for the winner, silver
   * for the 1st runner-up, bronze for the 2nd runner-up.
   */
  medal?: "gold" | "silver" | "bronze"
  /**
   * Without a medal: a short mark stamped on a plain pin, e.g. "250+". A "★"
   * is drawn as a star, so a rating reads "2★".
   */
  mark?: string
  /**
   * path under /public, e.g. "/achievements/foo.png" — the event's logo, shown
   * in the badge's place when there is neither a medal nor a mark
   */
  image?: string
  /** Path under /public for the icon displayed beside the achievement name. */
  icon?: string
}

export interface StackItem {
  name: string
}

/**
 * A bio is a list of paragraphs; each paragraph is a list of inline segments.
 * Plain strings render as text; objects render as inline chips/links.
 */
export type BioSegment =
  | string
  | {
      type: "link"
      text: string
      href: string
      logo?: string
      /**
       * Inline badge style (home hero). "current" sits on a soft pill wash,
       * "past" starts greyscale and colours on hover, "project" shows the app
       * icon at full colour. Omit for the plain accent chip.
       */
      badge?: "current" | "past" | "project"
      /** screenshot under /public shown in a card above the badge on hover */
      preview?: string
    }
  | { type: "tag"; text: string }
  /**
   * A place named in the bio ("Dhaka, Bangladesh"). On the home page,
   * hovering it opens a card with a dotted globe that flies in to a pin at
   * `lonlat` (longitude, latitude).
   */
  | { type: "place"; text: string; lonlat: readonly [number, number] }

export type BioParagraph = BioSegment[]

/** Flatten a bio paragraph to plain text (for metadata, alt text, etc.). */
export function bioText(paragraph: BioParagraph): string {
  return paragraph
    .map((seg) => (typeof seg === "string" ? seg : seg.text))
    .join("")
}

export interface SocialLink {
  label: string
  href: string
  icon?: "linkedin" | "github" | "x"
}

export interface Profile {
  name: string
  role: string
  /**
   * One third-person sentence or two about you. The site's meta description,
   * the llms.txt summary and the schema.org Person description all read it,
   * so search and answer engines see one consistent statement.
   */
  summary: string
  /** path under /public, e.g. "/avatar.jpg" */
  avatar: string
  /** cursor-tracking mascot: two 3x3 sprite sheets under /public */
  mascot?: { directions: string; reactions: string }
  /** bio paragraphs; each is a list of inline segments (text/link/tag) */
  bio: BioParagraph[]
  verified: boolean
  /** icon-only links rendered as tiles under the hero bio */
  socials: SocialLink[]
}

export interface Experience {
  items: ExperienceItem[]
}

export interface Personal {
  intro: string
  // Intrinsic dimensions reserve space for each uncropped photo.
  photos: {
    src: string
    width: number
    height: number
    caption?: string
    // Description used as the image's alt text.
    title?: string
  }[]
  instagram?: string
  spotify?: string
}

export interface Contact {
  /** the lead under the /contact heading; also its meta description */
  intro: string
  /** rows on /contact, after the email row */
  socials: SocialLink[]
  quote: string
}

export interface SiteContent {
  estYear: string
  profile: Profile
  /** consumed server-side / via the getContactEmail server action only */
  email: string
  experience: Experience
  /** Full work history for the dedicated /work page (richer than `experience`). */
  work: ExperienceItemType[]
  /** Education history for the /work page, modeled with the same shape. */
  education: ExperienceItemType[]
  stuffIDo: string
  stack: StackItem[]
  ventures: Venture[]
  achievements: Achievement[]
  /** the home page's "Elsewhere" grid of links to the site's other pages */
  elsewhere: ElsewhereLink[]
  personal: Personal
  contact: Contact
  /** /about page copy: long bio, the two rails, and the link list */
  about: About
  /** the three-up pitch block rendered by `<CapabilityCards />` */
  capabilities: Capabilities
  /** the DevTools console greeting printed by `<ConsoleGreeting />` */
  consoleGreeting: ConsoleGreeting
}

/** Copy unique to the console greeting; the rest is read from other slices. */
export interface ConsoleGreeting {
  /** multi-line ASCII art printed first */
  banner: string
  /** bold one-liner under the banner */
  tagline: string
  /** muted aside under the intro */
  aside: string
  /** global name for the commands, e.g. "joy" → `joy.help()` */
  handle: string
}

/** Icon key for an about-page link row; resolved to a glyph in the component. */
export type LinkIcon = "email" | "x" | "github" | "linkedin" | "website"

export interface AboutLink {
  label: string
  /**
   * What shows on the right of the row — a handle, not an address. The email
   * row is special-cased: it copies through the server action instead of
   * linking, so the address never reaches the rendered HTML.
   */
  value: string
  href?: string
  icon: LinkIcon
}

export interface About {
  /** greeting beside the avatar, e.g. "Hey I'm Ada" */
  greeting: string
  /** playful caption under the greeting; doubles as the link home */
  caption: string
  /** longer-form bio, independent of the short one in `profile` */
  bio: BioParagraph[]
  whatIDo: string[]
  interests: string[]
  links: AboutLink[]
}

/** Icon key for a "what I bring" bullet, resolved in the component. */
export type CapabilityIcon =
  | "design"
  | "database"
  | "code"
  | "ship"
  | "research"
  | "growth"

/**
 * Data behind `<CapabilityCards />` — the three-up pitch block. It is a
 * standalone component, so this stays a self-contained slice rather than being
 * spread across the other sections.
 */
export interface Capabilities {
  /** the accent half renders in italic serif, as the closing clause */
  stat: { value: string; label: string }
  bring: { label: string; items: { text: string; icon: CapabilityIcon }[] }
  /** the dark panel: a claim plus the two ends of the range it moves */
  pitch: { text: string; from: string; to: string }
  testimonial: {
    brand: string
    /** path under /public; falls back to the brand initial when absent */
    brandLogo?: string
    quote: string
    /** tail of the quote, rendered emphasised */
    highlight: string
    author: string
    role: string
    /** path under /public; falls back to initials when absent */
    avatar?: string
  }
}
