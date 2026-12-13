"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

type Box = { x: number; y: number; width: number; height: number }

/* How long the surface takes to glide to the next item, in ms: 200ms
   between two rows of one size, stretching toward 350ms when it travels
   far or changes shape a lot, so it visibly reshapes instead of snapping. */
function glideMs(from: Box | null, to: Box, base = 200, max = 350) {
  if (!from) return base
  const tall = Math.max(from.height, to.height)
  const reshape = tall > 0 ? Math.abs(from.height - to.height) / tall : 0
  const travel = Math.min(1, Math.hypot(to.x - from.x, to.y - from.y) / 160)
  return Math.round(
    base + (max - base) * Math.min(1, reshape * 1.4 + travel * 0.25)
  )
}

/* The scale that draws a pressed surface in by 1px × 0.5px on each side,
   whatever the row's size. */
function pressScale(width: number, height: number) {
  const sx = width > 0 ? Math.max(0, 1 - 2 / width) : 1
  const sy = height > 0 ? Math.max(0, 1 - 1 / height) : 1
  return `${sx.toFixed(4)} ${sy.toFixed(4)}`
}

/**
 * A list with one shared hover surface, ported from the reference site.
 * Items draw no hover fill of their own: they carry `data-highlight-item`,
 * and one surface behind them slides to the item under the pointer (or the
 * one keyboard focus lands on). It glides from row to row and fades out
 * when the pointer leaves. The item under it gets `data-highlighted`, so
 * its text and arrow react through `group-data-highlighted:`.
 *
 * Mouse and keyboard only: a finger never highlights a row.
 */
export function HoverHighlight({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  const rootRef = React.useRef<HTMLDivElement>(null)
  const surfaceRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const root = rootRef.current
    const surface = surfaceRef.current
    if (!root || !surface) return

    let current: HTMLElement | null = null
    let shown = false
    let last: Box | null = null
    let pointerInside = false

    const itemFrom = (target: EventTarget | null) =>
      target instanceof Element
        ? target.closest<HTMLElement>("[data-highlight-item]")
        : null

    const boxOf = (item: HTMLElement): Box => {
      const r = item.getBoundingClientRect()
      const o = root.getBoundingClientRect()
      return {
        x: r.left - o.left,
        y: r.top - o.top,
        width: r.width,
        height: r.height,
      }
    }

    // The first placement after a hide lands in place and only fades in,
    // so the surface never flies in from the last row it left.
    const place = (item: HTMLElement, instant = false) => {
      if (item !== current) {
        if (current) resize.unobserve(current)
        current?.removeAttribute("data-highlighted")
        item.setAttribute("data-highlighted", "")
        current = item
        resize.observe(item)
      }
      const box = boxOf(item)
      const jump = instant || !shown
      if (jump) surface.style.transition = "opacity 200ms var(--ease-out-soft)"
      else surface.style.setProperty("--glide", `${glideMs(last, box)}ms`)
      last = box
      surface.style.width = `${box.width}px`
      surface.style.height = `${box.height}px`
      surface.style.translate = `${box.x}px ${box.y}px`
      surface.style.borderRadius = getComputedStyle(item).borderRadius
      if (jump) {
        void surface.offsetWidth
        surface.style.transition = ""
      }
      surface.style.opacity = "1"
      shown = true
    }

    const hide = () => {
      if (current) resize.unobserve(current)
      current?.removeAttribute("data-highlighted")
      current = null
      shown = false
      surface.style.opacity = "0"
    }

    // A row that changes size under a resting surface (fonts landing, the
    // column resizing): follow at once. Observing reports a size straight
    // away; only a later change counts.
    const sizes = new WeakMap<Element, string>()
    const resize = new ResizeObserver((entries) => {
      let changed = false
      for (const entry of entries) {
        const size = `${entry.contentRect.width}x${entry.contentRect.height}`
        const before = sizes.get(entry.target)
        sizes.set(entry.target, size)
        if (before !== undefined && before !== size) changed = true
      }
      if (!changed) return
      if (current?.isConnected) place(current, true)
      else if (current) hide()
    })
    resize.observe(root)

    const onOver = (e: PointerEvent) => {
      if (e.pointerType === "touch") return
      pointerInside = true
      const item = itemFrom(e.target)
      if (item && root.contains(item)) place(item)
    }
    const onLeave = (e?: Event) => {
      if (e instanceof PointerEvent && e.pointerType === "touch") return
      pointerInside = false
      const active = document.activeElement
      if (!root.contains(active) || !active?.matches(":focus-visible")) hide()
    }
    const onFocusIn = (e: FocusEvent) => {
      if (!(e.target instanceof HTMLElement)) return
      if (!e.target.matches(":focus-visible")) return
      const item = itemFrom(e.target)
      if (item) place(item)
    }
    const onFocusOut = (e: FocusEvent) => {
      if (pointerInside) return
      if (e.relatedTarget instanceof Node && root.contains(e.relatedTarget))
        return
      hide()
    }

    // A press draws the surface in by a hair, in the frame of the press.
    const release = () => {
      surface.style.removeProperty("scale")
      document.removeEventListener("pointerup", release, true)
      document.removeEventListener("pointercancel", release, true)
    }
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "touch") return
      const item = itemFrom(e.target)
      if (!item || item !== current) return
      surface.style.scale = pressScale(
        surface.offsetWidth,
        surface.offsetHeight
      )
      document.addEventListener("pointerup", release, true)
      document.addEventListener("pointercancel", release, true)
    }

    // A row that moved while the surface was gliding to it: re-land.
    const settle = (e: TransitionEvent) => {
      if (e.target !== surface || !shown || !current) return
      if (!current.isConnected) return hide()
      const box = boxOf(current)
      const [x = "0", y = "0"] = surface.style.translate.split(" ")
      const off =
        Math.abs(parseFloat(x) - box.x) > 0.5 ||
        Math.abs(parseFloat(y) - box.y) > 0.5 ||
        Math.abs(parseFloat(surface.style.width) - box.width) > 0.5 ||
        Math.abs(parseFloat(surface.style.height) - box.height) > 0.5
      if (off) place(current)
    }

    // A pointer that leaves the window without crossing the list's edge.
    const onWindowOut = (e: PointerEvent) => {
      if (e.pointerType !== "touch" && e.relatedTarget === null) onLeave()
    }

    surface.addEventListener("transitionend", settle)
    root.addEventListener("pointerover", onOver)
    root.addEventListener("pointerleave", onLeave)
    root.addEventListener("pointerdown", onDown)
    root.addEventListener("focusin", onFocusIn)
    root.addEventListener("focusout", onFocusOut)
    document.addEventListener("pointerout", onWindowOut)
    window.addEventListener("blur", onLeave)
    return () => {
      resize.disconnect()
      surface.removeEventListener("transitionend", settle)
      root.removeEventListener("pointerover", onOver)
      root.removeEventListener("pointerleave", onLeave)
      root.removeEventListener("pointerdown", onDown)
      root.removeEventListener("focusin", onFocusIn)
      root.removeEventListener("focusout", onFocusOut)
      document.removeEventListener("pointerout", onWindowOut)
      window.removeEventListener("blur", onLeave)
      release()
      current?.removeAttribute("data-highlighted")
    }
  }, [])

  return (
    <div ref={rootRef} className={cn("relative isolate", className)}>
      <div ref={surfaceRef} aria-hidden="true" className="highlight-surface" />
      {children}
    </div>
  )
}
