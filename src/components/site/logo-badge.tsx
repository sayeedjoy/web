"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import Link from "next/link"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

const noopSubscribe = () => () => {}

const CARD_W = 290
const EDGE = 12

type Variant = "current" | "past" | "project"

/**
 * An inline company/project mark inside a bio sentence. All three variants sit
 * on a 21px line box so they share the 15px body text's rhythm:
 *
 * - current — logo + name on a soft pill wash (h-21, px-10)
 * - past    — 21px round logo, greyscale until hovered, then full colour
 * - project — 21px app icon at full colour, name in the foreground colour
 *
 * With a `preview`, hovering opens a 290px screenshot card 12px above the
 * badge that tracks the cursor horizontally (clamped to the viewport). It is
 * portalled to <body> because a <div> can't nest inside the bio's <p>.
 */
export function LogoBadge({
  variant,
  text,
  href,
  logo,
  preview,
}: {
  variant: Variant
  text: string
  href: string
  logo?: string
  preview?: string
}) {
  const ref = React.useRef<HTMLAnchorElement>(null)
  const reduce = useReducedMotion() ?? false
  const [open, setOpen] = React.useState(false)
  const [pos, setPos] = React.useState({ x: 0, y: 0 })
  // The portal target (<body>) only exists on the client.
  const mounted = React.useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  )

  const place = React.useCallback((clientX?: number) => {
    const r = ref.current?.getBoundingClientRect()
    if (!r) return
    const half = CARD_W / 2
    const cx = clientX ?? r.left + r.width / 2
    const max = document.documentElement.clientWidth - half - EDGE
    setPos({
      x: Math.min(Math.max(cx, half + EDGE), max) - half,
      y: r.top - EDGE,
    })
  }, [])

  // Keep the fixed card glued to the badge if the page scrolls under it.
  React.useEffect(() => {
    if (!open) return
    const onScroll = () => place()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [open, place])

  const hoverable = Boolean(preview)
  const handlers = hoverable
    ? {
        onPointerEnter: (e: React.PointerEvent) => {
          if (e.pointerType !== "mouse") return
          place(e.clientX)
          setOpen(true)
        },
        onPointerMove: (e: React.PointerEvent) => {
          if (e.pointerType === "mouse") place(e.clientX)
        },
        onPointerLeave: () => setOpen(false),
        onFocus: () => {
          place()
          setOpen(true)
        },
        onBlur: () => setOpen(false),
      }
    : {}

  const inner = <BadgeBody variant={variant} text={text} logo={logo} />
  const className =
    "relative cursor-pointer rounded-full focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"

  return (
    <>
      {href.startsWith("/") ? (
        <Link ref={ref} href={href} className={className} {...handlers}>
          {inner}
        </Link>
      ) : (
        <a
          ref={ref}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={className}
          {...handlers}
        >
          {inner}
        </a>
      )}
      {mounted && preview
        ? createPortal(
            <div
              className="pointer-events-none fixed left-0 z-50"
              style={{ top: pos.y, transform: "translateY(-100%)" }}
            >
              <AnimatePresence>
                {open ? (
                  <motion.div
                    initial={
                      reduce
                        ? { opacity: 0, x: pos.x }
                        : { opacity: 0, y: 16, filter: "blur(12px)", x: pos.x }
                    }
                    animate={{
                      opacity: 1,
                      y: 0,
                      filter: "blur(0px)",
                      x: pos.x,
                    }}
                    exit={
                      reduce
                        ? { opacity: 0 }
                        : { opacity: 0, y: 10, filter: "blur(10px)" }
                    }
                    transition={{
                      opacity: { duration: 0.2, ease: "easeOut" },
                      y: { duration: 0.2, ease: "easeOut" },
                      filter: { duration: 0.24, ease: "easeOut" },
                      x: { type: "tween", duration: 0.16, ease: "easeOut" },
                    }}
                    style={{ width: CARD_W }}
                  >
                    <div className="w-full overflow-hidden rounded-[5px] bg-white shadow-[0px_53px_79px_rgba(0,0,0,0.25)] dark:bg-zinc-900">
                      {/* eslint-disable-next-line @next/next/no-img-element -- intrinsic aspect, no layout box to reserve */}
                      <img
                        src={preview}
                        alt=""
                        draggable={false}
                        className="block w-full"
                      />
                    </div>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>,
            document.body
          )
        : null}
    </>
  )
}

function BadgeBody({
  variant,
  text,
  logo,
}: {
  variant: Variant
  text: string
  logo?: string
}) {
  /* eslint-disable @next/next/no-img-element -- 15–21px marks; next/image adds nothing here */
  if (variant === "current") {
    return (
      <span className="inline-flex h-[21px] items-center justify-center gap-[5px] rounded-full bg-badge px-[10px] align-middle">
        {logo ? (
          <img
            src={logo}
            alt=""
            draggable={false}
            className="size-[15px] rounded-full object-cover"
          />
        ) : null}
        <span className="text-[14px] leading-none font-medium text-foreground">
          {text}
        </span>
      </span>
    )
  }

  if (variant === "past") {
    return (
      <span className="group/past whitespace-nowrap">
        {logo ? (
          <span className="mx-px inline-block size-[21px] align-middle">
            <img
              src={logo}
              alt=""
              draggable={false}
              className="size-full rounded-full object-cover opacity-70 grayscale transition-[filter,opacity] duration-300 group-hover/past:opacity-100 group-hover/past:grayscale-0"
            />
          </span>
        ) : null}{" "}
        <span className="font-medium text-neutral-600 transition-colors duration-300 group-hover/past:text-black dark:text-neutral-300 dark:group-hover/past:text-white">
          {text}
        </span>
      </span>
    )
  }

  return (
    <span className="whitespace-nowrap">
      {logo ? (
        <span className="mx-px inline-block size-[21px] align-middle">
          <img
            src={logo}
            alt=""
            draggable={false}
            className="size-full rounded-[5px] object-contain"
          />
        </span>
      ) : null}{" "}
      <span className="font-medium text-black dark:text-white">{text}</span>
    </span>
  )
  /* eslint-enable @next/next/no-img-element */
}
