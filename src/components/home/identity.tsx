import { BadgeCheck } from "lucide-react"

import { AvatarMascot } from "@/components/home/avatar-mascot"
import { CopyEmailIcon } from "@/components/contact/copy-email-icon"
import { HoverHighlight } from "@/components/site/hover-highlight"
import { TextScramble } from "@/components/home/text-scramble"
import {
  GitHubIcon,
  LinkedInIcon,
  XIcon,
} from "@/components/icons/social-icons"
import { ThemeToggle } from "@/components/layout/theme-toggle"
import content from "@/data/content"

/* The icon buttons on the right, packed edge to edge: ghost buttons whose
   only fill is the row's one sliding hover surface. Quiet grey, brightening
   when it lands. On touch the hit area grows past the 24px box without
   spreading the icons apart. */
const ICON =
  "relative flex size-6 items-center justify-center rounded-full text-fg-2 transition-colors duration-150 data-highlighted:text-foreground [@media(hover:none)]:after:absolute [@media(hover:none)]:after:-inset-2 [@media(hover:none)]:after:content-['']"

const SOCIAL_ICONS = {
  github: GitHubIcon,
  linkedin: LinkedInIcon,
  x: XIcon,
} as const

/**
 * The top of the home page, after the reference site: my photo (in a framed
 * rounded square; a click opens my mascot), the name with the role under
 * it, and the ways to reach me as a row of small icons at the right: mail
 * copies the address, then the socials, then the theme.
 */
export function Identity() {
  const { profile } = content

  return (
    <header className="flex h-11 animate-enter items-center gap-4">
      <div className="flex min-w-0 items-center gap-3">
        <AvatarMascot
          src={profile.avatar}
          name={profile.name}
          mascot={profile.mascot}
        />
        <div className="flex min-w-0 flex-col">
          <h1 className="flex items-center gap-1 text-base leading-5 font-medium whitespace-nowrap text-foreground">
            <TextScramble text={profile.name} />
            {profile.verified ? (
              <BadgeCheck
                className="size-4 shrink-0 fill-sky-500 text-background"
                aria-label="Verified"
                role="img"
              />
            ) : null}
          </h1>
          <p className="truncate text-sm leading-[18px] text-fg-2">
            {profile.role}
          </p>
        </div>
      </div>

      <HoverHighlight className="ml-auto flex shrink-0 items-center">
        <CopyEmailIcon className={ICON} />
        {profile.socials.map((social) => {
          const Icon = social.icon ? SOCIAL_ICONS[social.icon] : null
          if (!Icon) return null
          return (
            <a
              key={social.href}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={social.label}
              data-highlight-item=""
              className={ICON}
            >
              <Icon className="size-3.5" />
            </a>
          )
        })}
        <span data-highlight-item="" className="rounded-full">
          <ThemeToggle className="size-6 text-fg-2 hover:text-foreground [&_svg]:size-3.5" />
        </span>
      </HoverHighlight>
    </header>
  )
}
