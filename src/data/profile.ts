import type { Profile } from "./types"

export const profile: Profile = {
  name: "Sayeed Joy",
  role: "Software Engineer",
  summary:
    "Software Engineer building for web, mobile, and backend. Co-founder & ex-CTO of Rumor Scanner. Now building Link Arena.",
  avatar: "/photos/joy-1.webp",
  mascot: {
    directions: "/mascots/joy-directions.webp",
    reactions: "/mascots/joy-reactions.webp",
  },
  // The home intro, in the reference's shape: where you are, what you do
  // now and before, what you build on the side, how you started. A `link`
  // with a `logo` reads as its mark plus the name; one with a `preview`
  // opens a card of the site on hover. A `place` opens a globe.
  bio: [
    [
      "I am a software engineer based in ",
      { type: "place", text: "Dhaka, Bangladesh", lonlat: [90.4125, 23.8103] },
      ".",
    ],
    [
      "Currently, I work as a software engineer building enterprise SaaS systems. Before that, I co-founded ",
      {
        type: "link",
        text: "Rumor Scanner",
        href: "https://en.wikipedia.org/wiki/Rumor_Scanner_Bangladesh",
        logo: "/rs.jpg",
      },
      ", a fact-checking organization in Bangladesh, and as its CTO scaled it to 100K+ monthly active users.",
    ],
    [
      "On the side, I love building useful tools — currently working on ",
      {
        type: "link",
        text: "Link Arena",
        href: "https://linkarena.app/",
        logo: "/projects/linkarena-icon.svg",
        preview: "/projects/hover/linkarena-preview.webp",
      },
      ", ",
      {
        type: "link",
        text: "Port Baba",
        href: "/project/portbaba",
        logo: "/projects/portbaba.svg",
      },
      ", and ",
      {
        type: "link",
        text: "R2 Manager",
        href: "/project/r2-manager",
        logo: "/projects/r2manager.ico",
        preview: "/projects/hover/r2manager-preview.webp",
      },
      ".",
    ],
    [
      "I taught myself to code in high school, and in college I was actively into competitive programming and the ACM-ICPC. I've also competed in five hackathons and won multiple of them.",
    ],
  ],
  verified: true,
  socials: [
    { label: "GitHub", href: "https://github.com/sayeedjoy", icon: "github" },
    {
      label: "LinkedIn",
      href: "https://linkedin.com/in/sayeedjoy",
      icon: "linkedin",
    },
    { label: "X", href: "https://x.com/sayeedjoydev", icon: "x" },
  ],
}
