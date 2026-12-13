import content, { bioText } from "@/data/content"
import type { Post } from "@/lib/blog"
import type { Project } from "@/lib/project"
import { absoluteUrl } from "@/lib/seo"
import { SITE_URL } from "@/lib/site"

// Server-only: reads data/content.ts. The public, read-only JSON API served
// under /api/v1 (src/app/api/v1). Everything it returns is already public in
// the HTML and the markdown twins; each resource picks its fields explicitly,
// so nothing new reaches the browser by accident. The email in particular is
// never part of any resource — it stays behind getContactEmail().

export const API_BASE = "/api/v1"

// Public data, so any origin may read it (agents in a browser included). GET
// with no credentials is a CORS "simple request", so no preflight handling is
// needed beyond Next's automatic OPTIONS.
const COMMON_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Cache-Control": "public, max-age=3600, must-revalidate",
}

/** A JSON API response. */
export function apiJson(data: unknown) {
  return new Response(JSON.stringify(data, null, 2), {
    headers: {
      ...COMMON_HEADERS,
      "Content-Type": "application/json; charset=utf-8",
    },
  })
}

/** An error, as an RFC 9457 problem details document. */
export function apiProblem(status: number, title: string, detail: string) {
  const body = {
    type: "about:blank",
    title,
    status,
    detail,
    // Not part of RFC 9457's core members, but an allowed extension: where an
    // agent can read what the API offers.
    docs: `${SITE_URL}/api`,
  }
  return new Response(JSON.stringify(body, null, 2), {
    status,
    headers: {
      ...COMMON_HEADERS,
      "Cache-Control": "no-store",
      "Content-Type": "application/problem+json; charset=utf-8",
    },
  })
}

export function profileResource() {
  const { name, role, summary, avatar, bio, socials } = content.profile
  return {
    name,
    role,
    summary,
    bio: bio.map((paragraph) => bioText(paragraph)),
    avatar: absoluteUrl(avatar),
    url: SITE_URL,
    socials: socials.map(({ label, href }) => ({ label, href })),
  }
}

export function postSummary(post: Post) {
  const { title, description, date, updatedAt, tags } = post.metadata
  return {
    slug: post.slug,
    title,
    description,
    date,
    updatedAt: updatedAt ?? null,
    tags: tags ?? [],
    readingMinutes: post.readMinutes,
    url: `${SITE_URL}/blog/${post.slug}`,
    markdownUrl: `${SITE_URL}/blog/${post.slug}/index.md`,
    apiUrl: `${SITE_URL}${API_BASE}/posts/${post.slug}`,
  }
}

export function postDetail(post: Post) {
  return { ...postSummary(post), markdown: post.content.trim() }
}

export function projectSummary(project: Project) {
  const { title, subtitle, date, stack, liveUrl, playStoreUrl, githubUrl } =
    project.metadata
  return {
    slug: project.slug,
    title,
    subtitle,
    date,
    stack,
    liveUrl: liveUrl ?? null,
    playStoreUrl: playStoreUrl ?? null,
    githubUrl: githubUrl ?? null,
    url: `${SITE_URL}/project/${project.slug}`,
    markdownUrl: `${SITE_URL}/project/${project.slug}/index.md`,
    apiUrl: `${SITE_URL}${API_BASE}/projects/${project.slug}`,
  }
}

export function projectDetail(project: Project) {
  return { ...projectSummary(project), markdown: project.content.trim() }
}

// ---------------------------------------------------------------------------
// OpenAPI 3.1 description: the API above plus the site's other agent-facing
// endpoints (markdown twins, llms.txt, feeds). Served at /openapi.json and
// rendered as the /api docs page, so the two can't drift apart.

const nullableString = { type: ["string", "null"] }
const stringArray = { type: "array", items: { type: "string" } }

