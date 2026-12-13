"use client"

import * as React from "react"
import Image from "next/image"

import { Mascot } from "@/components/home/mascot"
import { cn } from "@/lib/utils"

/* The two faces trade places through a short blur, in the same frame. */
const FACE =
  "absolute inset-0 transition-[opacity,filter,scale] duration-300 ease-(--ease-emphasized) motion-reduce:transition-opacity"

/**
 * My photo at the top of the home page, a plain rounded square. A click
 * swaps it, in place, for my mascot, which turns its head toward the
 * pointer; clicking the mascot brings the photo back.
 *
 * The photo is a button, and the mascot is one of its own (page-mascot's
 * "boop"), so neither nests in the other: they lie stacked in the frame,
 * the hidden one inert, and the frame catches either click as it bubbles.
 * The sprite sheets load once the photo is pointed at or focused, so they
 * are there by the click and the first swap fades like the rest.
 */
export function AvatarMascot({
  src,
  name,
  mascot,
}: {
  src: string
  name: string
  mascot?: { directions: string; reactions: string }
}) {
  const [showMascot, setShowMascot] = React.useState(false)
  const [armed, setArmed] = React.useState(false)
  const photoRef = React.useRef<HTMLButtonElement>(null)
  const mascotRef = React.useRef<HTMLDivElement>(null)
  // Set when the swap came from the keyboard-focused face: the face that
  // shows next takes focus, so it isn't lost when the old one goes inert.
  const carryFocus = React.useRef(false)

  React.useEffect(() => {
    if (!carryFocus.current) return
    carryFocus.current = false
    const next = showMascot
      ? mascotRef.current?.querySelector("button")
      : photoRef.current
    next?.focus()
  }, [showMascot])

  const photo = (
    <Image
      src={src}
      alt={mascot ? "" : name}
      width={160}
      height={160}
      priority
      className="size-full origin-[50%_30%] scale-[1.45] object-cover"
    />
  )

  return (
    // The box: the picture fills it edge to edge, with no ring or mat
    // around it, only the 12px corners.
    <div
      className="block size-11 shrink-0 rounded-[12px] transition-transform duration-150 ease-out active:scale-95 motion-reduce:active:scale-100"
      onPointerEnter={() => setArmed(true)}
      onFocus={() => setArmed(true)}
      onClick={(e) => {
        if (!mascot) return
        carryFocus.current = e.currentTarget.contains(document.activeElement)
        setArmed(true)
        setShowMascot((v) => !v)
      }}
    >
      <div className="relative size-full overflow-hidden rounded-[12px] bg-muted">
        {mascot && armed ? (
          <div
            ref={mascotRef}
            inert={!showMascot}
            className={cn(
              FACE,
              "flex items-center justify-center",
              showMascot
                ? "scale-100 opacity-100 blur-none"
                : "scale-90 opacity-0 blur-[3px]"
            )}
          >
            <Mascot
              directions={mascot.directions}
              reactions={mascot.reactions}
              size={40}
              label={`${name} mascot`}
            />
          </div>
        ) : null}
        {mascot ? (
          <button
            ref={photoRef}
            type="button"
            aria-label={`${name}. Show my mascot`}
            inert={showMascot}
            className={cn(
              FACE,
              "cursor-pointer rounded-[12px] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset",
              showMascot
                ? "scale-110 opacity-0 blur-[3px]"
                : "scale-100 opacity-100 blur-none"
            )}
          >
            {photo}
          </button>
        ) : (
          photo
        )}
      </div>
    </div>
  )
}
