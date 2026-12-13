"use client"

import * as React from "react"

/* Fragments whose tops are this close sit on the same line. */
const SAME_LINE = 2

/* A wrapped text box is as wide as the space it wraps in, not its text, so
   the dots after it would start in the empty space at the end of its first
   line. Returns the width of its widest line (null when it's one line). */
function hugWidth(rects: readonly DOMRect[]) {
  const fragments = rects.filter((r) => r.right > r.left)
  if (fragments.length === 0) return null
  const tops: number[] = []
  let left = Infinity
  let right = -Infinity
  for (const r of fragments) {
    if (!tops.some((top) => Math.abs(top - r.top) <= SAME_LINE))
      tops.push(r.top)
    left = Math.min(left, r.left)
    right = Math.max(right, r.right)
  }
  if (tops.length < 2) return null
  // Rounded up, so sub-pixel text never wraps one word further.
  return Math.ceil(right - left)
}

/**
 * Dots from a row's text to its year, the way a table of contents runs its
 * dots to the page number (`.leader` in globals.css). When the text before
 * it wraps, that box is shrunk to its widest line so the dots start where
 * the first line breaks. Measured again when the row resizes and once the
 * fonts land.
 */
export function Leader() {
  const ref = React.useRef<HTMLSpanElement>(null)

  React.useLayoutEffect(() => {
    const leader = ref.current
    const row = leader?.parentElement
    if (!leader || !row || typeof ResizeObserver === "undefined") return
    const fit = () => {
      let prev = leader.previousElementSibling as HTMLElement | null
      // Skip anything not rendered at this width.
      while (prev && prev.getClientRects().length === 0)
        prev = prev.previousElementSibling as HTMLElement | null
      if (!prev) return
      prev.style.width = ""
      const range = document.createRange()
      range.selectNodeContents(prev)
      const width = hugWidth(Array.from(range.getClientRects()))
      if (width !== null) prev.style.width = `${width}px`
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(row)
    let live = true
    void document.fonts?.ready.then(() => live && fit())
    return () => {
      live = false
      observer.disconnect()
    }
  }, [])

  return <span ref={ref} aria-hidden="true" className="leader" />
}
