"use client"

import * as React from "react"

/*
 * A dotted globe for the bio's place card (place-card.tsx), after the
 * reference site's WebGL one, drawn here on a 2D canvas.
 *
 * The land is a 360 × 140 mask, one pixel per degree from 80° N to 60° S
 * (public/map/land.png, rasterised from Natural Earth's public-domain 1:110m
 * land). The globe is an orthographic projection: dots sit on a grid fixed
 * to the globe, so they turn with it, and the grid gets finer by halves as
 * it zooms so the dots keep a steady size on screen. Each time the card
 * opens it turns toward the pin and leans in; then the reader can
 * drag to turn it and scroll to zoom.
 */

type Camera = { centre: [number, number]; scale: number }

const RAD = Math.PI / 180
/* The globe's radius at scale 1, as a share of the map's shorter side. */
const FILL = 0.44
/* Pixels between dots at the centre of the face. */
const SPACING = 4.2
/* The opening: a short wait for the card to rise, then a turn the short way
   round to the pin. Raise SPINS to add whole turns on top of that. */
const OPEN_DELAY_MS = 180
const ZOOM_MS = 1800
const SPINS = 0
/* How close it ends, and how far a reader may zoom either way. */
const CLOSE = 4
const MIN_SCALE = 1
const MAX_SCALE = 16
const WORLD: Camera = { centre: [8, 20], scale: 1 }

const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2
const easeOut = (t: number) => 1 - (1 - t) ** 3
const clamp01 = (t: number) => Math.min(1, Math.max(0, t))
const wrap = (lon: number) => ((((lon + 180) % 360) + 360) % 360) - 180

/* The camera at `now` during the opening: it turns eastward (plus SPINS whole
   turns) and eases to rest facing the pin, tilting to its latitude alongside;
   the zoom waits for the turn to get going, then leans in evenly in log
   space. */
function flight(to: Camera, openedAt: number, now: number, reduced: boolean) {
  const from = WORLD
  const t = reduced ? 1 : clamp01((now - openedAt - OPEN_DELAY_MS) / ZOOM_MS)
  const lonStart =
    to.centre[0] - 360 * SPINS + wrap(from.centre[0] - to.centre[0])
  const lon = lonStart + (to.centre[0] - lonStart) * easeOut(t)
  const lat = from.centre[1] + (to.centre[1] - from.centre[1]) * easeInOut(t)
  const z = easeInOut(clamp01((t - 0.35) / 0.65))
  const scale = from.scale * (to.scale / from.scale) ** z
  return {
    centre: [t >= 1 ? to.centre[0] : wrap(lon), lat],
    scale,
  } satisfies Camera
}

function clampCamera(c: Camera): Camera {
  return {
    centre: [wrap(c.centre[0]), Math.min(80, Math.max(-80, c.centre[1]))],
    scale: Math.min(MAX_SCALE, Math.max(MIN_SCALE, c.scale)),
  }
}

/* Where a place stands on the globe's face, in globe radii (x right, y up),
   and how far it faces the reader (z > 0 is the near side). */
function project(c: Camera, lon: number, lat: number) {
  const lat0 = c.centre[1] * RAD
  const la = lat * RAD
  const d = (lon - c.centre[0]) * RAD
  const cl = Math.cos(la)
  return {
    x: cl * Math.sin(d),
    y: Math.cos(lat0) * Math.sin(la) - Math.sin(lat0) * cl * Math.cos(d),
    z: Math.sin(lat0) * Math.sin(la) + Math.cos(lat0) * cl * Math.cos(d),
  }
}

/* The land mask, decoded once and shared by every globe on the page. */
let landMask: Promise<Uint8ClampedArray | null> | null = null
function loadLand() {
  landMask ??= new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement("canvas")
      canvas.width = 360
      canvas.height = 140
      const ctx = canvas.getContext("2d", { willReadFrequently: true })
      if (!ctx) return resolve(null)
      ctx.drawImage(img, 0, 0)
      resolve(ctx.getImageData(0, 0, 360, 140).data)
    }
    img.onerror = () => resolve(null)
    img.src = "/map/land.png"
  })
  return landMask
}

function isLand(mask: Uint8ClampedArray | null, lon: number, lat: number) {
  if (!mask || lat > 80 || lat < -60) return false
  const x = Math.floor((((lon + 180) % 360) + 360) % 360)
  const y = Math.min(139, Math.floor(80 - lat))
  return mask[(y * 360 + x) * 4] > 127
}

/* The globe's colours come from CSS (`--globe-*` in globals.css), read
   each time it opens so it follows the theme. */
function readColors(el: Element) {
  const s = getComputedStyle(el)
  const v = (name: string) => s.getPropertyValue(name).trim()
  return {
    land: v("--globe-land"),
    sea: v("--globe-sea"),
    pin: v("--globe-pin"),
    card: v("--globe-card"),
  }
}

