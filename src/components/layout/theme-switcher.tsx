"use client"

import type { JSX } from "react"
import { motion } from "motion/react"
import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react"
import { useTheme } from "next-themes"

import { useIsMounted } from "@/hooks/use-is-mounted"
import { playThemeSound } from "@/lib/theme-sound"

// The segmented system / light / dark pill for the mobile menu. Its sliding
// highlight is a `motion` shared-layout animation, so the mobile menu loads
// this file only when it opens (mobile-nav.tsx). The navbar's single-icon
// toggle lives in theme-toggle.tsx and doesn't load `motion`.

function ThemeOption({
  icon,
  value,
  isActive,
  onClick,
}: {
  icon: JSX.Element
  value: string
  isActive?: boolean
  onClick: (value: string) => void
}) {
  return (
    <button
      data-active={isActive}
      className="relative flex size-8 items-center justify-center rounded-full text-muted-foreground transition-[color] hover:text-foreground data-[active=true]:text-foreground [&_svg]:size-4"
      role="radio"
      aria-checked={isActive}
      aria-label={`Switch to ${value} theme`}
      onClick={() => onClick(value)}
    >
      {icon}

      {isActive && (
        <motion.span
          layoutId="theme-option"
          transition={{ type: "spring", bounce: 0.3, duration: 0.6 }}
          className="absolute inset-0 rounded-full border"
        />
      )}
    </button>
  )
}

const THEME_OPTIONS = [
  {
    icon: <MonitorIcon />,
    value: "system",
  },
  {
    icon: <SunIcon />,
    value: "light",
  },
  {
    icon: <MoonIcon />,
    value: "dark",
  },
]

// Full three-way control (system / light / dark). Used in the mobile menu,
// where there's room for the segmented pill and no `D` hotkey to fall back on.
function ThemeSwitcher() {
  const { theme, setTheme } = useTheme()
  // Theme is only known on the client; render the controls after mount so the
  // active state doesn't mismatch the server-rendered HTML.
  const isMounted = useIsMounted()

  if (!isMounted) {
    return <div className="flex h-8 w-24" />
  }

  return (
    <motion.div
      key={String(isMounted)}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="inline-flex items-center overflow-clip rounded-full bg-background inset-ring-1 inset-ring-border"
      role="radiogroup"
    >
      {THEME_OPTIONS.map((option) => (
        <ThemeOption
          key={option.value}
          icon={option.icon}
          value={option.value}
          isActive={theme === option.value}
          onClick={(value) => {
            playThemeSound()
            setTheme(value)
          }}
        />
      ))}
    </motion.div>
  )
}

export { ThemeSwitcher }
