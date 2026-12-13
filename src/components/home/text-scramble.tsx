"use client"

import * as React from "react"
import { useReducedMotion } from "motion/react"

const GLYPHS = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&@$?/"

/**
 * Resolves text left to right out of random glyphs once on mount. Screen
 * readers get the real string; the scrambling copy is aria-hidden. Server HTML
 * and reduced-motion users see the final text.
 */
export function TextScramble({ text }: { text: string }) {
  const reduce = useReducedMotion() ?? false
  const [display, setDisplay] = React.useState(text)

  React.useEffect(() => {
    if (reduce) return
    const chars = [...text]
    const duration = Math.min(760, Math.max(420, chars.length * 32))
    const started = performance.now()
    let frame = 0
    let last = 0

    const tick = (t: number) => {
      if (t - last >= 40) {
        last = t
        const settled = Math.floor(
          Math.min((t - started) / duration, 1) * chars.length
        )
        setDisplay(
          chars
            .map((c, i) =>
              i < settled || c === " "
                ? c
                : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
            )
            .join("")
        )
      }
      if (t - started < duration) frame = requestAnimationFrame(tick)
      else setDisplay(text)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [reduce, text])

  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{display}</span>
    </>
  )
}
