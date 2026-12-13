/**
 * Data for the /uses page (desk photo, hardware, software).
 *
 * PRIVACY: like the rest of `data/`, this is server-only content. It holds no
 * secrets — every value here is public — but keep the import rule: it is read by
 * the server-rendered `app/uses/page.tsx`, which passes plain, serializable
 * props down to the `UsesContent` client island. Don't import this module into a
 * `"use client"` file directly.
 *
 * To make it yours: replace the reference items below. Drop matching images into
 * `public/` and the thumbnails fill in automatically; until then a tidy letter
 * placeholder is shown.
 */

/**
 * A point on the hero photo, as a percentage of its width (`x`) and height
 * (`y`) measured from the top-left corner. Items with one get a marker on the
 * photo that lights up together with their row in the list.
 */
export interface Spot {
  x: number
  y: number
}

export interface HardwareItem {
  name: string
  /** what the part is ("CPU", "Keyboard") — rendered as the row's label */
  role: string
  /** optional detail line; leave it out rather than restating the role */
  description?: string
  /** path under /public, e.g. "/gears/monka.webp" */
  image: string
  /** where the item sits in the hero photo; omit when it isn't pictured */
  spot?: Spot
}

export interface SoftwareItem {
  name: string
  /** path under /public, e.g. "/apps/1password.svg" */
  icon: string
  /**
   * Set for single-colour *white* artwork (the "-dark" variants brands ship for
   * dark backgrounds). Those vanish against the light-theme tile, so the grid
   * inverts them in light mode and leaves them untouched in dark mode.
   */
  mono?: boolean
}

export interface UsesData {
  /** one-line summary under the page title */
  intro: string
  hero: { image: string; caption: string }
  /**
   * The desktop build. Its parts sit inside one case, so the photo marks the
   * case once (`spot`, labelled with `name`) rather than each part.
   */
  rig: { name: string; spot?: Spot; parts: HardwareItem[] }
  /** peripherals and carry — everything that isn't inside the case */
  gear: HardwareItem[]
  software: SoftwareItem[]
  /** optional muted note shown under the software grid */
  softwareNote?: string
}

const uses: UsesData = {
  intro: "The desk, the machine under it, and the apps I open every day.",

  hero: {
    image: "/gears/desk.webp",
    caption: "My Desk Setup 2026",
  },

  rig: {
    name: "Desktop PC",
    spot: { x: 69, y: 47 },
    parts: [
      {
        name: "AMD Ryzen 9 7900X3D",
        role: "CPU",
        description: "12 cores, 4.4–5.6GHz, 140MB cache",
        image:
          "/gears/amd-ryzen-9-7900x3d-44ghz-56ghz-12-core-140mb-11701344951-6a37fa279fe74.webp",
      },
      {
        name: "MSI MAG X870 Tomahawk WiFi",
        role: "Motherboard",
        image:
          "/gears/msi-mag-x870-mag-tomahawk-wifi-pcb-design-6a37fa2757f7d.webp",
      },
      {
        name: "G.Skill Trident Z5 Neo RGB",
        role: "Memory",
        description: "DDR5, 2×16GB",
        image: "/gears/trident-z5-neo-01-500x500-6a37fa263eb29.webp",
      },
      {
        name: "GIGABYTE RTX 5060 Ti Gaming OC",
        role: "Graphics",
        description: "16GB VRAM",
        image: "/gears/kv-img-6a37fa27364e2.webp",
      },
    ],
  },

  gear: [
    {
      name: "Monka K75",
      role: "Keyboard",
      image: "/gears/monka.webp",
      spot: { x: 50, y: 69 },
    },
    {
      name: "Logitech G403 Hero",
      role: "Mouse",
      image: "/gears/g403-hero-500x500.png",
      spot: { x: 66, y: 65 },
    },
    {
      name: "Samsung Galaxy S25 Ultra",
      role: "Phone",
      description: "512GB",
      image: "/gears/samsung-galaxy-s25-ultra-sm-s938.jpg",
    },
  ],

  software: [
    { name: "1Password", icon: "/apps/1password.svg" },
    { name: "Android Studio", icon: "/apps/android-studio.svg" },
    { name: "Notion", icon: "/apps/notion.svg" },
    { name: "VS Code", icon: "/apps/visual-studio-code.svg" },
  ],
}

export default uses
