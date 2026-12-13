import { getAudioContext, playSound } from "@/lib/sound-engine"
import type { switch005Sound } from "@/lib/switch-005"

// The theme-switch click. The sample is a ~28KB data URI (lib/switch-005.ts),
// so it is loaded on its own chunk instead of riding in every page's JS:
// warmThemeSound() fetches it once the page is idle.

let sample: typeof switch005Sound | null = null

const loadSample = () =>
  import("@/lib/switch-005").then((module) => {
    sample = module.switch005Sound
  })

/** Fetch the sample in the background, once the page has settled. */
export function warmThemeSound() {
  const warm = () => void loadSample().catch(() => {})
  if (typeof window.requestIdleCallback === "function") {
    const id = window.requestIdleCallback(warm, { timeout: 5000 })
    return () => window.cancelIdleCallback(id)
  }
  // Safari has no requestIdleCallback; a plain delay stands in for it.
  const id = window.setTimeout(warm, 2000)
  return () => window.clearTimeout(id)
}

/**
 * Play the click. Call it straight from the click or key handler: browsers
 * only let an AudioContext start inside a user gesture (Safari most strictly),
 * so the context is created and resumed here, synchronously, before anything
 * awaits.
 *
 * If the sample hasn't loaded yet, the switch is silent and the load starts
 * now. A click that arrives a second late reads as a glitch, not feedback.
 * Fire-and-forget throughout: a play failure must never block the switch.
 */
export function playThemeSound() {
  try {
    const context = getAudioContext()
    if (context.state === "suspended") void context.resume().catch(() => {})
  } catch {
    // No Web Audio support: stay silent.
    return
  }

  if (!sample) {
    void loadSample().catch(() => {})
    return
  }
  void playSound(sample.dataUri, { volume: 0.5 }).catch(() => {})
}
