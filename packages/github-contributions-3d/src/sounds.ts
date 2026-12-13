// Web Audio playback engine + bundled CC0 UI sound effects by Kenney (kenney.nl).

export type SoundAsset = {
  name: string
  dataUri: string
  duration: number
  format: "mp3"
  license: "CC0"
  author: "Kenney"
}

export type PlaySoundOptions = {
  volume?: number
  playbackRate?: number
}

let audioContext: AudioContext | null = null
const bufferCache = new Map<string, AudioBuffer>()

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined" || typeof AudioContext === "undefined") {
    return null
  }
  if (!audioContext) {
    audioContext = new AudioContext()
  }
  return audioContext
}

async function decodeAudioData(
  ctx: AudioContext,
  dataUri: string
): Promise<AudioBuffer> {
  const cached = bufferCache.get(dataUri)
  if (cached) return cached

  const base64 = dataUri.split(",")[1]
  const binaryString = atob(base64)
  const bytes = new Uint8Array(binaryString.length)
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i)
  }

  const audioBuffer = await ctx.decodeAudioData(bytes.buffer.slice(0))
  bufferCache.set(dataUri, audioBuffer)
  return audioBuffer
}

export async function playSound(
  dataUri: string,
  options: PlaySoundOptions = {}
): Promise<void> {
  const ctx = getAudioContext()
  if (!ctx) return

  if (ctx.state === "suspended") {
    await ctx.resume()
  }

  const { volume = 1, playbackRate = 1 } = options
  const buffer = await decodeAudioData(ctx, dataUri)
  const source = ctx.createBufferSource()
  const gain = ctx.createGain()

  source.buffer = buffer
  source.playbackRate.value = playbackRate
  gain.gain.value = volume

  source.connect(gain)
  gain.connect(ctx.destination)
  source.start(0)
}

export const open002Sound: SoundAsset = {
  name: "open-002",
  dataUri:
    "data:audio/mpeg;base64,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jInITA0LpKEiPfXtt0C+imsupGwlB7SZRJCcEvTUxcLwelO6mWmzKUupGpT0FMm/r0vVR3bb0WZzZcz/+1LEPIASSY2FuPaAEU2F7z+eYAIY5mI4UCXqU76/rUZv/1OySZUSjF/////65iKuHiGRyphIHKdTpomioRwqlsOV6rXr17Fbk8AQkiAZDWIgaBoGQVBUNcFQ0JsFQVPcQgqCoKgr1nRKCrivxEDQNA0CoKgq7////BoOFgaBr/y1TEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/7UsQng8AAAaQAAAAgAAA0gAAABFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV",
  duration: 0.315,
  format: "mp3",
  license: "CC0",
  author: "Kenney",
}

export const minimize004Sound: SoundAsset = {
  name: "minimize-004",
  dataUri:
    "data:audio/mpeg;base64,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",
  duration: 0.418,
  format: "mp3",
  license: "CC0",
  author: "Kenney",
}

export const tick002Sound: SoundAsset = {
  name: "tick-002",
  dataUri:
    "data:audio/mpeg;base64,SUQzBAAAAAAAIlRTU0UAAAAOAAADTGF2ZjYyLjMuMTAwAAAAAAAAAAAAAAD/+1DAAAAAAAAAAAAAAAAAAAAAAABJbmZvAAAADwAAAAIAAAJxAKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqr//////////////////////////////////////////////////////////////////wAAAABMYXZjNjIuMTEAAAAAAAAAAAAAAAAkA0AAAAAAAAACcWqUn44AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//tQxAAACLwBcZQBgAGnonI/HtAC8cAABBIASsuD44uD4Pg+bBAEAQBAuD4f+J+oMP5QMZQHwfD/4Pg+H//EgIBiXBAMf4Pg+f8MP+oEAQB8HwfD/wfB8HwfNREIqu7w8s7szXZuOBIMBAK2Bb77cjWsysMo/k8zZ1xYgFqdII0iJHqdAgyjEBysoRoS4kQJSYoRin3dZuZEkFzQ1iSHUbD6gs60qJRJFrr2opUjj1nEpk+a/9n20f9X/NUUdRjUs2//AqmIkhKJhXZlVlVsAP/7UsQFgAvkr1f4+QAA8AAe54AwBiMECAAByis76C4rsWqArcYHFRdoZHijOjZH8bC5HEBAHFImBSySljhIsQENKZIjBpalqMg+JJNZiMyeT+UmcpERq1pfy+UyokYlxcxcV+4S2/6RlcoCsgA1axKGlHhEeBVyzqgag0sNcRTvESjxXljwlKhos9Qdnfwa5U6p8Goa/ET9Z3iJ+sNcRP1hriJ/DSpMQU1FMy4xMDCqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq",
  duration: 0.02,
  format: "mp3",
  license: "CC0",
  author: "Kenney",
}

export const confirmation003Sound: SoundAsset = {
  name: "confirmation-003",
  dataUri:
    "data:audio/mpeg;base64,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",
  duration: 0.322,
  format: "mp3",
  license: "CC0",
  author: "Kenney",
}
