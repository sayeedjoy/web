import Image from "next/image"

import { Section, SectionLabel } from "@/components/site/section"
import { Medal, Pin } from "@/components/home/medal"
import type { Achievement } from "@/data/content"
import content from "@/data/content"

/** "WSDG 2026 — 2nd Runner-up" → { name: "WSDG 2026", result: "2nd Runner-up" } */
function splitTitle(title: string) {
  const [name, result] = title.split(/\s+—\s+/)
  return { name, result }
}

/**
 * One honour per row, each under a dashed rule. A podium finish hangs its
 * medal from that rule by the ribbon; a milestone gets a plain pin beside the
 * text; anything else falls back to the event's logo. The headline is one
 * sentence, what was won and then where: "2nd Runner-up at RoboFusion 1.0".
 */
function AchievementRow({ achievement }: { achievement: Achievement }) {
  const { name, result } = splitTitle(achievement.title)
  const { medal, mark, image, icon } = achievement
  // A milestone is reached on a platform; everything else is won at an event.
  const where = mark && !medal ? "on" : "at"

  return (
    <li className="group/award flex gap-4 border-t border-dashed border-neutral-200 pt-4 pb-5 dark:border-neutral-800">
      <div className="flex w-12 shrink-0 justify-center">
        {medal ? (
          // Up over the row's padding and rule, so the ribbon starts on it.
          <Medal tier={medal} className="-mt-[17px]" />
        ) : mark ? (
          <Pin mark={mark} />
        ) : (
          <span className="relative flex size-9 items-center justify-center overflow-hidden rounded-lg bg-neutral-100 ring-1 ring-black/5 dark:bg-neutral-900 dark:ring-white/5">
            {image ? (
              <Image
                src={image}
                alt=""
                fill
                sizes="36px"
                className="object-cover"
              />
            ) : (
              <span className="text-xs text-neutral-500 tabular-nums">
                {name.charAt(0)}
              </span>
            )}
          </span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="text-[15px] leading-5 font-semibold text-pretty text-foreground">
          {result ? (
            <>
              {result}{" "}
              <span className="font-normal text-neutral-500 dark:text-neutral-400">
                {where}
              </span>{" "}
            </>
          ) : null}
          {icon ? (
            <span className="inline-flex max-w-full items-center gap-1.5">
              <span>{name}</span>
              <Image
                src={icon}
                alt=""
                width={16}
                height={16}
                className="size-4 shrink-0 object-contain dark:brightness-150"
              />
            </span>
          ) : (
            name
          )}
        </h3>
        <p className="mt-1 text-[14px] leading-[1.65] text-pretty text-neutral-500 dark:text-neutral-400">
          {achievement.description}
        </p>
      </div>
    </li>
  )
}

export function Achievements() {
  const { achievements } = content
  if (!achievements.length) return null

  return (
    <Section id="achievements">
      <SectionLabel>
        A few <b>Achievements</b>.
      </SectionLabel>
      <ul className="border-b border-dashed border-neutral-200 dark:border-neutral-800">
        {achievements.map((achievement) => (
          <AchievementRow key={achievement.title} achievement={achievement} />
        ))}
      </ul>
    </Section>
  )
}
