"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import { cubicBezier, motion, useReducedMotion } from "motion/react"

import { confirmation003Sound } from "@/lib/confirmation-003"
import { minimize004Sound } from "@/lib/minimize-004"
import { playSound } from "@/lib/sound-engine"
import { tick002Sound } from "@/lib/tick-002"

// The contribution calendar's "fly-in" view. Clicking the grid lifts it off the
// page toward the viewer while the page fades away, then tilts it into an
// isometric view where each active day rises as a column by its level. A click
// anywhere or Esc reverses the whole sequence back onto the page.
//
// The scene is painted on one canvas, far column to near, rather than built
// from 3D-transformed elements. Faces then meet exactly instead of leaving
// hairline seams, every edge is drawn at the screen's own pixel density, and
// the columns can carry real shading: lit sides, a highlight along each edge
// and a shadow on the floor.

export type Day3D = { count: number; label: string; level: number }
export type Month3D = { label: string; week: number }

// Exactly 2× the page grid (10px cells, 4px gaps, 2px corners), so drawn at
// half scale the scene lands tile-for-tile on the page grid with no jump.
const C = 20
const G = 8
const P = C + G
const R = 4
const LIFT = 13 // column height per level, px
const POP = 6 // extra lift on the column under the pointer, px

// The plinth the grid stands on: its margin around the tiles, the deeper front
// apron that carries the month labels, its corner radius and its thickness.
const PAD = 14
const APRON = 32
const BASE_R = 12
const BASE_T = 10

// Same bands as the flat grid in contribution-strip.tsx. They are read back as
// computed colours, so the canvas follows the theme tokens.
const LEVEL_BG = [
  "bg-neutral-200 dark:bg-neutral-900",
  "bg-neutral-300 dark:bg-neutral-700",
  "bg-neutral-400 dark:bg-neutral-500",
  "bg-neutral-500 dark:bg-neutral-400",
  "bg-neutral-900 dark:bg-white",
]

// Camera: a long lens, so far and near columns stay close in size, and the
// resting tilt.
const DIST = 3000
const TILT_X = (56 * Math.PI) / 180
const TILT_Z = (-32 * Math.PI) / 180
const MAX_SCALE = 1.5
// Room kept clear above and below the tilted grid, for the caption.
const MARGIN_Y = 140
// How far the view leans after the pointer, in radians, and how quickly it and
// the hovered column follow, as time constants in ms.
const SWAY_Z = 0.06
const SWAY_X = 0.03
const SWAY_MS = 160
const POP_MS = 60

const RISE = 0.55 // seconds for one column to stand up
const GLINT = 1.3 // seconds for the light to cross once the columns are up
const EASE_OUT = cubicBezier(0.22, 1, 0.36, 1)
const EASE_IN_OUT = cubicBezier(0.65, 0, 0.35, 1)

// Floor shadow, as a share of a column's height along each grid axis.
const SHADOW_X = 0.55
const SHADOW_Y = 0.3

const WHITE = "rgb(255 255 255)"
const CLEAR = "rgb(255 255 255 / 0)"
const GLOSS = "rgb(255 255 255 / 0.22)"
const RIM = "rgb(255 255 255 / 0.62)"
const SHEEN = "rgb(255 255 255 / 0.16)"
const UNLIT = "rgb(0 0 0 / 0)"
const GROUND = "rgb(0 0 0 / 0.3)"

type OutlinePoint = {
  x: number
  y: number
  nx: number
  ny: number
  deg: number
}

/**
 * A rounded rectangle's outline, clockwise from the top-left corner. `deg` is
 * the way that point of the wall faces: 90 is the front, 180 the left.
 */
function roundedOutline(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  r: number,
  arc: number
): OutlinePoint[] {
  return [
    [x0 + r, y0 + r, 2],
    [x1 - r, y0 + r, 3],
    [x1 - r, y1 - r, 0],
    [x0 + r, y1 - r, 1],
  ].flatMap(([cx, cy, quarter]) =>
    Array.from({ length: arc + 1 }, (_, i) => {
      const turn = quarter + i / arc
      const nx = Math.cos((turn * Math.PI) / 2)
      const ny = Math.sin((turn * Math.PI) / 2)
      return {
        x: cx + r * nx,
        y: cy + r * ny,
        nx,
        ny,
        deg: (turn * 90) % 360,
      }
    })
  )
}

// A tile's outline, with each point also as fractions of the tile.
const OUTLINE = roundedOutline(0, 0, C, C, R, 3).map((p) => ({
  ...p,
  u: p.x / C,
  v: p.y / C,
}))
const N = OUTLINE.length

