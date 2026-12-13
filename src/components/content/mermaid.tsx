"use client"

/**
 * Client island that renders a Mermaid diagram.
 *
 * Mermaid needs a DOM to measure and lay out nodes, so this can't run in an
 * RSC like the rest of the MDX pipeline — it's a thin client island (see
 * CLAUDE.md). The `mermaid` bundle is dynamically imported inside the effect so
 * it only ships to posts that actually contain a diagram, not every page. It
 * waits until the page is idle, or until the diagram comes within NEAR of the
 * viewport if that is sooner, so ~250KB of Mermaid never competes with the
 * page's own load. The idle trigger still renders every diagram early: a
 * reader who lands on a #heading deep in a post doesn't see content jump as
 * diagrams above it render on the way back up.
 *
 * `securityLevel: "strict"` makes Mermaid sanitize its own output with
 * DOMPurify (scripts/event handlers stripped) before we attach it. The emitted
 * SVG carries inline styles only, which the CSP already allows via
 * `style-src 'unsafe-inline'`. We assign the sanitized markup through a ref
 * rather than dangerouslySetInnerHTML to keep the unsafe surface explicit and
 * local.
 */
import { useEffect, useId, useRef, useState } from "react"

import { useTheme } from "next-themes"

/** How far outside the viewport a diagram starts loading. */
const NEAR = "600px 0px"

export function Mermaid({ chart }: { chart: string }) {
  const { resolvedTheme } = useTheme()
  const ref = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState(false)
  // useId() contains colons, which aren't valid in a Mermaid/DOM element id.
  const id = useId().replace(/[^a-zA-Z0-9-]/g, "")

  // Once triggered, stay loaded: theme changes re-render in place.
  useEffect(() => {
    const host = ref.current
    if (!host || near) return
    const show = () => setNear(true)
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) show()
      },
      { rootMargin: NEAR }
    )
    observer.observe(host)
    // Safari has no requestIdleCallback; a plain delay stands in for it.
    const hasIdle = typeof window.requestIdleCallback === "function"
    const idle = hasIdle
      ? window.requestIdleCallback(show, { timeout: 5000 })
      : window.setTimeout(show, 2000)
    return () => {
      observer.disconnect()
      if (hasIdle) window.cancelIdleCallback(idle)
      else window.clearTimeout(idle)
    }
  }, [near])

  useEffect(() => {
    if (!near) return
    let cancelled = false

    async function render() {
      const host = ref.current
      if (!host) return
      try {
        const mermaid = (await import("mermaid")).default
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "strict",
          // Match the active site theme so diagrams read in light and dark.
          theme: resolvedTheme === "dark" ? "dark" : "default",
          fontFamily: "inherit",
        })
        const { svg } = await mermaid.render(`mermaid-${id}`, chart)
        if (!cancelled && ref.current) ref.current.innerHTML = svg
      } catch {
        // A malformed diagram shouldn't blank the page — fall back to source.
        if (!cancelled && ref.current) {
          const pre = document.createElement("pre")
          pre.className =
            "my-6 overflow-x-auto rounded-xl border border-border p-4 text-sm text-muted-foreground"
          pre.textContent = chart
          ref.current.replaceChildren(pre)
        }
      }
    }

    render()
    return () => {
      cancelled = true
    }
  }, [chart, resolvedTheme, id, near])

  return (
    <div
      ref={ref}
      className="my-6 flex justify-center [&_svg]:h-auto [&_svg]:max-w-full"
    />
  )
}
