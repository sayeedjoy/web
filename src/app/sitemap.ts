import type { MetadataRoute } from "next"

import { getAllPosts, getAllTags } from "@/lib/blog"
import { getAllProjects } from "@/lib/project"
import { PAGES } from "@/lib/routes"
import { SITE_URL } from "@/lib/site"

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getAllPosts()

  const postEntries: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${SITE_URL}/blog/${post.slug}`,
    lastModified: post.metadata.updatedAt ?? post.metadata.date,
    changeFrequency: "monthly",
    priority: 0.7,
  }))

  const projectEntries: MetadataRoute.Sitemap = getAllProjects().map(
    (project) => ({
      url: `${SITE_URL}/project/${project.slug}`,
      lastModified: project.metadata.date,
      changeFrequency: "monthly",
      priority: 0.7,
    })
  )

  const tagEntries: MetadataRoute.Sitemap = getAllTags().map(({ tag }) => ({
    url: `${SITE_URL}/blog/tag/${encodeURIComponent(tag)}`,
    changeFrequency: "weekly",
    priority: 0.4,
  }))

  // Static pages, component pages included, come from the page manifest.
  const pageEntries: MetadataRoute.Sitemap = PAGES.map((page) => ({
    url: page.path === "/" ? SITE_URL : `${SITE_URL}${page.path}`,
    changeFrequency: page.changeFrequency,
    priority: page.priority,
  }))

  return [...pageEntries, ...postEntries, ...projectEntries, ...tagEntries]
}