/**
 * Fills `out` with the stretch of an outline whose wall is turned toward the
 * viewer, who sits toward (sz, cz) on the floor.
 */
function facing(
  outline: OutlinePoint[],
  sz: number,
  cz: number,
  out: number[]
) {
  const n = outline.length
  const seen = (k: number) => {
    const a = outline[k]
    const b = outline[(k + 1) % n]
    return (a.nx + b.nx) * sz + (a.ny + b.ny) * cz > 0
  }
  out.length = 0
  let k = 0
  while (k < n && !(seen(k) && !seen((k + n - 1) % n))) k++
  if (k === n) return
  out.push(k)
  while (seen(k) && out.length <= n) {
    k = (k + 1) % n
    out.push(k)
  }
}

type RGB = [number, number, number]
const BLACK_RGB: RGB = [0, 0, 0]
const WHITE_RGB: RGB = [255, 255, 255]

const mix = (a: RGB, b: RGB, t: number): RGB => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
]
const css = (c: RGB) => `rgb(${c.map(Math.round).join(" ")})`
const luma = (c: RGB) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255
const clamp = (t: number) => Math.min(1, Math.max(0, t))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/**
 * The wall colour at each outline point. The left wall takes the light and the
 * front wall sits in shade; the rounded corner between them catches a
 * highlight, and the walls brighten or darken as they turn out of sight.
 */
function wallColors(
  base: RGB,
  outline: OutlinePoint[] = OUTLINE,
  // How far the walls fall off from the top face's colour.
  depth = 1
) {
  const left = mix(mix(base, BLACK_RGB, 0.2 * depth), WHITE_RGB, 0.03)
  const front = mix(base, BLACK_RGB, 0.42 * depth)
  return outline.map(({ deg }) => {
    if (deg <= 90) return css(mix(mix(front, BLACK_RGB, 0.3), front, deg / 90))
    if (deg <= 180) {
      const t = (deg - 90) / 90
      return css(
        mix(mix(front, left, t), WHITE_RGB, 0.3 * Math.sin(Math.PI * t))
      )
    }
    return css(mix(left, WHITE_RGB, 0.25 * clamp((deg - 180) / 90)))
  })
}

/**
 * Reads the level, page and label colours off the probe elements, as painted,
 * and works the plinth's colours out from the page's.
 */
function readPalette(probe: HTMLElement, plinth: OutlinePoint[]) {
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = 1
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!
  const colors = Array.from(probe.children, (el): RGB => {
    ctx.fillStyle = getComputedStyle(el).backgroundColor
    ctx.fillRect(0, 0, 1, 1)
    const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data
    return [r, g, b]
  })
  const levels = colors.slice(0, LEVEL_BG.length)
  const page = colors[LEVEL_BG.length]
  const dark = luma(page) < 0.5
  // A step off the page, so the empty tiles read as wells sunk into it.
  const slab = mix(page, dark ? WHITE_RGB : BLACK_RGB, dark ? 0.07 : 0.035)
  return {
    top: levels.map(css),
    walls: levels.map((c) => wallColors(c)),
    // The hover ring, picked to stand out against each level's top face.
    ring: levels.map((c) => css(luma(c) < 0.5 ? WHITE_RGB : BLACK_RGB)),
    shadow: `rgb(0 0 0 / ${dark ? 0.5 : 0.1})`,
    base: css(slab),
    // On a light page full-strength walls would be the darkest thing there.
    baseWalls: wallColors(slab, plinth, dark ? 1 : 0.45),
    baseEdge: dark ? "rgb(255 255 255 / 0.06)" : "rgb(0 0 0 / 0.07)",
    baseRim: dark ? "rgb(255 255 255 / 0.3)" : "rgb(255 255 255 / 0.9)",
    // One layer of the soft shadow the plinth drops on the page.
    ground: `rgb(0 0 0 / ${dark ? 0.06 : 0.016})`,
    label: css(colors[LEVEL_BG.length + 1]),
  }
}

/** Is (px, py) inside the parallelogram spanned by a and b from the origin? */
function within(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number
) {
  const det = ax * by - ay * bx
  if (Math.abs(det) < 1e-6) return false
  const u = (px * by - py * bx) / det
  const v = (ax * py - ay * px) / det
  return u >= 0 && u <= 1 && v >= 0 && v <= 1
}

type Cell = { day: Day3D; w: number; d: number }
type Pose = { x: number; y: number; s: number; rx: number; rz: number }

// zoom = fly to centre, flat · tilt = isometric with columns up ·
// back = columns sink, flatten and fly home to the page in one move.
type Phase = "zoom" | "tilt" | "back"

