"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

// Horizontal scroller you can also drag with the mouse. Touch and trackpads
// keep native scrolling; a mouse drag pans the strip with a little momentum on
// release, then eases onto the nearest card before scroll-snap takes over
// again. A drag never counts as a click, so links inside aren't triggered.
export function DragScroll({
  className,
  children,
  label,
}: {
  className?: string
  children: React.ReactNode
  label: string
}) {
  const ref = React.useRef<HTMLDivElement>(null)
  const drag = React.useRef<{
    x: number
    left: number
    lastX: number
    lastT: number
    v: number
    moved: boolean
  } | null>(null)
  const raf = React.useRef(0)

  React.useEffect(() => () => cancelAnimationFrame(raf.current), [])

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return
    const el = ref.current
    if (!el) return
    cancelAnimationFrame(raf.current)
    drag.current = {
      x: e.clientX,
      left: el.scrollLeft,
      lastX: e.clientX,
      lastT: e.timeStamp,
      v: 0,
      moved: false,
    }
  }

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    const el = ref.current
    if (!d || !el) return
    const dx = e.clientX - d.x
    if (!d.moved && Math.abs(dx) > 4) {
      d.moved = true
      // Snap fights manual scrolling, so it's off while dragging.
      el.style.scrollSnapType = "none"
      el.style.cursor = "grabbing"
      el.setPointerCapture(e.pointerId)
    }
    if (!d.moved) return
    el.scrollLeft = d.left - dx
    const dt = Math.max(e.timeStamp - d.lastT, 1)
    d.v = (e.clientX - d.lastX) / dt // px per ms
    d.lastX = e.clientX
    d.lastT = e.timeStamp
  }

  const end = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    const el = ref.current
    drag.current = null
    if (!d || !el || !d.moved) return
    el.style.cursor = ""
    if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId)

    // Swallow the click that follows a drag so a card's link doesn't fire.
    const block = (ev: MouseEvent) => {
      ev.preventDefault()
      ev.stopPropagation()
    }
    el.addEventListener("click", block, { capture: true, once: true })
    window.setTimeout(
      () => el.removeEventListener("click", block, { capture: true }),
      0
    )

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let v = reduce ? 0 : d.v * 16 // px per frame
    const glide = () => {
      v *= 0.92
      el.scrollLeft -= v
      if (Math.abs(v) > 0.5) {
        raf.current = requestAnimationFrame(glide)
        return
      }
      // Ease onto the nearest card, then restore snap (restoring it straight
      // away would jump there instantly).
      const box = el.getBoundingClientRect()
      let target = el.scrollLeft
      let best = Infinity
      for (const child of Array.from(el.children)) {
        const left =
          el.scrollLeft + child.getBoundingClientRect().left - box.left
        if (Math.abs(left - el.scrollLeft) < best) {
          best = Math.abs(left - el.scrollLeft)
          target = left
        }
      }
      el.scrollTo({ left: target, behavior: reduce ? "auto" : "smooth" })
      window.setTimeout(() => {
        if (!drag.current) el.style.scrollSnapType = ""
      }, 450)
    }
    raf.current = requestAnimationFrame(glide)
  }

  return (
    <div
      ref={ref}
      role="group"
      aria-label={label}
      tabIndex={0}
      className={cn(
        "cursor-grab select-none focus-visible:outline-hidden",
        className
      )}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={end}
      onPointerCancel={end}
      onDragStart={(e) => e.preventDefault()}
    >
      {children}
    </div>
  )
}
