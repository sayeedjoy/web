import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"

import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronRight } from "lucide-react"

import { MDX } from "@/components/content/mdx"
import { StackBadge } from "@/components/home/stack-badge"
import { GithubIcon } from "@/components/icons/custom-icons"
import { Footer } from "@/components/layout/footer"
import { Navbar } from "@/components/layout/navbar"
import { CopyPageMenu } from "@/components/site/copy-page-menu"
import { breadcrumbNode, JsonLd, personNode } from "@/components/site/json-ld"
import { Button } from "@/components/ui/button"
import { getAllProjects, getProjectBySlug, type Project } from "@/lib/project"
import { absoluteUrl, pageMetadata } from "@/lib/seo"
import { SITE_URL } from "@/lib/site"
import { cn } from "@/lib/utils"

// Pre-render every (non-draft) project at build time; unknown slugs 404.
export function generateStaticParams() {
  return getAllProjects().map((project) => ({ slug: project.slug }))
}

export const dynamicParams = false

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const project = getProjectBySlug(slug)
  if (!project) return {}

  const { title, subtitle, preview } = project.metadata

  // `image` is the project's square logo, which crops badly in a large card;
  // the `preview` screenshot is landscape, else the site OG image is used.
  return pageMetadata({
    title,
    description: subtitle,
    path: `/project/${project.slug}`,
    image: preview,
    markdown: true,
  })
}

function ProjectIcon({
  icon,
  iconPlate,
  title,
  size = "lg",
}: {
  icon?: string
  iconPlate?: boolean
  title: string
  size?: "sm" | "lg"
}) {
  const isSmall = size === "sm"
  const px = isSmall ? 24 : 48

  if (!icon) {
    return (
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex shrink-0 items-center justify-center bg-bg-3 font-medium text-foreground outline-1 -outline-offset-1 outline-black/8 dark:outline-white/12",
          isSmall
            ? "size-6 rounded-md text-xs"
            : "size-12 rounded-[14px] text-base"
        )}
      >
        {title.charAt(0)}
      </span>
    )
  }

  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden outline-1 -outline-offset-1 outline-black/8 dark:outline-white/12",
        isSmall ? "size-6 rounded-md" : "size-12 rounded-[14px]",
        iconPlate && (isSmall ? "bg-white p-0.5" : "bg-white p-1.5")
      )}
    >
      <Image
        src={icon}
        alt=""
        width={px}
        height={px}
        className={cn(
          "size-full",
          iconPlate ? "object-contain" : "object-cover"
        )}
        priority={!isSmall}
      />
    </span>
  )
}