function createScene(o: {
  canvas: HTMLCanvasElement
  probe: HTMLElement
  // The on-page cell block the view flies out of and back into.
  origin: HTMLElement
  // Every day, in paint order: far to near.
  cells: Cell[]
  weeks: number
  // The first week of each labelled month.
  months: Month3D[]
  reduce: boolean
  onTilt: () => void
  onGlint: () => void
  onHover: (day: Day3D | null) => void
  // Where the hovered column's top sits on the canvas, as it moves.
  onAnchor: (x: number, y: number) => void
  onClosed: () => void
}) {
  const ctx = o.canvas.getContext("2d")!
  const { cells } = o
  const n = cells.length
  const W = o.weeks * P - G
  const H = 7 * P - G
  const ms = o.reduce ? 0 : 1000

  // How far each column has stood up, 0–1, and how far the pointer has
  // popped it up on top of that.
  const rise = new Float32Array(n)
  const riseFrom = new Float32Array(n)
  const pop = new Float32Array(n)
  // Each cell on screen as of the last frame: its corner, its two floor
  // edges and its lift. Drawing and hit-testing both work from this.
  const geo = new Float32Array(n * 8)
  const zs = new Float32Array(n)
  const qx = new Float32Array(N)
  const qy = new Float32Array(N)
  // The outline points whose stretch of wall faces the viewer.
  const run: number[] = []

  // The plinth: its outline, and that outline on screen at its top and foot.
  const plinth = roundedOutline(-PAD, -PAD, W + PAD, H + APRON, BASE_R, 6)
  const NB = plinth.length
  const tx = new Float32Array(NB)
  const ty = new Float32Array(NB)
  const fx = new Float32Array(NB)
  const fy = new Float32Array(NB)
  const plinthRun: number[] = []
  const labelFont = `500 12px ${getComputedStyle(o.canvas).fontFamily}`

  let palette = readPalette(o.probe, plinth)
  let vw = 1
  let vh = 1

  const resize = () => {
    // Sized off the canvas's own box rather than the window: the overlay
    // stops short of the scrollbar gutter, which the window sizes may count.
    const box = o.canvas.getBoundingClientRect()
    vw = box.width || 1
    vh = box.height || 1
    const dpr = window.devicePixelRatio || 1
    o.canvas.width = Math.round(vw * dpr)
    o.canvas.height = Math.round(vh * dpr)
  }
  resize()

  // Where the page grid sits relative to the canvas centre. Anchored on the
  // cell block's top-left corner: the page tiles are exactly half the scene's.
  // The browser paints that block on whole device pixels wherever layout put
  // it, so the corner is snapped the same way and the tiles stay as sharp.
  const home = (): Pose => {
    const box = o.canvas.getBoundingClientRect()
    const r = o.origin.getBoundingClientRect()
    const dpr = o.canvas.width / vw
    return {
      x: Math.round((r.left - box.left) * dpr) / dpr + W / 4 - vw / 2,
      y: Math.round((r.top - box.top) * dpr) / dpr + H / 4 - vh / 2,
      s: 0.5,
      rx: 0,
      rz: 0,
    }
  }
  const fit = () => Math.min(MAX_SCALE, (vw * 0.9) / W)
  const flat = (): Pose => ({ x: 0, y: 0, s: fit(), rx: 0, rz: 0 })
  const tilted = (): Pose => {
    // The tilted plinth's height on screen at scale 1, tallest column included.
    const tall =
      ((W + PAD * 2) * Math.sin(-TILT_Z) +
        (H + PAD + APRON) * Math.cos(TILT_Z)) *
        Math.cos(TILT_X) +
      (4 * LIFT + POP) * Math.sin(TILT_X)
    const s = Math.min(fit() * 0.92, Math.max(0.2, (vh - MARGIN_Y * 2) / tall))
    return { x: 0, y: -14, s, rx: TILT_X, rz: TILT_Z }
  }

  let phase: Phase = "zoom"
  let pose = home()
  let from = pose
  let to = pose
  let moving = false
  let moveStart = 0
  let moveMs = 0
  let moveEase = EASE_OUT
  let afterMove: (() => void) | null = null
  let rising = false
  let riseStart = 0
  let riseTo = 0
  let staggered = false
  let glintStart = 0
  let hover = -1
  // The pointer on the canvas (negative when it is away), the lean it asks
  // for as −1…1 either way, and the lean the view has eased to so far.
  let mx = -1
  let my = -1
  let aimX = 0
  let aimY = 0
  let swayX = 0
  let swayY = 0
  let last = 0
  let raf = 0
  let dead = false

  const schedule = () => {
    if (!raf && !dead) raf = requestAnimationFrame(frame)
  }

  function move(
    target: Pose,
    seconds: number,
    ease: (t: number) => number,
    then?: () => void
  ) {
    from = pose
    to = target
    moveStart = performance.now()
    moveMs = seconds * ms
    moveEase = ease
    afterMove = then ?? null
    moving = true
    schedule()
  }

  function stand(target: 0 | 1, stagger: boolean) {
    riseFrom.set(rise)
    riseTo = target
    riseStart = performance.now()
    staggered = stagger
    rising = true
    schedule()
  }

  /** Hovers the cell under the pointer; anywhere off the grid clears it. */
  function rehover() {
    const hit = phase === "tilt" && !moving && mx >= 0 ? pick(mx, my) : -1
    if (hit === hover) return
    hover = hit
    o.onHover(hit < 0 ? null : cells[hit].day)
  }

  function frame(now: number) {
    raf = 0
    if (dead) return
    const dt = Math.min(50, now - last)
    last = now

    if (moving) {
      const t = moveMs ? clamp((now - moveStart) / moveMs) : 1
      const e = moveEase(t)
      pose = {
        x: lerp(from.x, to.x, e),
        y: lerp(from.y, to.y, e),
        s: lerp(from.s, to.s, e),
        rx: lerp(from.rx, to.rx, e),
        rz: lerp(from.rz, to.rz, e),
      }
      // Each step starts when the one before has actually finished, so none
      // is cut off midway.
      if (t === 1) {
        moving = false
        const then = afterMove
        afterMove = null
        then?.()
      }
    }

    if (rising) {
      let settled = true
      for (let i = 0; i < n; i++) {
        // Columns rise in a wave from the oldest week to the newest.
        const delay = staggered
          ? (0.25 + cells[i].w * 0.012 + cells[i].d * 0.01) * ms
          : 0
        const t = ms ? clamp((now - riseStart - delay) / (RISE * ms)) : 1
        rise[i] = lerp(riseFrom[i], riseTo, EASE_OUT(t))
        if (t < 1) settled = false
      }
      rising = !settled
      if (settled && phase === "tilt" && ms) {
        glintStart = now
        o.onGlint()
      }
    }

    let glint = -1
    if (glintStart) {
      const t = (now - glintStart) / (GLINT * 1000)
      if (t < 1) glint = t
      else glintStart = 0
    }

    // The view leans after the pointer, and the scene turns under it, so the
    // hovered cell is found again from the last frame's geometry.
    const ease = 1 - Math.exp(-dt / SWAY_MS)
    swayX += (aimX - swayX) * ease
    swayY += (aimY - swayY) * ease
    const swaying = Math.abs(aimX - swayX) + Math.abs(aimY - swayY) > 0.002
    rehover()

    let popping = false
    const step = ms ? 1 - Math.exp(-dt / POP_MS) : 1
    for (let i = 0; i < n; i++) {
      const target = i === hover ? 1 : 0
      if (pop[i] === target) continue
      pop[i] += (target - pop[i]) * step
      if (Math.abs(target - pop[i]) < 0.01) pop[i] = target
      else popping = true
    }

    draw(glint)
    if (hover >= 0) {
      const j = hover * 8
      o.onAnchor(
        geo[j] + (geo[j + 2] + geo[j + 4]) / 2 + geo[j + 6],
        geo[j + 1] +
          Math.min(0, geo[j + 3]) +
          Math.min(0, geo[j + 5]) +
          geo[j + 7]
      )
    }
    if (moving || rising || glintStart || swaying || popping) schedule()
  }

  /** Traces a closed polygon as its own subpath. */
  function poly(xs: Float32Array, ys: Float32Array) {
    ctx.moveTo(xs[0], ys[0])
    for (let k = 1; k < xs.length; k++) ctx.lineTo(xs[k], ys[k])
    ctx.closePath()
  }

  /** Traces cell `i`'s outline, shifted by (dx, dy), as its own subpath. */
  function trace(i: number, dx: number, dy: number) {
    const j = i * 8
    for (let k = 0; k < N; k++) {
      const { u, v } = OUTLINE[k]
      const x = geo[j] + u * geo[j + 2] + v * geo[j + 4] + dx
      const y = geo[j + 1] + u * geo[j + 3] + v * geo[j + 5] + dy
      if (k) ctx.lineTo(x, y)
      else ctx.moveTo(x, y)
    }
    ctx.closePath()
  }

  function draw(glint: number) {
    const { s } = pose
    // How far the materials have come in. Flat on the page they are off, so
    // the tiles there are the page grid's plain colours and nothing more.
    const lit = clamp(pose.rx / TILT_X)
    // The lean comes in with them, so the view is square again on the page.
    const rx = pose.rx - swayY * SWAY_X * lit
    const rz = pose.rz + swayX * SWAY_Z * lit
    const cz = Math.cos(rz)
    const sz = Math.sin(rz)
    const cx = Math.cos(rx)
    const sx = Math.sin(rx)

    ctx.setTransform(o.canvas.width / vw, 0, 0, o.canvas.height / vh, 0, 0)
    ctx.clearRect(0, 0, vw, vh)
    ctx.lineJoin = "round"

    // Scene point → screen: spin about the grid's centre, tilt back, scale,
    // then perspective about the viewport's centre.
    let px = 0
    let py = 0
    const project = (x: number, y: number, z: number) => {
      const lx = x - W / 2
      const ly = y - H / 2
      const x1 = lx * cz - ly * sz
      const y1 = lx * sz + ly * cz
      const k = DIST / (DIST - (y1 * sx + z * cx) * s)
      px = vw / 2 + (x1 * s + pose.x) * k
      py = vh / 2 + ((y1 * cx - z * sx) * s + pose.y) * k
    }

    for (let i = 0; i < n; i++) {
      const { w, d, day } = cells[i]
      const j = i * 8
      project(w * P, d * P, 0)
      const x0 = px
      const y0 = py
      project(w * P + C, d * P, 0)
      const ax = px - x0
      const ay = py - y0
      project(w * P, d * P + C, 0)
      const bx = px - x0
      const by = py - y0
      geo[j] = x0
      geo[j + 1] = y0
      geo[j + 2] = ax
      geo[j + 3] = ay
      geo[j + 4] = bx
      geo[j + 5] = by
      geo[j + 6] = 0
      geo[j + 7] = 0
      const z = day.level * LIFT * rise[i] + POP * pop[i]
      zs[i] = z
      if (z > 0 && lit > 0) {
        project(w * P + C / 2, d * P + C / 2, z)
        geo[j + 6] = px - (x0 + (ax + bx) / 2)
        geo[j + 7] = py - (y0 + (ay + by) / 2)
      }
    }

    // The viewer sits toward (sz, cz) on the floor. The stretch of wall turned
    // that way is the same for every cell.
    run.length = 0
    if (lit > 0) facing(OUTLINE, sz, cz, run)
    const first = run[0]
    const last = run[run.length - 1]

    if (lit > 0) {
      for (let k = 0; k < NB; k++) {
        project(plinth[k].x, plinth[k].y, 0)
        tx[k] = px
        ty[k] = py
        project(plinth[k].x, plinth[k].y, -BASE_T)
        fx[k] = px
        fy[k] = py
      }
      // Squared, so on the way home it has gone before it crosses the page.
      const solid = lit * lit
      ctx.globalAlpha = solid

      // The plinth's shadow on the page: widening strokes of its foot laid
      // over one another, which costs far less than a blur on every frame.
      ctx.save()
      ctx.translate(0, 12 * s)
      ctx.beginPath()
      poly(fx, fy)
      ctx.fillStyle = ctx.strokeStyle = palette.ground
      ctx.fill()
      for (let width = 6; width <= 54; width += 8) {
        ctx.lineWidth = width * s
        ctx.stroke()
      }
      ctx.restore()

      // Its walls, shaded across like the columns'.
      facing(plinth, sz, cz, plinthRun)
      if (plinthRun.length > 1) {
        const a = plinthRun[0]
        const b = plinthRun[plinthRun.length - 1]
        ctx.beginPath()
        ctx.moveTo(fx[a], fy[a])
        for (let r = 1; r < plinthRun.length; r++) {
          ctx.lineTo(fx[plinthRun[r]], fy[plinthRun[r]])
        }
        for (let r = plinthRun.length - 1; r >= 0; r--) {
          ctx.lineTo(tx[plinthRun[r]], ty[plinthRun[r]])
        }
        ctx.closePath()
        const span = tx[a] - tx[b]
        if (Math.abs(span) > 0.01) {
          const across = ctx.createLinearGradient(tx[b], 0, tx[a], 0)
          let at = 0
          for (let r = plinthRun.length - 1; r >= 0; r--) {
            const k = plinthRun[r]
            at = Math.max(at, clamp((tx[k] - tx[b]) / span))
            across.addColorStop(at, palette.baseWalls[k])
          }
          ctx.fillStyle = across
        } else {
          ctx.fillStyle = palette.baseWalls[a]
        }
        ctx.fill()
      }

      // Its top, a hairline around it and a brighter one along the near edge.
      ctx.beginPath()
      poly(tx, ty)
      ctx.fillStyle = palette.base
      ctx.fill()
      ctx.lineWidth = 1
      ctx.strokeStyle = palette.baseEdge
      ctx.stroke()
      if (plinthRun.length > 1) {
        ctx.beginPath()
        ctx.moveTo(tx[plinthRun[0]], ty[plinthRun[0]])
        for (let r = 1; r < plinthRun.length; r++) {
          ctx.lineTo(tx[plinthRun[r]], ty[plinthRun[r]])
        }
        ctx.strokeStyle = palette.baseRim
        ctx.stroke()
      }

      // Month labels lying on the apron, each under its first week. On a
      // small screen they would be too fine to read, so they fade out.
      ctx.globalAlpha = solid * clamp((s - 0.45) / 0.15)
      ctx.font = labelFont
      ctx.textBaseline = "middle"
      ctx.fillStyle = palette.label
      const y = H + APRON / 2
      for (const { label, week } of o.months) {
        project(week * P, y, 0)
        const x0 = px
        const y0 = py
        project(week * P + 100, y, 0)
        const ax = (px - x0) / 100
        const ay = (py - y0) / 100
        project(week * P, y + 100, 0)
        ctx.save()
        ctx.transform(ax, ay, (px - x0) / 100, (py - y0) / 100, x0, y0)
        ctx.fillText(label, 0, 0)
        ctx.restore()
      }
      ctx.globalAlpha = 1
    }

    // Empty days: the flat tiles the columns stand among.
    ctx.beginPath()
    for (let i = 0; i < n; i++) if (!cells[i].day.level) trace(i, 0, 0)
    ctx.fillStyle = palette.top[0]
    ctx.fill()

    // Shadows, all in one path so overlapping ones do not add up, and kept to
    // the plinth they fall on.
    if (lit > 0) {
      ctx.save()
      ctx.beginPath()
      poly(tx, ty)
      ctx.clip()
      ctx.beginPath()
      for (let i = 0; i < n; i++) {
        const j = i * 8
        if (!geo[j + 6] && !geo[j + 7]) continue
        const z = zs[i]
        const su = (SHADOW_X * z) / C
        const sv = (SHADOW_Y * z) / C
        const x0 = geo[j]
        const y0 = geo[j + 1]
        const ax = geo[j + 2]
        const ay = geo[j + 3]
        const bx = geo[j + 4]
        const by = geo[j + 5]
        ctx.moveTo(x0, y0)
        ctx.lineTo(x0 + ax, y0 + ay)
        ctx.lineTo(x0 + ax * (1 + su) + bx * sv, y0 + ay * (1 + su) + by * sv)
        ctx.lineTo(
          x0 + ax * (1 + su) + bx * (1 + sv),
          y0 + ay * (1 + su) + by * (1 + sv)
        )
        ctx.lineTo(x0 + ax * su + bx * (1 + sv), y0 + ay * su + by * (1 + sv))
        ctx.lineTo(x0 + bx, y0 + by)
        ctx.closePath()
      }
      ctx.globalAlpha = lit
      ctx.fillStyle = palette.shadow
      ctx.fill()
      ctx.restore()
    }

    // The light that crosses once the columns are up, as a week position.
    const beam = glint < 0 ? null : lerp(-8, o.weeks + 12, glint)

    for (let i = 0; i < n; i++) {
      const { w, d, day } = cells[i]
      const j = i * 8
      const ux = geo[j + 6]
      const uy = geo[j + 7]
      const lift = Math.hypot(ux, uy)
      const walled = run.length > 1 && lift > 0.5
      // An empty day is already drawn, unless the pointer has it up.
      if (!day.level && !walled && i !== hover) continue

      if (walled) {
        for (let k = 0; k < N; k++) {
          const { u, v } = OUTLINE[k]
          qx[k] = geo[j] + u * geo[j + 2] + v * geo[j + 4]
          qy[k] = geo[j + 1] + u * geo[j + 3] + v * geo[j + 5]
        }
        // The whole silhouette: along the foot of the visible walls, then up
        // and around behind the top face, so no seam is left under its edge.
        ctx.beginPath()
        ctx.moveTo(qx[first], qy[first])
        for (let r = 1; r < run.length; r++) ctx.lineTo(qx[run[r]], qy[run[r]])
        for (let k = last; ; k = (k + 1) % N) {
          ctx.lineTo(qx[k] + ux, qy[k] + uy)
          if (k === first) break
        }
        ctx.closePath()

        // Shading runs across the walls, at right angles to the lift.
        let ex = -uy / lift
        let ey = ux / lift
        let span = (qx[first] - qx[last]) * ex + (qy[first] - qy[last]) * ey
        if (span < 0) {
          ex = -ex
          ey = -ey
          span = -span
        }
        const walls = palette.walls[day.level]
        if (span > 0.01) {
          const across = ctx.createLinearGradient(
            qx[last],
            qy[last],
            qx[last] + ex * span,
            qy[last] + ey * span
          )
          let at = 0
          for (let r = run.length - 1; r >= 0; r--) {
            const k = run[r]
            const t = ((qx[k] - qx[last]) * ex + (qy[k] - qy[last]) * ey) / span
            at = Math.max(at, clamp(t))
            across.addColorStop(at, walls[k])
          }
          ctx.fillStyle = across
        } else {
          ctx.fillStyle = walls[first]
        }
        ctx.fill()

        // Then down them: a sheen under the top edge, darker toward the floor.
        const mx = geo[j] + (geo[j + 2] + geo[j + 4]) / 2
        const my = geo[j + 1] + (geo[j + 3] + geo[j + 5]) / 2
        const down = ctx.createLinearGradient(mx + ux, my + uy, mx, my)
        down.addColorStop(0, SHEEN)
        down.addColorStop(0.45, CLEAR)
        down.addColorStop(0.45, UNLIT)
        down.addColorStop(1, GROUND)
        ctx.fillStyle = down
        ctx.fill()
      }

      ctx.beginPath()
      trace(i, ux, uy)
      ctx.fillStyle = palette.top[day.level]
      ctx.fill()

      if (lit > 0) {
        // Gloss across the top, from the corner nearest the light.
        const x0 = geo[j] + ux
        const y0 = geo[j + 1] + uy
        const gloss = ctx.createLinearGradient(
          x0,
          y0,
          x0 + geo[j + 2] + geo[j + 4],
          y0 + geo[j + 3] + geo[j + 5]
        )
        gloss.addColorStop(0, GLOSS)
        gloss.addColorStop(0.85, CLEAR)
        ctx.globalAlpha = lit
        ctx.fillStyle = gloss
        ctx.fill()
      }

      if (beam !== null) {
        const off = (w + d * 0.5 - beam) / 2.6
        const glow = Math.exp(-off * off)
        if (glow > 0.02) {
          ctx.globalAlpha = glow * 0.55
          ctx.fillStyle = WHITE
          ctx.fill()
        }
      }

      if (walled) {
        // A bright line where the top meets the walls it can be seen above.
        ctx.beginPath()
        ctx.moveTo(qx[first] + ux, qy[first] + uy)
        for (let r = 1; r < run.length; r++) {
          ctx.lineTo(qx[run[r]] + ux, qy[run[r]] + uy)
        }
        ctx.globalAlpha = lit
        ctx.strokeStyle = RIM
        ctx.lineWidth = 1
        ctx.stroke()
      }
      ctx.globalAlpha = 1

      if (i === hover) {
        ctx.beginPath()
        trace(i, ux, uy)
        ctx.strokeStyle = palette.ring[day.level]
        ctx.lineWidth = 1.5
        ctx.stroke()
      }
    }
  }

  /** The cell under a screen point, nearest first: paint order reversed. */
  function pick(x: number, y: number) {
    for (let i = n - 1; i >= 0; i--) {
      const j = i * 8
      const dx = x - geo[j]
      const dy = y - geo[j + 1]
      const ax = geo[j + 2]
      const ay = geo[j + 3]
      const bx = geo[j + 4]
      const by = geo[j + 5]
      const ux = geo[j + 6]
      const uy = geo[j + 7]
      // Top face, then the left and front walls it stands on.
      if (within(dx - ux, dy - uy, ax, ay, bx, by)) return i
      if (!ux && !uy) continue
      if (within(dx, dy, bx, by, ux, uy)) return i
      if (within(dx - bx, dy - by, ax, ay, ux, uy)) return i
    }
    return -1
  }

  const onResize = () => {
    resize()
    to = phase === "zoom" ? flat() : phase === "tilt" ? tilted() : home()
    if (!moving) pose = to
    schedule()
  }
  window.addEventListener("resize", onResize)

  // The theme can flip while the view is open (the `D` hotkey).
  const theme = new MutationObserver(() => {
    palette = readPalette(o.probe, plinth)
    schedule()
  })
  theme.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  })

  // First frame straight away, in place over the page grid; then fly in.
  draw(-1)
  move(flat(), 0.7, EASE_OUT, () => {
    phase = "tilt"
    move(tilted(), 0.8, EASE_OUT)
    stand(1, true)
    o.onTilt()
  })

  return {
    /**
     * The pointer's place on the canvas, negative once it has left. `lean`
     * says whether the view should lean after it: a mouse, not a finger.
     */
    point(x: number, y: number, lean: boolean) {
      mx = x
      my = y
      const follow = lean && x >= 0 && phase === "tilt" && !o.reduce
      aimX = follow ? clamp(x / vw) * 2 - 1 : 0
      aimY = follow ? clamp(y / vh) * 2 - 1 : 0
      schedule()
    },
    close() {
      if (phase === "back") return
      phase = "back"
      glintStart = 0
      aimX = aimY = 0
      if (hover >= 0) o.onHover(null)
      hover = -1
      stand(0, false)
      // Measured now, not on open: the page may have resized since.
      move(home(), 0.85, EASE_IN_OUT, o.onClosed)
    },
    destroy() {
      dead = true
      cancelAnimationFrame(raf)
      window.removeEventListener("resize", onResize)
      theme.disconnect()
    },
  }
}