const postSummarySchema = {
  type: "object",
  required: [
    "slug",
    "title",
    "description",
    "date",
    "updatedAt",
    "tags",
    "readingMinutes",
    "url",
    "markdownUrl",
    "apiUrl",
  ],
  properties: {
    slug: { type: "string" },
    title: { type: "string" },
    description: { type: "string" },
    date: { type: "string", format: "date" },
    updatedAt: { ...nullableString, format: "date" },
    tags: stringArray,
    readingMinutes: { type: "integer", minimum: 1 },
    url: { type: "string", format: "uri" },
    markdownUrl: { type: "string", format: "uri" },
    apiUrl: { type: "string", format: "uri" },
  },
}

const projectSummarySchema = {
  type: "object",
  required: [
    "slug",
    "title",
    "subtitle",
    "date",
    "stack",
    "liveUrl",
    "playStoreUrl",
    "githubUrl",
    "url",
    "markdownUrl",
    "apiUrl",
  ],
  properties: {
    slug: { type: "string" },
    title: { type: "string" },
    subtitle: { type: "string" },
    date: { type: "string" },
    stack: stringArray,
    liveUrl: { ...nullableString, format: "uri" },
    playStoreUrl: { ...nullableString, format: "uri" },
    githubUrl: { ...nullableString, format: "uri" },
    url: { type: "string", format: "uri" },
    markdownUrl: { type: "string", format: "uri" },
    apiUrl: { type: "string", format: "uri" },
  },
}

const withMarkdown = (ref: string) => ({
  allOf: [
    { $ref: ref },
    {
      type: "object",
      required: ["markdown"],
      properties: {
        markdown: { type: "string", description: "Full body as Markdown" },
      },
    },
  ],
})

const json = (schema: unknown, description: string) => ({
  description,
  content: { "application/json": { schema } },
})
const markdown = (description: string) => ({
  description,
  content: { "text/markdown": { schema: { type: "string" } } },
})
const notFound = {
  description: "No resource with this slug",
  content: {
    "application/problem+json": {
      schema: { $ref: "#/components/schemas/Problem" },
    },
  },
}
const slugParam = {
  name: "slug",
  in: "path",
  required: true,
  schema: { type: "string" },
}

