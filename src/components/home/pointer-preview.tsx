"use client"

import * as React from "react"
import { createPortal } from "react-dom"

export type PreviewItem = {
  /** matches the `data-preview` value on the row it belongs to */
  key: string
  src: string
  caption: React.ReactNode
}

const HOVER = "(hover: hover) and (pointer: fine)"

// Whether this device hovers, as a store: false on the server (there is no
// <body> to portal into there either), live on the client.
const subscribeHover = (onChange: () => void) => {
  const query = window.matchMedia(HOVER)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

/**
 * The reference site's project card: it follows the pointer over a list.
 * A row opts in with `data-preview="<key>"` on any element inside its <li>.
 * The card fades and grows in from 96% out of a faint blur, trails the
 * pointer by a short ease (each frame closes a fifth of the gap), crossfades
 * to the hovered row's screenshot, and fades out when the pointer leaves or
 * the page scrolls. A row without a screenshot hides it.
 *
 * Only on a device that hovers; under reduced motion it sits beside the
 * pointer without trailing. Screenshots load once the page is idle, or on
 * the first pointer over the list, so they never compete with first paint.
 */
export function PointerPreview({
  items,
  children,
}: {
  items: readonly PreviewItem[]
  children: React.ReactNode
}) {
  const list = React.useRef<HTMLDivElement>(null)
  const card = React.useRef<HTMLDivElement>(null)
  const [active, setActive] = React.useState<string | null>(null)
  const [warm, setWarm] = React.useState(false)
  const canHover = React.useSyncExternalStore(
    subscribeHover,
    () => window.matchMedia(HOVER).matches,
    () => false
  )

  React.useEffect(() => {
    if (!canHover) return
    const root = list.current
    const onEnter = () => setWarm(true)
    root?.addEventListener("pointerenter", onEnter, { once: true })
    // Safari has no requestIdleCallback; a plain delay stands in for it.
    const hasIdle = typeof window.requestIdleCallback === "function"
    const idle = hasIdle
      ? window.requestIdleCallback(() => setWarm(true), { timeout: 4000 })
      : window.setTimeout(() => setWarm(true), 2000)
    return () => {
      root?.removeEventListener("pointerenter", onEnter)
      if (hasIdle) window.cancelIdleCallback(idle)
      else window.clearTimeout(idle)
    }
  }, [canHover])

  React.useEffect(() => {
    const root = list.current
    const el = card.current
    if (!root || !el || !canHover) return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")
    let frame = 0
    let shown = false
    const target = { x: 0, y: 0 }
    const at = { x: 0, y: 0 }

    const draw = () => {
      frame = 0
      const ease = reduced.matches ? 1 : 0.2
      at.x += (target.x - at.x) * ease
      at.y += (target.y - at.y) * ease
      el.style.translate = `${at.x}px ${at.y}px`
      if (Math.abs(target.x - at.x) + Math.abs(target.y - at.y) > 0.5)
        frame = requestAnimationFrame(draw)
    }
    const onMove = (e: PointerEvent) => {
      const row =
        e.target instanceof Element
          ? e.target.closest("li")?.querySelector<HTMLElement>("[data-preview]")
          : null
      // Beside the pointer, never off the right edge: past it, flip left.
      const width = el.offsetWidth
      const right = e.clientX + 24 + width < window.innerWidth - 16
      target.x = right ? e.clientX + 24 : e.clientX - 24 - width
      target.y = e.clientY - el.offsetHeight / 2
      el.style.transformOrigin = right ? "left center" : "right center"
      if (!shown) {
        at.x = target.x
        at.y = target.y
        shown = true
      }
      setActive(row?.dataset.preview ?? null)
      if (!frame) frame = requestAnimationFrame(draw)
    }
    const onLeave = () => {
      shown = false
      setActive(null)
    }
    root.addEventListener("pointermove", onMove)
    root.addEventListener("pointerleave", onLeave)
    window.addEventListener("scroll", onLeave, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      root.removeEventListener("pointermove", onMove)
      root.removeEventListener("pointerleave", onLeave)
      window.removeEventListener("scroll", onLeave)
    }
  }, [canHover])

  const open = active !== null && items.some((item) => item.key === active)

  return (
    <>
      <div ref={list}>{children}</div>
      {canHover
        ? createPortal(
            <div
              ref={card}
              aria-hidden="true"
              data-open={open ? "" : undefined}
              className="pointer-preview"
            >
              <div className="pointer-preview-frame">
                {(warm ? items : []).map((item) => (
                  // oxlint-disable-next-line nextjs/no-img-element -- already-compressed WebP, stacked for a crossfade
                  <img
                    key={item.key}
                    src={item.src}
                    alt=""
                    decoding="async"
                    fetchPriority="low"
                    draggable={false}
                    data-shown={item.key === active ? "" : undefined}
                  />
                ))}
              </div>
              <div className="pointer-preview-caption">
                {items.map((item) => (
                  <div
                    key={item.key}
                    data-shown={item.key === active ? "" : undefined}
                  >
                    {item.caption}
                  </div>
                ))}
              </div>
            </div>,
            document.body
          )
        : null}
    </>
  )
}
