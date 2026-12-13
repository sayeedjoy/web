import type { SkillGroup } from "./types"

// The /skills page: the agent skills I write for Claude Code and Codex. Empty
// for now, so the page shows "No skills found."; add a group to list some.
// Give a skill an `href` only once its source is public.
//
// Read directly by src/app/skills/page.tsx (a Server Component), like uses.ts.

export const skillsDescription =
  "Agent skills I write for Claude Code and Codex."

export const skills: SkillGroup[] = []
