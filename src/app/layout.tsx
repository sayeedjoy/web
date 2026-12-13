import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import localFont from "next/font/local"

import "./globals.css"
import { ConsoleGreeting } from "@/components/layout/console-greeting"
import { ThemeProvider } from "@/components/layout/theme-provider"
import content from "@/data/content"
import { getConsoleGreetingProps } from "@/lib/console-greeting"
import { OG_DEFAULTS, RSS_ALTERNATE } from "@/lib/seo"
import { SITE_URL } from "@/lib/site"
import { cn } from "@/lib/utils"

// Home title names the role too, so the entity and the query match.
const siteTitle = `${content.profile.name} — ${content.profile.role}`

// Browsers keep favicons in a long-lived store keyed by URL that ignores normal
// cache headers, so replacing an icon file in place leaves returning visitors
// on the old (or a failed) copy. Bump this whenever any icon in public/ changes.
const ICON_VERSION = "2"
const icon = (path: string) => `${path}?v=${ICON_VERSION}`

export const metadata: Metadata = {
  // Resolves relative URLs (e.g. frontmatter image paths) in page metadata.
  metadataBase: new URL(SITE_URL),
  // Child pages set a plain string title (e.g. "Uses"); the template renders it
  // as "PAGE NAME - Site Title". The home page falls back to `default`.
  title: {
    default: siteTitle,
    template: `%s - ${content.profile.name}`,
  },
  description: content.profile.summary,
  icons: {
    icon: [
      { url: icon("/favicon.ico"), sizes: "16x16 32x32 48x48" },
      { url: icon("/icon-192.png"), sizes: "192x192", type: "image/png" },
      {
        url: icon("/s-logo-transparent.svg"),
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
    apple: {
      url: icon("/apple-touch-icon.png"),
      sizes: "180x180",
      type: "image/png",
    },
  },
  // No canonical here: it would be inherited by not-found and any page that
  // forgets its own. The home page sets "/"; others go through pageMetadata().
  alternates: { types: RSS_ALTERNATE },
  openGraph: {
    ...OG_DEFAULTS,
    title: {
      default: siteTitle,
      template: `%s - ${content.profile.name}`,
    },
    description: content.profile.summary,
    type: "website",
    url: "/",
  },
  // Card type only: Next fills title/description/images from each page's own
  // openGraph, so the home card never leaks onto other pages.
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
}

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" })

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

// Display face for the /project headings and the home experience titles only
// (one weight, 500). Overused Grotesk is SIL OFL-licensed.
//
// Not preloaded: a preload would put its 39KB on every page's critical path,
// including the many pages that never use it. The browser fetches it when
// text in this face first renders, and `swap` shows the fallback until then.
const fontDisplay = localFont({
  src: "./fonts/OverusedGrotesk-Medium.woff2",
  weight: "500",
  variable: "--font-display",
  display: "swap",
  preload: false,
})

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "antialiased",
        fontMono.variable,
        fontDisplay.variable,
        "font-sans",
        geist.variable
      )}
    >
      {/* suppressHydrationWarning: browser extensions (Grammarly, ColorZilla,
          etc.) inject attributes like `cz-shortcut-listen` onto <body> before
          hydration. The mismatch is external, not from our markup, and this
          only suppresses attribute diffs on <body> itself — not its children. */}
      <body suppressHydrationWarning>
        <ThemeProvider>{children}</ThemeProvider>
        {/* Everything passed here already renders on the page; the email is
            not among it (the console's email() command fetches it on demand). */}
        <ConsoleGreeting {...getConsoleGreetingProps()} />
      </body>
    </html>
  )
}
