import Link from "next/link"

import content from "@/data/content"
import { MobileNav } from "@/components/layout/mobile-nav"
import { ThemeToggle } from "@/components/layout/theme-toggle"

// Hrefs are absolute (prefixed with "/") so they resolve from any route.
const NAV_LINKS = [
  { label: "about", href: "/about" },
  { label: "project", href: "/project" },
  { label: "uses", href: "/uses" },
  { label: "blog", href: "/blog" },
]

// Top bar aligned to the page column (globals.css `column`), as tall as the
// reference header: 72px with its line 28px below the top (60px / 12px on
// phones). Handle on the left; page links and the theme toggle on the right
// (a hamburger menu on phones).
export function Navbar() {
  const handle = content.profile.name.toLowerCase().replace(/\s+/g, "")

  return (
    <header className="relative z-40 w-full animate-enter bg-background">
      <nav className="column flex h-(--header-height) items-center justify-between pt-(--header-inset-top)">
        <Link
          href="/"
          className="flex h-8 items-center text-sm font-medium tracking-tight"
        >
          {handle}
        </Link>
        <div className="hidden items-center gap-4 sm:flex">
          <ul className="flex gap-4 text-sm font-medium tracking-tight">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-neutral-500 transition-colors hover:text-foreground dark:text-neutral-400"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <span className="h-4 w-px bg-border" aria-hidden="true" />
          <ThemeToggle className="-mr-2 text-neutral-400 hover:bg-neutral-200 hover:text-foreground dark:hover:bg-white/10" />
        </div>
        <MobileNav links={NAV_LINKS} />
      </nav>
    </header>
  )
}
