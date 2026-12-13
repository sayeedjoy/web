"use client"

import { useEffect, useRef, useState } from "react"
import dynamic from "next/dynamic"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { X } from "lucide-react"

// The switcher animates with `motion`; loading it when the menu first opens
// keeps that runtime off every page. The placeholder matches its size.
const ThemeSwitcher = dynamic(
  () =>
    import("@/components/layout/theme-switcher").then((m) => m.ThemeSwitcher),
  { loading: () => <div className="flex h-8 w-24" /> }
)

type NavLink = { label: string; href: string }

// Custom hamburger glyph (uneven stacked bars) used for the mobile menu toggle.
function MenuIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
    >
      <path fill="currentColor" d="M16 18v2H5v-2zm5-7v2H3v-2zm-2-7v2H8V4z" />
    </svg>
  )
}

// Client island: the toggle needs state, so it lives outside the server-rendered
// Navbar. Links are non-sensitive and passed in as plain props.
export function MobileNav({ links }: { links: NavLink[] }) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const rootRef = useRef<HTMLDivElement>(null)

  // Close the menu whenever the route changes (e.g. browser back/forward).
  // Adjusting state during render off a tracked previous value is React's
  // recommended pattern over a setState-in-effect.
  const [lastPathname, setLastPathname] = useState(pathname)
  if (pathname !== lastPathname) {
    setLastPathname(pathname)
    setOpen(false)
  }

  // Lock body scroll and allow Escape to dismiss while the menu is open.
  useEffect(() => {
    if (!open) {
      return
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false)
      }
    }

    // Dismiss when a tap/click lands outside the toggle button and panel.
    function onPointerDown(event: PointerEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }

    window.addEventListener("keydown", onKeyDown)
    document.addEventListener("pointerdown", onPointerDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener("keydown", onKeyDown)
      document.removeEventListener("pointerdown", onPointerDown)
    }
  }, [open])

  return (
    <div ref={rootRef} className="sm:hidden">
      <button
        type="button"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="relative z-40 -mr-2 inline-flex items-center justify-center p-2 text-muted-foreground transition-colors hover:text-foreground"
      >
        {open ? <X className="size-4" /> : <MenuIcon className="size-4" />}
      </button>

      {open ? (
        <div className="absolute inset-x-0 top-full z-40 border-b border-border bg-background/95 backdrop-blur-sm">
          <ul className="column flex flex-col gap-1 py-4">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="block py-2 text-muted-foreground transition-colors hover:text-foreground"
                >
                  {link.label}
                </Link>
              </li>
            ))}
            {/* Mobile users have no keyboard, so the desktop `D` hotkey isn't
                reachable — expose the full switcher here. */}
            <li className="mt-2 border-t border-border pt-3">
              <ThemeSwitcher />
            </li>
          </ul>
        </div>
      ) : null}
    </div>
  )
}
