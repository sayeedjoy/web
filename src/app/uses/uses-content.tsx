"use client"

import { useState, type PointerEvent } from "react"
import Image from "next/image"

import { Section, SectionLabel } from "@/components/site/section"
import type { HardwareItem, Spot, UsesData } from "@/data/uses"
import { cn } from "@/lib/utils"

/**
 * Thumbnail tile that falls back to the item's first letter when the image is
 * missing (e.g. before the matching file is dropped into /public). The image
 * goes through next/image, so a 1000px product shot ships at the tile's size;
 * `sizes` says how wide the tile renders. onError is one reason this whole
 * tree is a client island; the photo↔list highlight state below is the other.
 *
 * `fit` matters: photos that should fill their frame use `object-cover`, while
 * product shots and app icons — which arrive in every aspect ratio — use
 * `object-contain` so nothing is cropped.
 *
 * Pass `alt` only when the image carries meaning on its own. Omitting it marks
 * the tile decorative (the adjacent label already names it), so screen readers
 * don't announce the same product twice.
 */
function Thumb({
  src,
  name,
  alt,
  className,
  imgClassName,
  rounded = "rounded-md",
  fit = "object-cover",
  sizes = "32px",
  priority = false,
}: {
  src: string
  name: string
  alt?: string
  className?: string
  imgClassName?: string
  rounded?: string
  fit?: "object-cover" | "object-contain"
  /** rendered width of the image, for next/image's srcset */
  sizes?: string
  /** set for the above-the-fold hero so the LCP image is preloaded */
  priority?: boolean
}) {
  const [failed, setFailed] = useState(false)
  const decorative = alt === undefined

  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center overflow-hidden text-muted-foreground",
        rounded,
        // The letter placeholder needs a surface of its own, otherwise a broken
        // image reads as a stray character floating in the layout.
        failed && "bg-muted",
        className
      )}
      {...(decorative
        ? { "aria-hidden": true }
        : failed
          ? { role: "img", "aria-label": alt }
          : {})}
    >
      {failed ? (
        <span className="text-sm font-semibold">{name.charAt(0)}</span>
      ) : (
        // `fill` covers the nearest positioned box, so this inner span keeps
        // the tile's padding around the image.
        <span className="relative size-full">
          <Image
            src={src}
            alt={decorative ? "" : alt}
            fill
            sizes={sizes}
            preload={priority}
            fetchPriority={priority ? "high" : undefined}
            className={cn(fit, imgClassName)}
            onError={() => setFailed(true)}
          />
        </span>
      )}
    </span>
  )
}

/** Same dashed surface as the home page's project cards. */
const CARD =
  "overflow-hidden rounded-xl border border-dashed border-neutral-200 bg-neutral-100/70 transition-colors duration-300 dark:border-neutral-800 dark:bg-neutral-900/60"

/** Id that ties a photo marker to its row (or, for the rig, its whole card). */
const RIG_ID = "rig"

type Marker = { id: string; label: string; spot: Spot }

/**
 * Hover only follows a real mouse. Touch fires pointerenter on tap too, and
 * letting that through would flash a highlight on every scroll-tap; taps go
 * through `onClick` on the markers instead.
 */
function mouseOnly(fn: () => void) {
  return (event: PointerEvent) => {
    if (event.pointerType === "mouse") fn()
  }
}

/**
 * The desk photo with a marker on each pictured item. A marker and its list
 * row share `active`, so pointing at either one lights up both.
 */
function DeskPhoto({
  image,
  caption,
  markers,
  active,
  setActive,
}: {
  image: string
  caption: string
  markers: Marker[]
  active: string | null
  setActive: (id: string | null) => void
}) {
  return (
    <figure>
      <div
        className="relative"
        // A tap on the bare photo dismisses a label opened by tapping a marker
        // (iOS Safari never focuses a tapped button, so blur can't do it).
        onClick={(event) => {
          if (!(event.target as Element).closest("button")) setActive(null)
        }}
      >
        {/* 4:3 matches the source shot, so the frame crops nothing;
            `object-cover` only guards against a replacement at another ratio. */}
        <Thumb
          src={image}
          name="Workspace"
          alt={caption}
          rounded="rounded-xl"
          className="aspect-[4/3] w-full"
          sizes="(min-width: 40rem) 40rem, 100vw"
          priority
        />
        {markers.map((marker, index) => {
          const on = active === marker.id
          return (
            <button
              key={marker.id}
              type="button"
              aria-label={marker.label}
              aria-pressed={on}
              onPointerEnter={mouseOnly(() => setActive(marker.id))}
              onPointerLeave={mouseOnly(() => setActive(null))}
              onFocus={() => setActive(marker.id)}
              onBlur={() => setActive(null)}
              onClick={() => setActive(marker.id)}
              // The photo is dark in both themes, so the marker colours are
              // fixed rather than theme tokens.
              className="absolute grid size-7 -translate-x-1/2 -translate-y-1/2 animate-in place-items-center rounded-full duration-500 fill-mode-both zoom-in-50 fade-in focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none motion-reduce:animate-none"
              style={{
                left: `${marker.spot.x}%`,
                top: `${marker.spot.y}%`,
                // One staggered arrival once the photo is up; nothing after.
                animationDelay: `${400 + index * 120}ms`,
              }}
            >
              <span
                className={cn(
                  "size-2.5 rounded-full bg-white shadow-[0_0_0_4px_rgba(255,255,255,0.22),0_2px_8px_rgba(0,0,0,0.5)] transition-[box-shadow,scale] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
                  on &&
                    "scale-125 shadow-[0_0_0_7px_rgba(255,255,255,0.3),0_2px_8px_rgba(0,0,0,0.5)]"
                )}
              />
              <span
                aria-hidden="true"
                className={cn(
                  "pointer-events-none absolute bottom-full left-1/2 mb-1 -translate-x-1/2 translate-y-1 rounded-md bg-black/75 px-2 py-1 text-xs font-medium whitespace-nowrap text-white opacity-0 backdrop-blur-sm transition-[opacity,translate] duration-200",
                  on && "translate-y-0 opacity-100"
                )}
              >
                {marker.label}
              </span>
            </button>
          )
        })}
      </div>
      <figcaption className="mt-2.5 text-sm text-muted-foreground">
        {caption}
      </figcaption>
    </figure>
  )
}

