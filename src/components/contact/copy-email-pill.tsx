"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { getContactEmail } from "@/app/actions"
import { PILL_CLASS } from "@/components/site/pill"

const LABEL = "Copy email"
const DONE = "Copied!"

/**
 * Hero pill that copies the contact email. The address is fetched from the
 * server action on click, so it never appears in props or rendered HTML. The
 * label swaps letter by letter so the confirmation reads as a response to the
 * click.
 */
export function CopyEmailPill() {
  const [copied, setCopied] = React.useState(false)
  const reduce = useReducedMotion() ?? false

  async function onClick() {
    try {
      const email = await getContactEmail()
      await navigator.clipboard.writeText(email)
      setCopied(true)
      setTimeout(() => setCopied(false), 1400)
    } catch {
      // Clipboard unavailable (insecure context); nothing to confirm.
    }
  }

  const label = copied ? DONE : LABEL

  return (
    <button type="button" onClick={onClick} className={PILL_CLASS}>
      <span className="flex items-center self-center pr-[6px]">
        <span className="flex size-[13px] shrink-0 items-center justify-center">
          {copied ? (
            <svg
              viewBox="0 0 9 9"
              fill="none"
              aria-hidden
              className="size-full"
            >
              <path
                d="M1.5 4.5L3.6 6.6L7.5 2.1"
                stroke="currentColor"
                strokeWidth="0.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          ) : (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
              className="size-full"
            >
              <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
              <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
            </svg>
          )}
        </span>
      </span>
      <span aria-live="polite" className="relative inline-flex">
        {/* invisible sizer holds the width of whichever label is showing */}
        <span className="invisible whitespace-pre">{label}</span>
        <span className="absolute inset-0 inline-flex">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span key={label} className="inline-flex">
              {[...label].map((ch, i) => (
                <motion.span
                  key={i}
                  initial={
                    reduce ? false : { opacity: 0, y: 8, filter: "blur(3px)" }
                  }
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, transition: { duration: 0.08 } }}
                  transition={{
                    type: "spring",
                    stiffness: 460,
                    damping: 30,
                    mass: 0.55,
                    delay: i * 0.025,
                  }}
                >
                  {ch === " " ? " " : ch}
                </motion.span>
              ))}
            </motion.span>
          </AnimatePresence>
        </span>
      </span>
    </button>
  )
}
