/**
 * Server-only project data layer.
 *
 * The `content/project/` collection: its frontmatter schema and typed query
 * helpers. Loading, validation, drafts, and caching live in `lib/collection.ts`.
 * Like `lib/blog.ts`, this reaches Node `fs` and must ONLY be imported by Server
 * Components, Server Actions, or route handlers — never from a file marked
 * `"use client"`. Projects are public by design, but keeping the import
 * discipline avoids accidentally pulling `fs` into a client bundle.
 */
import { defineCollection, type Entry } from "./collection"

export interface ProjectMetadata {
  title: string
  /** one-line subtitle shown under the title */
  subtitle: string
  /** ISO yyyy-mm-dd date used for ordering, newest first */
  date: string
  /** square icon path under /public, shown on the /project list, e.g. "/projects/foo.png" */
  icon?: string
  /** dark-ink transparent icon that needs a white backing plate */
  iconPlate?: boolean
  /** feature image path under /public, e.g. "/projects/foo/cover.png" */
  image?: string
  /**
   * Screenshot shown on the project page and the /project list hover preview,
   * e.g. "/projects/hover/foo-preview.webp". Optional.
   */
  preview?: string
  /** framing hint for the project detail screenshot; defaults to "landscape" */
  previewLayout?: "landscape" | "portrait"
  /** tech stack names — keys of MY_STACKS render with an icon */
  stack: string[]
  /** public live/demo URL */
  liveUrl?: string
  /** public Google Play Store URL */
  playStoreUrl?: string
  /** public source-code URL */
  githubUrl?: string
  /** drafts are hidden in production, visible in dev */
  draft?: boolean
}

export type Project = Entry<ProjectMetadata>

const projects = defineCollection({
  dir: "project",
  label: "Project",
  required: ["title", "subtitle"],
  normalize: (data, date): ProjectMetadata => ({
    title: data.title as string,
    subtitle: data.subtitle as string,
    date,
    icon: typeof data.icon === "string" ? data.icon : undefined,
    iconPlate: data.iconPlate === true,
    image: typeof data.image === "string" ? data.image : undefined,
    preview: typeof data.preview === "string" ? data.preview : undefined,
    previewLayout: data.previewLayout === "portrait" ? "portrait" : "landscape",
    stack: Array.isArray(data.stack) ? (data.stack as string[]) : [],
    liveUrl: typeof data.liveUrl === "string" ? data.liveUrl : undefined,
    playStoreUrl:
      typeof data.playStoreUrl === "string" ? data.playStoreUrl : undefined,
    githubUrl: typeof data.githubUrl === "string" ? data.githubUrl : undefined,
    draft: data.draft === true,
  }),
})

/** All projects, newest first. Drafts appear only in development. */
export const getAllProjects: () => Project[] = projects.all

export const getProjectBySlug: (slug: string) => Project | undefined =
  projects.bySlug
