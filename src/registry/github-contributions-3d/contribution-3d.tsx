"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import { motion, useReducedMotion } from "motion/react"

import {
  createScene,
  type SceneCell,
  type SceneController,
} from "@/lib/github-contributions-3d/scene"
import {
  confirmation003Sound,
  minimize004Sound,
  playSound,
  tick002Sound,
} from "@/lib/github-contributions-3d/sounds"
import type {
  Contribution3DProps,
  ContributionTheme,
  Day3D,
} from "@/lib/github-contributions-3d/types"

const NEUTRAL_LEVEL_BG = [
  "bg-neutral-200 dark:bg-neutral-900",
  "bg-neutral-300 dark:bg-neutral-700",
  "bg-neutral-400 dark:bg-neutral-500",
  "bg-neutral-500 dark:bg-neutral-400",
  "bg-neutral-900 dark:bg-white",
] as const

const GITHUB_LEVEL_BG = [
  "bg-[#ebedf0] dark:bg-[#161b22]",
  "bg-[#9be9a8] dark:bg-[#0e4429]",
  "bg-[#40c463] dark:bg-[#006d32]",
  "bg-[#30a14e] dark:bg-[#26a641]",
  "bg-[#216e39] dark:bg-[#39d353]",
] as const

const CUSTOM_LEVEL_BG = [
  "bg-(--gc3d-l0) dark:bg-(--gc3d-d0)",
  "bg-(--gc3d-l1) dark:bg-(--gc3d-d1)",
  "bg-(--gc3d-l2) dark:bg-(--gc3d-d2)",
  "bg-(--gc3d-l3) dark:bg-(--gc3d-d3)",
  "bg-(--gc3d-l4) dark:bg-(--gc3d-d4)",
] as const

export function getTailwindTheme(theme?: ContributionTheme): {
  levelClasses: readonly string[]
  style?: React.CSSProperties
} {
  if (!theme || theme === "neutral") {
    return { levelClasses: NEUTRAL_LEVEL_BG }
  }
  if (theme === "github") {
    return { levelClasses: GITHUB_LEVEL_BG }
  }
  const vars: Record<string, string> = {}
  for (let i = 0; i < 5; i++) {
    vars[`--gc3d-l${i}`] = theme.light[i]
    vars[`--gc3d-d${i}`] = theme.dark[i]
  }
  return {
    levelClasses: CUSTOM_LEVEL_BG,
    style: vars as React.CSSProperties,
  }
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
  const { levelClasses, style: themeStyle } = getTailwindTheme(theme)

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="GitHub contributions in 3D"
      className="fixed inset-0 z-100 select-none"
      style={themeStyle}
      onClick={close}
      onPointerMove={(e) =>
        sceneRef.current?.point(e.clientX, e.clientY, e.pointerType === "mouse")
      }
      onPointerLeave={() => sceneRef.current?.point(-1, -1, false)}
    >
      <motion.div
        className="absolute inset-0 bg-background"
        initial={{ opacity: 0 }}
        animate={{ opacity: phase === "back" ? 0 : 1 }}
        transition={{
          duration: (phase === "back" ? 0.8 : 0.5) * dur + 0.001,
          ease: phase === "back" ? [0.4, 0, 0.2, 1] : "easeOut",
        }}
      />

      <div ref={probeRef} hidden>
        {levelClasses.map((bg, i) => (
          <i key={i} className={bg} />
        ))}
        <i className="bg-background" />
        <i className="bg-neutral-500 dark:bg-neutral-400" />
      </div>

      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 size-full font-mono"
      />
      <div
        ref={tipRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 rounded-md bg-foreground px-2 py-1 font-mono text-[10px] leading-none whitespace-nowrap text-background tabular-nums opacity-0 transition-opacity duration-150"
      />

      <motion.p
        className="pointer-events-none absolute inset-x-0 bottom-24 text-center font-mono text-[11px] text-neutral-500 tabular-nums dark:text-neutral-400"
        initial={{ opacity: 0, y: 8 }}
        animate={phase === "tilt" ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
        transition={{
          duration: 0.4 * dur + 0.001,
          delay: phase === "tilt" ? 0.5 * dur : 0,
        }}
      >
        {total.toLocaleString("en")} contributions in the last year
        <span className="mt-1 block opacity-60">
          click anywhere or press Esc to go back
        </span>
      </motion.p>
    </div>,
    document.body
  )
}
