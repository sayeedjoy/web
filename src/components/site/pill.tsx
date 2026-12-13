import { cn } from "@/lib/utils"

/** The hero's soft grey pill: 14/20 text, 12×4 padding, 13.5px radius. */
export const PILL_CLASS =
  "inline-flex h-auto items-center justify-center rounded-[13.5px] bg-pill px-[12px] py-[4px] text-[14px] leading-[20px] font-normal tracking-[-0.28px] text-pill-foreground transition-[background-color,scale] duration-200 select-none hover:scale-[1.02] hover:bg-pill-hover focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none active:scale-[0.93] motion-reduce:transition-colors motion-reduce:hover:scale-100 motion-reduce:active:scale-100"

/** Thin 1px-stroke north-east arrow, drawn at 15px beside pill labels. */
export function ArrowGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      className={cn("size-[15px] shrink-0", className)}
    >
      <path
        d="M7 7h10v10M7 17 17 7"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function PillLink({
  href,
  children,
}: {
  href: string
  children: React.ReactNode
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={PILL_CLASS}
    >
      {children}
      <span className="flex pl-[6px]">
        <ArrowGlyph />
      </span>
    </a>
  )
}