function ProjectNavLink({
  project,
  direction,
}: {
  project: Project
  direction: "prev" | "next"
}) {
  const isPrev = direction === "prev"
  const { title, icon, iconPlate } = project.metadata

  return (
    <Link
      href={`/project/${project.slug}`}
      className={cn(
        "group flex flex-col gap-2 rounded-xl border border-hairline bg-bg-2/40 p-3.5 transition-colors hover:border-hairline-strong hover:bg-bg-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
        !isPrev && "sm:items-end sm:text-right"
      )}
    >
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
        {isPrev && (
          <ArrowLeft
            className="size-3 transition-transform group-hover:-translate-x-0.5"
            aria-hidden="true"
          />
        )}
        {isPrev ? "Previous" : "Next"}
        {!isPrev && (
          <ArrowRight
            className="size-3 transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        )}
      </span>
      <span
        className={cn(
          "flex items-center gap-2.5 text-sm font-medium text-foreground",
          !isPrev && "sm:flex-row-reverse"
        )}
      >
        <ProjectIcon
          icon={icon}
          iconPlate={iconPlate}
          title={title}
          size="sm"
        />
        <span className="truncate">{title}</span>
      </span>
    </Link>
  )
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const projects = getAllProjects()
  const index = projects.findIndex((entry) => entry.slug === slug)
  const project = index >= 0 ? projects[index] : getProjectBySlug(slug)
  if (!project) notFound()

  const prevProject = index > 0 ? projects[index - 1] : undefined
  const nextProject =
    index >= 0 && index < projects.length - 1 ? projects[index + 1] : undefined

  const {
    title,
    subtitle,
    icon,
    iconPlate,
    stack,
    liveUrl,
    playStoreUrl,
    githubUrl,
    date,
    preview,
    previewLayout,
  } = project.metadata

  const pagePath = `/project/${project.slug}`
  const markdownPath = `${pagePath}/index.md`
  const url = `${SITE_URL}${pagePath}`
  const sameAsLinks = [liveUrl, playStoreUrl].filter(Boolean) as string[]

  return (
    <>
      <JsonLd
        data={{
          "@graph": [
            {
              "@type": "CreativeWork",
              "@id": `${url}#project`,
              name: title,
              description: subtitle,
              url,
              sameAs:
                sameAsLinks.length > 1
                  ? sameAsLinks
                  : (sameAsLinks[0] ?? undefined),
              dateCreated: date,
              image: preview ? absoluteUrl(preview) : undefined,
              keywords: stack,
              inLanguage: "en",
              author: personNode(),
            },
            breadcrumbNode([
              ["Home", "/"],
              ["Projects", "/project"],
              [title, pagePath],
            ]),
          ],
        }}
      />
      <Navbar />
      <main className="column pt-(--space-page)">
        {/* Breadcrumb + Markdown copy menu */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <nav aria-label="Breadcrumb">
            <ol className="flex items-center gap-1.5 text-sm whitespace-nowrap text-muted-foreground">
              <li>
                <Link
                  href="/"
                  className="transition-colors hover:text-foreground"
                >
                  Home
                </Link>
              </li>
              <li className="flex items-center gap-1.5">
                <ChevronRight
                  className="size-3.5 shrink-0"
                  aria-hidden="true"
                />
                <Link
                  href="/project"
                  className="transition-colors hover:text-foreground"
                >
                  Projects
                </Link>
              </li>
              <li
                aria-current="page"
                className="flex min-w-0 items-center gap-1.5 text-foreground"
              >
                <ChevronRight
                  className="size-3.5 shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
                <span className="truncate">{title}</span>
              </li>
            </ol>
          </nav>

          <CopyPageMenu
            markdownPath={markdownPath}
            markdownUrl={`${SITE_URL}${markdownPath}`}
            pageUrl={url}
            subject="project"
          />
        </div>

        <article className="mt-7">
          <header>
            {/* App mark + Title */}
            <div className="flex items-center gap-3.5">
              <ProjectIcon icon={icon} iconPlate={iconPlate} title={title} />
              <h1 className="min-w-0 font-display text-2xl leading-tight font-medium tracking-tight text-balance text-foreground sm:text-[1.75rem]">
                {title}
              </h1>
            </div>

            <p className="mt-4 text-[15px] leading-relaxed text-pretty text-fg-3">
              {subtitle}
            </p>

            {/* Primary actions: Google Play badge, Live Demo, GitHub */}
            {(playStoreUrl || liveUrl || githubUrl) && (
              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                {playStoreUrl && (
                  <a
                    href={playStoreUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 rounded-[5px] transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none active:translate-y-px"
                  >
                    <Image
                      src="/badges/google-play-badge.svg"
                      alt="Get it on Google Play"
                      width={135}
                      height={40}
                      className="h-10 w-auto"
                      priority
                    />
                  </a>
                )}

                {liveUrl && (
                  <Button
                    variant={playStoreUrl ? "outline" : "default"}
                    size="lg"
                    className="h-10 rounded-xl px-3.5"
                    nativeButton={false}
                    render={
                      <a
                        href={liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      />
                    }
                  >
                    {playStoreUrl ? "Website" : "Live Demo"}
                    <ArrowUpRight />
                  </Button>
                )}

                {githubUrl && (
                  <Button
                    variant="outline"
                    size="lg"
                    className="h-10 rounded-xl px-3.5"
                    nativeButton={false}
                    render={
                      <a
                        href={githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      />
                    }
                  >
                    <GithubIcon />
                    GitHub
                  </Button>
                )}
              </div>
            )}
          </header>

          {/* Product screenshot showcase */}
          {preview && (
            <figure className="mt-8">
              {previewLayout === "portrait" ? (
                <div className="flex justify-center rounded-2xl border border-hairline bg-bg-2 px-5 py-6 sm:py-8">
                  <div className="w-full max-w-[290px] overflow-hidden rounded-2xl bg-bg-1 shadow-[var(--raised-shadow)] ring-1 ring-black/8 dark:ring-white/10">
                    <Image
                      src={preview}
                      alt={`${title} app preview`}
                      width={420}
                      height={760}
                      sizes="290px"
                      className="h-auto w-full object-cover"
                      priority
                    />
                  </div>
                </div>
              ) : (
                <div className="overflow-hidden rounded-2xl border border-hairline bg-bg-2 p-2 shadow-[var(--raised-shadow)] sm:p-2.5">
                  <div className="overflow-hidden rounded-xl bg-bg-1 ring-1 ring-black/6 dark:ring-white/10">
                    <Image
                      src={preview}
                      alt={`${title} interface preview`}
                      width={1280}
                      height={800}
                      sizes="(min-width: 640px) 40rem, 100vw"
                      className="h-auto w-full object-cover object-top"
                      priority
                    />
                  </div>
                </div>
              )}
            </figure>
          )}

          {/* Tech stack */}
          {stack.length > 0 && (
            <section aria-label="Technology stack" className="mt-7">
              <div className="mb-3 flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-muted-foreground">
                  Built with
                </span>
                <span className="text-xs text-muted-foreground tabular-nums">
                  {String(stack.length).padStart(2, "0")}
                </span>
              </div>
              <ul className="flex flex-wrap gap-1.5">
                {stack.map((name) => (
                  <li key={name}>
                    <StackBadge name={name} />
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Write-up */}
          <div className="mt-9 border-t border-hairline pt-7 text-base [&>:first-child]:mt-0">
            <MDX code={project.content} />
          </div>

          {/* Previous / Next project navigation */}
          {(prevProject || nextProject) && (
            <nav
              aria-label="More projects"
              className="mt-12 grid gap-3 border-t border-hairline pt-7 sm:grid-cols-2"
            >
              {prevProject ? (
                <ProjectNavLink project={prevProject} direction="prev" />
              ) : (
                <div className="hidden sm:block" />
              )}
              {nextProject ? (
                <ProjectNavLink project={nextProject} direction="next" />
              ) : null}
            </nav>
          )}
        </article>

        <Footer />
      </main>
    </>
  )
}
