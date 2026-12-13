import type { ElsewhereLink } from "./types"

// The "Elsewhere" grid near the bottom of the home page: the site's other
// pages, each with one line on what's there.
export const elsewhere: ElsewhereLink[] = [
  {
    label: "About",
    description: "Who I am and what I care about",
    href: "/about",
  },
  {
    label: "Writing",
    description: "Notes on what I build and learn",
    href: "/blog",
  },
  {
    label: "Components",
    description: "Open-source UI I've built and shared",
    href: "/components",
  },
  {
    label: "Skills",
    description: "Agent skills I write for Claude and Codex",
    href: "/skills",
  },
  {
    label: "Uses",
    description: "The gear and tools I work with",
    href: "/uses",
  },
  {
    label: "Contact",
    description: "Ways to reach me",
    href: "/contact",
  },
]
