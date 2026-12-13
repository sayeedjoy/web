"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import { motion, useReducedMotion } from "motion/react"

import { createScene, type SceneCell, type SceneController } from "./scene.js"
import {
  confirmation003Sound,
  minimize004Sound,
  playSound,
  tick002Sound,
} from "./sounds.js"
import type { Contribution3DProps, ContributionTheme, Day3D } from "./types.js"

const LEVEL_INDICES = [0, 1, 2, 3, 4] as const

export function getThemeAttributes(theme?: ContributionTheme): {
  themeAttr: string
  style?: React.CSSProperties
} {
  if (!theme || theme === "neutral") return { themeAttr: "neutral" }
  if (theme === "github") return { themeAttr: "github" }
  const vars: Record<string, string> = {}
  for (let i = 0; i < 5; i++) {
    vars[`--gc3d-custom-light-${i}`] = theme.light[i]
    vars[`--gc3d-custom-dark-${i}`] = theme.dark[i]
  }
  return { themeAttr: "custom", style: vars as React.CSSProperties }
}

export function Contribution3D({
  weeks,
  months,
  total,
  origin,
  theme = "neutral",
  sound = true,
  onClosed,
}: Contribution3DProps) {
  const reduce = useReducedMotion() ?? false
  const [phase, setPhase] = React.useState<"in" | "tilt" | "back">("in")
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const probeRef = React.useRef<HTMLDivElement>(null)
  const sceneRef = React.useRef<SceneController | null>(null)
  const soundRef = React.useRef(sound)

  React.useEffect(() => {
    soundRef.current = sound
  }, [sound])

  const cells = React.useMemo(() => {
    const list: SceneCell[] = []
    for (let w = weeks.length - 1; w >= 0; w--) {
      for (let d = 0; d < 7; d++) {
        const day = weeks[w][d]
        if (day) list.push({ day, w, d })
      }
    }
    return list
  }, [weeks])

  const tipRef = React.useRef<HTMLDivElement>(null)
  const lastTickRef = React.useRef(0)
  const showHover = React.useCallback((day: Day3D | null) => {
    const tip = tipRef.current
    if (!tip) return
    if (!day) {
      tip.style.opacity = "0"
      return
    }
    tip.textContent = `${day.count} ${day.count === 1 ? "contribution" : "contributions"} on ${day.label}`
    if (!soundRef.current) return
    const now = performance.now()
    if (now - lastTickRef.current >= 40) {
      lastTickRef.current = now
      void playSound(tick002Sound.dataUri, {
        volume: 0.14,
        playbackRate: 0.88 + day.level * 0.08,
      }).catch(() => {})
    }
  }, [])

  const placeTip = React.useCallback((x: number, y: number) => {
    const tip = tipRef.current
    if (!tip) return
    tip.style.transform = `translate(${x.toFixed(1)}px, ${(y - 10).toFixed(1)}px) translate(-50%, -100%)`
    tip.style.opacity = "1"
  }, [])

  const closedRef = React.useRef(onClosed)
  React.useEffect(() => {
    closedRef.current = onClosed
  }, [onClosed])

  React.useLayoutEffect(() => {
    if (!canvasRef.current || !probeRef.current) return
    const scene = createScene({
      canvas: canvasRef.current,
      probe: probeRef.current,
      origin,
      cells,
      weeks: weeks.length,
      months,
      reduce,
      onTilt: () => setPhase("tilt"),
      onGlint: () => {
        if (!soundRef.current) return
        void playSound(confirmation003Sound.dataUri, { volume: 0.22 }).catch(
          () => {}
        )
      },
      onHover: showHover,
      onAnchor: placeTip,
      onClosed: () => closedRef.current(),
    })
    sceneRef.current = scene
    return () => {
      scene.destroy()
      sceneRef.current = null
    }
  }, [origin, cells, weeks.length, months, reduce, showHover, placeTip])

  React.useEffect(() => {
    sceneRef.current?.refreshPalette()
  }, [theme])

  const closingRef = React.useRef(false)
  const close = React.useCallback(() => {
    if (closingRef.current) return
    closingRef.current = true
    if (soundRef.current) {
      void playSound(minimize004Sound.dataUri, { volume: 0.4 }).catch(() => {})
    }
    setPhase("back")
    sceneRef.current?.close()
  }, [])

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close()
    }
    window.addEventListener("keydown", onKey)
    const root = document.documentElement
    const prev = root.style.overflow
    root.style.overflow = "hidden"
    return () => {
      window.removeEventListener("keydown", onKey)
      root.style.overflow = prev
    }
  }, [close])

  const dur = reduce ? 0 : 1
  const { themeAttr, style: themeStyle } = getThemeAttributes(theme)

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="GitHub contributions in 3D"
      className="gc3d-scope gc3d-overlay"
      data-gc3d-theme={themeAttr}
      style={themeStyle}
      onClick={close}
      onPointerMove={(e) =>
        sceneRef.current?.point(e.clientX, e.clientY, e.pointerType === "mouse")
      }
      onPointerLeave={() => sceneRef.current?.point(-1, -1, false)}
    >
      <motion.div
        className="gc3d-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: phase === "back" ? 0 : 1 }}
        transition={{
          duration: (phase === "back" ? 0.8 : 0.5) * dur + 0.001,
          ease: phase === "back" ? [0.4, 0, 0.2, 1] : "easeOut",
        }}
      />

      <div ref={probeRef} hidden>
        {LEVEL_INDICES.map((lvl) => (
          <i key={lvl} className={`gc3d-level-${lvl}`} />
        ))}
        <i className="gc3d-probe-bg" />
        <i className="gc3d-probe-muted" />
      </div>

      <canvas ref={canvasRef} aria-hidden="true" className="gc3d-canvas" />
      <div ref={tipRef} aria-hidden="true" className="gc3d-tip" />

      <motion.p
        className="gc3d-caption"
        initial={{ opacity: 0, y: 8 }}
        animate={phase === "tilt" ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
        transition={{
          duration: 0.4 * dur + 0.001,
          delay: phase === "tilt" ? 0.5 * dur : 0,
        }}
      >
        {total.toLocaleString("en")} contributions in the last year
        <span className="gc3d-caption-sub">
          click anywhere or press Esc to go back
        </span>
      </motion.p>
    </div>,
    document.body
  )
}
