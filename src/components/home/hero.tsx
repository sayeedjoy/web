import { Identity } from "@/components/home/identity"
import { Intro } from "@/components/home/intro"

/* The top of the home page, in the reference site's shape: the photo,
   name and contact icons on one line (Identity), then the bio (Intro).
   The home page has no navbar, so the identity row starts where the
   header's would end (--header-height), as on the reference. */
export function Hero() {
  return (
    <section
      id="about"
      className="w-full pt-(--header-height) pb-[calc(var(--space-section)/2)]"
    >
      <Identity />
      <Intro />
    </section>
  )
}