/**
 * One spec row: role label, product shot, name and optional detail. On wide
 * screens the role sits in its own column so the list reads as a spec sheet;
 * on phones it stacks above the name to leave the name room to wrap.
 */
function SpecRow({
  item,
  highlighted,
  onPointerEnter,
  onPointerLeave,
}: {
  item: HardwareItem
  highlighted?: boolean
  onPointerEnter?: (event: PointerEvent) => void
  onPointerLeave?: (event: PointerEvent) => void
}) {
  return (
    <li
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      className={cn(
        "flex items-center gap-3 px-3 py-2.5 transition-colors duration-300 sm:grid sm:grid-cols-[6rem_auto_minmax(0,1fr)]",
        highlighted && "bg-neutral-200/70 dark:bg-neutral-800/70"
      )}
    >
      <span className="hidden text-[13px] text-neutral-500 sm:block dark:text-neutral-400">
        {item.role}
      </span>
      {/* Product shots come in mixed ratios and backgrounds (some transparent,
          some baked white), so they sit contained on a white tile. */}
      <Thumb
        src={item.image}
        name={item.name}
        fit="object-contain"
        className="size-10 bg-white p-1 ring-1 ring-black/5"
      />
      <span className="min-w-0">
        <span className="block text-[13px] text-neutral-500 sm:hidden dark:text-neutral-400">
          {item.role}
        </span>
        <span className="block text-[14px] leading-snug font-medium text-pretty text-foreground">
          {item.name}
        </span>
        {item.description ? (
          <span className="block text-[13px] leading-snug text-neutral-500 dark:text-neutral-400">
            {item.description}
          </span>
        ) : null}
      </span>
    </li>
  )
}

const DIVIDED =
  "divide-y divide-dashed divide-neutral-200 dark:divide-neutral-800"

export function UsesContent({ data }: { data: UsesData }) {
  const [active, setActive] = useState<string | null>(null)
  const { rig, gear } = data

  const markers: Marker[] = [
    ...(rig.spot ? [{ id: RIG_ID, label: rig.name, spot: rig.spot }] : []),
    ...gear.flatMap((item) =>
      item.spot ? [{ id: item.name, label: item.name, spot: item.spot }] : []
    ),
  ]

  return (
    <div>
      <DeskPhoto
        image={data.hero.image}
        caption={data.hero.caption}
        markers={markers}
        active={active}
        setActive={setActive}
      />

      {/* The build — its parts live in one case, so the whole card answers to
          the single "Desktop PC" marker on the photo. */}
      <Section className="pt-10">
        <SectionLabel>
          The <b>Rig</b> under the desk.
        </SectionLabel>
        <ul
          onPointerEnter={
            rig.spot ? mouseOnly(() => setActive(RIG_ID)) : undefined
          }
          onPointerLeave={
            rig.spot ? mouseOnly(() => setActive(null)) : undefined
          }
          className={cn(
            CARD,
            DIVIDED,
            active === RIG_ID &&
              "border-neutral-400 bg-neutral-200/60 dark:border-neutral-600 dark:bg-neutral-800/70"
          )}
        >
          {rig.parts.map((item) => (
            <SpecRow key={item.name} item={item} />
          ))}
        </ul>
      </Section>

      <Section>
        <SectionLabel>
          What my <b>Hands</b> are on.
        </SectionLabel>
        <ul className={cn(CARD, DIVIDED)}>
          {gear.map((item) => (
            <SpecRow
              key={item.name}
              item={item}
              highlighted={active === item.name}
              onPointerEnter={
                item.spot ? mouseOnly(() => setActive(item.name)) : undefined
              }
              onPointerLeave={
                item.spot ? mouseOnly(() => setActive(null)) : undefined
              }
            />
          ))}
        </ul>
      </Section>

      <Section>
        <SectionLabel>
          The <b>Apps</b> I open every day.
        </SectionLabel>
        <ul className="grid grid-cols-4 gap-x-3 gap-y-6">
          {data.software.map((app) => (
            <li
              key={app.name}
              className="flex flex-col items-center gap-2 text-center"
            >
              <Thumb
                src={app.icon}
                name={app.name}
                rounded="rounded-[14px]"
                fit="object-contain"
                className="size-14 border border-dashed border-neutral-200 bg-neutral-100/70 p-3 dark:border-neutral-800 dark:bg-neutral-900/60"
                // Single-colour white artwork disappears on the light tile, so
                // flip it to dark there and leave it alone in dark mode.
                imgClassName={app.mono ? "invert dark:invert-0" : undefined}
              />
              <span className="text-xs text-neutral-500 dark:text-neutral-400">
                {app.name}
              </span>
            </li>
          ))}
        </ul>
        {data.softwareNote ? (
          <p className="mt-6 text-sm text-muted-foreground italic">
            {data.softwareNote}
          </p>
        ) : null}
      </Section>
    </div>
  )
}
