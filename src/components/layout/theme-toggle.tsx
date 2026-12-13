"use client"

import { useState } from "react"
import { MoonIcon, SunIcon } from "lucide-react"
import { useTheme } from "next-themes"

import { useIsMounted } from "@/hooks/use-is-mounted"
import { playThemeSound } from "@/lib/theme-sound"
import { cn } from "@/lib/utils"

// Compact single-icon theme control for the desktop navbar and the home
// identity row: it shows the theme currently in effect and flips to the other
// one. "system" resolves to whichever the OS asked for, so the first click
// just pins that choice's opposite.
//
// It ships on every page, so the icon swap is a CSS keyframe
// (`animate-theme-icon` in globals.css) rather than `motion`, which would add
// its whole runtime to every route for one 200ms spin.

/**
 * The sun or moon. Keyed on the theme, so a switch remounts it and replays the
 * spin-in. The icon it first mounts with stays still, like `initial={false}`.
 */
function ToggleIcon({ isDark }: { isDark: boolean }) {
  const [firstIsDark] = useState(isDark)
  const [switched, setSwitched] = useState(false)
  // Derived during render (React's documented pattern), not in an effect, so
  // the first switch already animates.
  if (!switched && isDark !== firstIsDark) setSwitched(true)

  return (
    <span
      key={isDark ? "dark" : "light"}
      className={cn(
        "flex items-center justify-center",
        switched && "animate-theme-icon"
      )}
    >
      {isDark ? <MoonIcon /> : <SunIcon />}
    </span>
  )
}

export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme()
  // Theme is only known on the client; render the control after mount so the
  // icon doesn't mismatch the server-rendered HTML.
  const isMounted = useIsMounted()

  if (!isMounted) {
    return <div className="size-8" />
  }

  const isDark = resolvedTheme === "dark"

  return (
    <button
      type="button"
      aria-label={`Switch to ${isDark ? "light" : "dark"} theme`}
      className={cn(
        "relative flex size-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground [&_svg]:size-4",
        className
      )}
      onClick={() => {
        playThemeSound()
        setTheme(isDark ? "light" : "dark")
      }}
    >
      <ToggleIcon isDark={isDark} />
    </button>
  )
}
