import { StackIcon } from "@/components/site/stack-icon"
import { cn } from "@/lib/utils"

/**
 * 28px pill: 16px stack icon (when the name is in MY_STACKS) and a 14px
 * medium-weight label in the sans face. Used by the home Stack section.
 */
export function StackBadge({
  name,
  className,
}: {
  name: string
  className?: string
}) {
  return (
    <span
      className={cn(
        "flex h-7 items-center gap-1.5 rounded-full bg-neutral-100 px-2.5 dark:bg-neutral-900/80",
        className
      )}
    >
      <StackIcon name={name} size={16} />
      <span className="text-sm leading-5 font-medium text-neutral-800 dark:text-neutral-100">
        {name}
      </span>
    </span>
  )
}