export function Globe({
  open,
  openedAt,
  pin,
  className,
}: {
  open: boolean
  /** a new value restarts the opening flight */
  openedAt: number
  /** longitude, latitude */
  pin: readonly [number, number]
  className?: string
}) {
  const ref = React.useRef<HTMLCanvasElement>(null)
  /* Set once the reader moves the globe; the flight then lets go of it. */
  const manual = React.useRef<Camera | null>(null)
  const camera = React.useRef<Camera>(WORLD)

  React.useEffect(() => {
    manual.current = null
  }, [openedAt])

  React.useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx || !open) return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")
    const to: Camera = { centre: [pin[0], pin[1]], scale: CLOSE }
    const colors = readColors(canvas)
    let mask: Uint8ClampedArray | null = null
    let frame = 0
    let live = true
    void loadLand().then((m) => {
      mask = m
    })

    const draw = (now: number) => {
      if (!live) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      if (canvas.width !== Math.round(w * dpr)) {
        canvas.width = Math.round(w * dpr)
        canvas.height = Math.round(h * dpr)
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)

      const view = manual.current ?? flight(to, openedAt, now, reduced.matches)
      camera.current = view
      const R = Math.min(w, h) * FILL * view.scale
      const mx = w / 2
      const my = h / 2

      // The grid for this zoom: degrees between dots so they sit SPACING
      // pixels apart, rounded to a power of two.
      const gap = 2 ** Math.ceil(Math.log2(SPACING / R / RAD))
      // Only the part of the globe inside the card: at a close zoom the
      // face is far bigger than the view, and most dots would be off it.
      const reach = Math.min(90, Math.hypot(w, h) / 2 / R / RAD + gap)
      const latMin = Math.max(-90, view.centre[1] - reach)
      const latMax = Math.min(90, view.centre[1] + reach)

      for (let lat = Math.ceil(latMin / gap) * gap; lat <= latMax; lat += gap) {
        const lonStep = gap / Math.max(Math.cos(lat * RAD), 0.08)
        const spread =
          reach >= 89
            ? 180
            : Math.min(180, reach / Math.max(Math.cos(lat * RAD), 0.08))
        const lonFrom = Math.ceil((view.centre[0] - spread) / lonStep) * lonStep
        for (
          let lon = lonFrom;
          lon <= view.centre[0] + spread;
          lon += lonStep
        ) {
          const p = project(view, lon, lat)
          if (p.z <= 0) continue
          const x = mx + p.x * R
          const y = my - p.y * R
          if (x < -2 || x > w + 2 || y < -2 || y > h + 2) continue
          const land = isLand(mask, lon, lat)
          // Dots shrink and fade toward the rim with the globe's curve.
          const r = (land ? 0.9 : 0.5) * (0.6 + 0.4 * p.z)
          ctx.globalAlpha = (land ? 1 : 0.65) * (0.35 + 0.65 * p.z)
          ctx.fillStyle = land ? colors.land : colors.sea
          ctx.beginPath()
          ctx.arc(x, y, r, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      // A hairline rim, so the globe reads as a ball at every zoom.
      ctx.globalAlpha = 0.35
      ctx.strokeStyle = colors.sea
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.arc(mx, my, R, 0, Math.PI * 2)
      ctx.stroke()

      // The pin: a ring that keeps spreading out, a soft glow, and a solid
      // dot with a rim of the card's colour.
      const pp = project(view, pin[0], pin[1])
      if (pp.z > 0) {
        const px = mx + pp.x * R
        const py = my - pp.y * R
        if (!reduced.matches) {
          const wave = (now / 2200) % 1
          ctx.globalAlpha = (1 - wave) * 0.7
          ctx.strokeStyle = colors.pin
          ctx.lineWidth = 1.2
          ctx.beginPath()
          ctx.arc(px, py, 4 + 18 * wave, 0, Math.PI * 2)
          ctx.stroke()
        }
        ctx.globalAlpha = 0.18
        ctx.fillStyle = colors.pin
        ctx.beginPath()
        ctx.arc(px, py, 8, 0, Math.PI * 2)
        ctx.fill()
        ctx.globalAlpha = 1
        ctx.fillStyle = colors.card
        ctx.beginPath()
        ctx.arc(px, py, 4.2, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = colors.pin
        ctx.beginPath()
        ctx.arc(px, py, 3, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1
      frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)

    /* Drag to turn it with the pointer; scroll or pinch to zoom. */
    const degPerPx = () =>
      1 /
      RAD /
      Math.max(
        Math.min(canvas.clientWidth, canvas.clientHeight) *
          FILL *
          camera.current.scale,
        1
      )
    let drag: { id: number; x: number; y: number } | null = null
    const onDown = (e: PointerEvent) => {
      canvas.setPointerCapture(e.pointerId)
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY }
      canvas.dataset.dragging = ""
    }
    const onMove = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return
      const d = degPerPx()
      const c = camera.current
      manual.current = clampCamera({
        centre: [
          c.centre[0] - (e.clientX - drag.x) * d,
          c.centre[1] + (e.clientY - drag.y) * d,
        ],
        scale: c.scale,
      })
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY }
    }
    const onUp = () => {
      drag = null
      delete canvas.dataset.dragging
    }
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const rate = e.ctrlKey ? 0.01 : 0.0025
      const c = camera.current
      manual.current = clampCamera({
        centre: c.centre,
        scale: c.scale * Math.exp(-e.deltaY * rate),
      })
    }
    canvas.addEventListener("pointerdown", onDown)
    canvas.addEventListener("pointermove", onMove)
    canvas.addEventListener("pointerup", onUp)
    canvas.addEventListener("pointercancel", onUp)
    canvas.addEventListener("wheel", onWheel, { passive: false })
    return () => {
      live = false
      cancelAnimationFrame(frame)
      canvas.removeEventListener("pointerdown", onDown)
      canvas.removeEventListener("pointermove", onMove)
      canvas.removeEventListener("pointerup", onUp)
      canvas.removeEventListener("pointercancel", onUp)
      canvas.removeEventListener("wheel", onWheel)
    }
  }, [open, openedAt, pin])

  return <canvas ref={ref} aria-hidden="true" className={className} />
}
