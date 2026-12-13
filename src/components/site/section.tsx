import { cn } from "@/lib/utils"

function Section({
  className,
  children,
  ...props
}: React.ComponentProps<"section">) {
  return (
    <section
      className={cn("py-[calc(var(--space-section)/2)]", className)}
      {...props}
    >
      {children}
    </section>
  )
}

function SectionLabel({
  className,
  children,
  ...props
}: React.ComponentProps<"h2">) {
  return (
    <h2
      className={cn(
        // Reference title: a plain 15px sentence in muted grey, with the key
        // word wrapped in <b> lifted to the foreground ("…my <b>Focus</b>.").
        "mb-4 text-[15px] leading-relaxed text-pretty text-neutral-500 dark:text-neutral-400 [&_b]:font-medium [&_b]:text-foreground",
        className
      )}
      {...props}
    >
      {children}
    </h2>
  )
}

function SectionIntro({
  className,
  children,
  ...props
}: React.ComponentProps<"p">) {
  return (
    <p
      className={cn(
        // Reference body text: 15px, relaxed leading, neutral-500/400.
        "mb-4 text-[15px] leading-relaxed text-pretty text-neutral-500 dark:text-neutral-400",
        className
      )}
      {...props}
    >
      {children}
    </p>
  )
}

export { Section, SectionIntro, SectionLabel }