export function Contribution3D({
  weeks,
  months,
  total,
  origin,
  onClosed,
}: {
  weeks: (Day3D | undefined)[][]
  months: Month3D[]
  total: number
  // The on-page cell block the view flies out of and back into.
  origin: HTMLElement
  onClosed: () => void
}) {
  const reduce = useReducedMotion() ?? false
  const [phase, setPhase] = React.useState<"in" | "tilt" | "back">("in")
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const probeRef = React.useRef<HTMLDivElement>(null)
  const sceneRef = React.useRef<ReturnType<typeof createScene> | null>(null)

  // Every day that exists, far to near: later weeks sit behind earlier ones
  // and each week runs back to front, so painting in this order needs no
  // depth sort. Days outside the range (the rest of this week) get no tile.
  const cells = React.useMemo(() => {
    const list: Cell[] = []
    for (let w = weeks.length - 1; w >= 0; w--) {
      for (let d = 0; d < 7; d++) {
        const day = weeks[w][d]
        if (day) list.push({ day, w, d })
      }
    }
    return list
  }, [weeks])

  // The hovered day's tip, written straight to the DOM so hovering never
  // re-renders. It shows once the scene has said where the column's top is.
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
    // Throttled soft tick pitched gently to column height.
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

  // A layout effect, so the first frame is on the canvas before the page
  // grid underneath it is seen to disappear.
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

  const closingRef = React.useRef(false)
  const close = React.useCallback(() => {
    if (closingRef.current) return
    closingRef.current = true
    void playSound(minimize004Sound.dataUri, { volume: 0.4 }).catch(() => {})
    setPhase("back")
    sceneRef.current?.close()
  }, [])

  // Esc closes; page scroll is locked while open.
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

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="GitHub contributions in 3D"
      className="fixed inset-0 z-100 select-none"
      onClick={close}
      // The overlay starts at the viewport's corner, so client coordinates
      // are the canvas's own.
      onPointerMove={(e) =>
        sceneRef.current?.point(e.clientX, e.clientY, e.pointerType === "mouse")
      }
      onPointerLeave={() => sceneRef.current?.point(-1, -1, false)}
    >
      {/* A plain fade: a full-screen backdrop blur repaints every frame. */}
      <motion.div
        className="absolute inset-0 bg-background"
        initial={{ opacity: 0 }}
        animate={{ opacity: phase === "back" ? 0 : 1 }}
        transition={{
          duration: (phase === "back" ? 0.8 : 0.5) * dur + 0.001,
          ease: phase === "back" ? [0.4, 0, 0.2, 1] : "easeOut",
        }}
      />

      {/* Never shown: the scene reads its colours off these. */}
      <div ref={probeRef} hidden>
        {LEVEL_BG.map((bg) => (
          <i key={bg} className={bg} />
        ))}
        <i className="bg-background" />
        <i className="bg-neutral-500 dark:bg-neutral-400" />
      </div>
      {/* The font is for the labels the scene draws, not for any text here. */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 size-full font-sans"
      />
      <div
        ref={tipRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 rounded-md bg-foreground px-2 py-1 text-[10px] leading-none whitespace-nowrap text-background tabular-nums opacity-0 transition-opacity duration-150"
      />

      <motion.p
        className="pointer-events-none absolute inset-x-0 bottom-24 text-center text-[11px] text-neutral-500 tabular-nums dark:text-neutral-400"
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
