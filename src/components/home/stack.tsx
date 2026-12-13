import { Section, SectionLabel } from "@/components/site/section"
import { StackBadge } from "@/components/home/stack-badge"
import { HOME_STACKS } from "@/lib/stackicon"

export function Stack() {
  return (
    <Section>
      <SectionLabel>
        The <b>Stack</b> I build with.
      </SectionLabel>

      <ul className="flex flex-wrap gap-1.5">
        {HOME_STACKS.map((name) => (
          <li key={name}>
            <StackBadge name={name} />
          </li>
        ))}
      </ul>
    </Section>
  )
}
