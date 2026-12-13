import { LiveClock } from "@/components/layout/live-clock"
import content from "@/data/content"
import { cn } from "@/lib/utils"

export function Footer({ minimal = false }: { minimal?: boolean }) {
  // Server component renders at request/build time, so the year stays current.
  // oxlint-disable-next-line react/purity -- runs once on the server, never re-renders
  const year = new Date().getFullYear()

  return (
    <footer className="mt-(--space-footer) pb-(--footer-inset-bottom)">
      {/* Mono on the inner pages; the home page (not minimal) sets everything
          in Geist. */}
      <div
        className={cn(
          "flex items-center justify-between text-xs text-muted-foreground tabular-nums",
          minimal && "font-mono"
        )}
      >
        <span className="tracking-wider uppercase">© {year}</span>
        <LiveClock />
      </div>
    </footer>
  )
}