export function openApiSpec() {
  const { name } = content.profile
  return {
    openapi: "3.1.0",
    info: {
      title: `${name} API`,
      version: "1.0.0",
      description:
        `The public, read-only API of ${name}'s site: a JSON REST API for ` +
        "blog posts, projects, and the profile, plus Markdown versions of " +
        "content pages, an LLM-friendly site map, and feeds. No " +
        "authentication; every endpoint is a GET and allows any origin.",
    },
    externalDocs: { description: "API docs", url: `${SITE_URL}/api` },
    servers: [{ url: SITE_URL }],
    tags: [
      { name: "API", description: "JSON REST API" },
      { name: "Markdown", description: "Markdown versions of pages" },
      { name: "Discovery", description: "Site maps and feeds" },
    ],
    paths: {
      [API_BASE]: {
        get: {
          tags: ["API"],
          operationId: "getApiIndex",
          summary: "API index",
          description:
            "Links to the docs, this description, and each resource.",
          responses: {
            "200": json(
              {
                type: "object",
                required: ["docs", "openapi", "resources"],
                properties: {
                  docs: { type: "string", format: "uri" },
                  openapi: { type: "string", format: "uri" },
                  resources: {
                    type: "object",
                    additionalProperties: { type: "string", format: "uri" },
                  },
                },
              },
              "API index"
            ),
          },
        },
      },
      [`${API_BASE}/profile`]: {
        get: {
          tags: ["API"],
          operationId: "getProfile",
          summary: "Profile",
          description: `Who ${name} is: role, summary, bio, and profile links.`,
          responses: {
            "200": json({ $ref: "#/components/schemas/Profile" }, "Profile"),
          },
        },
      },
      [`${API_BASE}/posts`]: {
        get: {
          tags: ["API"],
          operationId: "listPosts",
          summary: "List blog posts",
          description: "Every published post, newest first.",
          responses: {
            "200": json(
              {
                type: "object",
                required: ["posts"],
                properties: {
                  posts: {
                    type: "array",
                    items: { $ref: "#/components/schemas/PostSummary" },
                  },
                },
              },
              "Posts"
            ),
          },
        },
      },
      [`${API_BASE}/posts/{slug}`]: {
        get: {
          tags: ["API"],
          operationId: "getPost",
          summary: "Get a blog post",
          description: "One post, with its full body as Markdown.",
          parameters: [slugParam],
          responses: {
            "200": json({ $ref: "#/components/schemas/Post" }, "Post"),
            "404": notFound,
          },
        },
      },
      [`${API_BASE}/projects`]: {
        get: {
          tags: ["API"],
          operationId: "listProjects",
          summary: "List projects",
          description: "Every published project, newest first.",
          responses: {
            "200": json(
              {
                type: "object",
                required: ["projects"],
                properties: {
                  projects: {
                    type: "array",
                    items: { $ref: "#/components/schemas/ProjectSummary" },
                  },
                },
              },
              "Projects"
            ),
          },
        },
      },
      [`${API_BASE}/projects/{slug}`]: {
        get: {
          tags: ["API"],
          operationId: "getProject",
          summary: "Get a project",
          description: "One project, with its full write-up as Markdown.",
          parameters: [slugParam],
          responses: {
            "200": json({ $ref: "#/components/schemas/Project" }, "Project"),
            "404": notFound,
          },
        },
      },
      "/index.md": {
        get: {
          tags: ["Markdown"],
          operationId: "getHomeMarkdown",
          summary: "Home page as Markdown",
          description:
            "Also served at / for `Accept: text/markdown` or `/?format=md`.",
          responses: { "200": markdown("Markdown document") },
        },
      },
      "/blog/{slug}/index.md": {
        get: {
          tags: ["Markdown"],
          operationId: "getPostMarkdown",
          summary: "Blog post as Markdown",
          description:
            "Also served at /blog/{slug} for `Accept: text/markdown`.",
          parameters: [slugParam],
          responses: {
            "200": markdown("Markdown document"),
            "404": markdown("Markdown error document"),
          },
        },
      },
      "/project/{slug}/index.md": {
        get: {
          tags: ["Markdown"],
          operationId: "getProjectMarkdown",
          summary: "Project as Markdown",
          description:
            "Also served at /project/{slug} for `Accept: text/markdown`.",
          parameters: [slugParam],
          responses: {
            "200": markdown("Markdown document"),
            "404": markdown("Markdown error document"),
          },
        },
      },
      "/llms.txt": {
        get: {
          tags: ["Discovery"],
          operationId: "getLlmsTxt",
          summary: "LLM-friendly site map",
          responses: { "200": markdown("Markdown document") },
        },
      },
      "/rss.xml": {
        get: {
          tags: ["Discovery"],
          operationId: "getRssFeed",
          summary: "Blog RSS feed",
          responses: {
            "200": {
              description: "RSS feed",
              content: { "application/xml": {} },
            },
          },
        },
      },
      "/sitemap.xml": {
        get: {
          tags: ["Discovery"],
          operationId: "getSitemap",
          summary: "Sitemap",
          responses: {
            "200": {
              description: "XML sitemap",
              content: { "application/xml": {} },
            },
          },
        },
      },
    },
    components: {
      schemas: {
        Profile: {
          type: "object",
          required: ["name", "role", "summary", "bio", "avatar", "url"],
          properties: {
            name: { type: "string" },
            role: { type: "string" },
            summary: { type: "string" },
            bio: stringArray,
            avatar: { type: "string", format: "uri" },
            url: { type: "string", format: "uri" },
            socials: {
              type: "array",
              items: {
                type: "object",
                required: ["label", "href"],
                properties: {
                  label: { type: "string" },
                  href: { type: "string", format: "uri" },
                },
              },
            },
          },
        },
        PostSummary: postSummarySchema,
        Post: withMarkdown("#/components/schemas/PostSummary"),
        ProjectSummary: projectSummarySchema,
        Project: withMarkdown("#/components/schemas/ProjectSummary"),
        Problem: {
          type: "object",
          description: "RFC 9457 problem details",
          required: ["type", "title", "status", "detail"],
          properties: {
            type: { type: "string" },
            title: { type: "string" },
            status: { type: "integer" },
            detail: { type: "string" },
            docs: { type: "string", format: "uri" },
          },
        },
      },
    },
  }
}
