"use client"

import * as React from "react"

import { Globe } from "@/components/home/globe"

/* "23.81° N, 90.41° E": two decimals, hemispheres by letter. */
function formatLonLat([lon, lat]: readonly [number, number]) {
  const ns = `${Math.abs(lat).toFixed(2)}° ${lat >= 0 ? "N" : "S"}`
  const ew = `${Math.abs(lon).toFixed(2)}° ${lon >= 0 ? "E" : "W"}`
  return `${ns}, ${ew}`
}

const isTouch = () => window.matchMedia("(hover: none)").matches

/**
 * A place named in the bio ("Dhaka, Bangladesh"), after the reference site.
 * On hover or keyboard focus a small card rises under it (`.preview` in
 * globals.css): a dotted globe that spins in to a pin on the place, then
 * the place and its coordinates. On a phone a tap opens it, and a second
 * tap, a tap elsewhere or a scroll closes it.
 *
 * The words stay plain text and the card repeats them, so assistive tech
 * skips it. Everything is a span: it lives inside a paragraph.
 */
export function PlaceCard({
  text,
  lonlat,
}: {
  text: string
  lonlat: readonly [number, number]
}) {
  const root = React.useRef<HTMLSpanElement>(null)
  // The globe mounts on the first open, so the page's first load never
  // draws it or fetches the land mask.
  const [armed, setArmed] = React.useState(false)
  const [open, setOpen] = React.useState(false)
  const [openedAt, setOpenedAt] = React.useState(0)
  const isOpen = React.useRef(false)

  const show = React.useCallback(() => {
    setArmed(true)
    if (!isOpen.current) setOpenedAt(performance.now())
    isOpen.current = true
    setOpen(true)
  }, [])
  const hide = React.useCallback(() => {
    isOpen.current = false
    setOpen(false)
  }, [])

  // Keep the open card inside the viewport: it hangs from the start of the
  // words, which can sit near the right edge (always, on a phone).
  React.useLayoutEffect(() => {
    const card = root.current?.querySelector<HTMLElement>(".preview-card")
    const surface = card?.firstElementChild
    if (!card || !surface || !open) return
    card.style.removeProperty("--preview-shift")
    const r = surface.getBoundingClientRect()
    const edge = 16
    const vw = document.documentElement.clientWidth
    let shift = 0
    if (r.right > vw - edge) shift = vw - edge - r.right
    if (r.left + shift < edge) shift = edge - r.left
    if (shift) card.style.setProperty("--preview-shift", `${shift}px`)
  }, [open])

  // On touch, close on a tap elsewhere or a scroll.
  React.useEffect(() => {
    if (!open || !isTouch()) return
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) hide()
    }
    document.addEventListener("pointerdown", onDown, true)
    window.addEventListener("scroll", hide, { passive: true })
    return () => {
      document.removeEventListener("pointerdown", onDown, true)
      window.removeEventListener("scroll", hide)
    }
  }, [open, hide])

  return (
    <span
      ref={root}
      className="preview place"
      data-open={open && isTouch() ? "" : undefined}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") show()
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") hide()
      }}
      onFocus={() => {
        if (!isTouch()) show()
      }}
      onBlur={(e) => {
        if (isTouch() || e.currentTarget.contains(e.relatedTarget)) return
        hide()
      }}
    >
      <span
        tabIndex={0}
        className="place-name rounded-[5px] whitespace-nowrap text-foreground"
        onClick={() => {
          if (!isTouch()) return
          if (isOpen.current) hide()
          else show()
        }}
      >
        {text}
      </span>
      <span aria-hidden="true" className="preview-card">
        <span className="preview-surface">
          <span className="relative block aspect-2/1 w-full overflow-hidden rounded-[12px] bg-muted outline-1 -outline-offset-1 outline-black/7.5 dark:outline-white/10">
            {armed ? (
              <Globe
                open={open}
                openedAt={openedAt}
                pin={lonlat}
                className="globe block size-full"
              />
            ) : null}
          </span>
          <span className="flex items-baseline gap-2 px-2 pt-2.5 pb-1.5">
            <span className="font-medium text-foreground">{text}</span>
            <span className="ml-auto text-xs text-neutral-500 tabular-nums dark:text-neutral-400">
              {formatLonLat(lonlat)}
            </span>
          </span>
        </span>
      </span>
    </span>
  )
}
