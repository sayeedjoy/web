import { expect, test, type APIResponse } from "@playwright/test"

// The machine-readable surface: Markdown negotiation, agent-friendly 404s,
// the JSON API and its discovery documents. Plain HTTP requests, no browser,
// except where a test needs a page rendered without JavaScript.

const MD = { Accept: "text/markdown" }
const HTML = { Accept: "text/html" }

function header(res: APIResponse, name: string) {
  return res.headers()[name.toLowerCase()] ?? ""
}

function expectVaryAccept(res: APIResponse) {
  const vary = header(res, "vary")
    .split(",")
    .map((v) => v.trim().toLowerCase())
  expect(vary).toContain("accept")
}

async function expectMarkdown(res: APIResponse, status = 200) {
  expect(res.status()).toBe(status)
  expect(header(res, "content-type")).toMatch(/^text\/markdown/)
  expectVaryAccept(res)
  return res.text()
}

test.describe("markdown content negotiation", () => {
  test("home serves markdown for Accept: text/markdown", async ({
    request,
  }) => {
    const body = await expectMarkdown(await request.get("/", { headers: MD }))
    expect(body).toMatch(/^# Sayeed Joy/)
  })

  test("home keeps serving HTML for Accept: text/html", async ({ request }) => {
    const res = await request.get("/", { headers: HTML })
    expect(res.status()).toBe(200)
    expect(header(res, "content-type")).toMatch(/^text\/html/)
    expect(await res.text()).toContain("<html")
  })

  test("?format=md selects markdown without an Accept header", async ({
    request,
  }) => {
    await expectMarkdown(await request.get("/?format=md"))
  })

  test("q-values decide: text/markdown;q=0 gets HTML", async ({ request }) => {
    const refused = await request.get("/", {
      headers: { Accept: "text/markdown;q=0, text/html" },
    })
    expect(header(refused, "content-type")).toMatch(/^text\/html/)

    const preferred = await request.get("/", {
      headers: { Accept: "text/html;q=0.5, text/markdown" },
    })
    expect(header(preferred, "content-type")).toMatch(/^text\/markdown/)
  })

  test("posts and projects negotiate too", async ({ request }) => {
    const post = await request.get("/blog/spec-driven-development", {
      headers: MD,
    })
    expect(await expectMarkdown(post)).toMatch(/^# /)

    const project = await request.get("/project/r2-manager", { headers: MD })
    expect(await expectMarkdown(project)).toMatch(/^# R2 Manager/)
  })

  test("pages without a twin still serve HTML", async ({ request }) => {
    const res = await request.get("/about", { headers: MD })
    expect(res.status()).toBe(200)
    expect(header(res, "content-type")).toMatch(/^text\/html/)
  })
})

test.describe("agent-friendly 404s", () => {
  test("unknown path returns a markdown 404 to agents", async ({ request }) => {
    const res = await request.get("/__agent-404-probe", { headers: MD })
    const body = await expectMarkdown(res, 404)
    expect(body.length).toBeGreaterThanOrEqual(20)
    expect(body).toMatch(/\]\(https?:\/\/[^)]+\/llms\.txt\)/)
  })

  test("unknown path keeps the HTML 404 for browsers", async ({ request }) => {
    const res = await request.get("/__agent-404-probe", { headers: HTML })
    expect(res.status()).toBe(404)
    expect(header(res, "content-type")).toMatch(/^text\/html/)
  })

  test("unknown post or project slug returns a markdown 404", async ({
    request,
  }) => {
    await expectMarkdown(
      await request.get("/blog/no-such-post", { headers: MD }),
      404
    )
    await expectMarkdown(await request.get("/project/no-such/index.md"), 404)
  })
})

test.describe("public JSON API", () => {
  test("index links to docs, spec and resources", async ({ request }) => {
    const res = await request.get("/api/v1")
    expect(res.status()).toBe(200)
    expect(header(res, "content-type")).toMatch(/^application\/json/)
    expect(header(res, "access-control-allow-origin")).toBe("*")
    const body = await res.json()
    expect(body.openapi).toMatch(/\/openapi\.json$/)
    expect(Object.keys(body.resources)).toEqual(
      expect.arrayContaining(["profile", "posts", "projects"])
    )
  })

  test("posts list and detail", async ({ request }) => {
    const { posts } = await (await request.get("/api/v1/posts")).json()
    expect(posts.length).toBeGreaterThan(0)
    expect(posts[0]).toMatchObject({
      slug: expect.any(String),
      title: expect.any(String),
      description: expect.any(String),
      date: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
    })

    const detail = await request.get(`/api/v1/posts/${posts[0].slug}`)
    expect(detail.status()).toBe(200)
    expect((await detail.json()).markdown.length).toBeGreaterThan(0)
  })

  test("projects list and detail", async ({ request }) => {
    const { projects } = await (await request.get("/api/v1/projects")).json()
    expect(projects.map((p: { slug: string }) => p.slug)).toContain(
      "r2-manager"
    )

    const detail = await request.get("/api/v1/projects/r2-manager")
    const body = await detail.json()
    expect(body.title).toBe("R2 Manager")
    expect(body.markdown.length).toBeGreaterThan(0)
  })

  test("profile never includes the email", async ({ request }) => {
    const res = await request.get("/api/v1/profile")
    const text = await res.text()
    expect(JSON.parse(text).name).toBe("Sayeed Joy")
    expect(text).not.toMatch(/@sayeedjoy\.com|"email"/)
  })

  test("errors are RFC 9457 problem documents", async ({ request }) => {
    for (const path of ["/api/v1/posts/no-such-post", "/api/v1/nope"]) {
      const res = await request.get(path)
      expect(res.status()).toBe(404)
      expect(header(res, "content-type")).toMatch(/^application\/problem\+json/)
      expect(await res.json()).toMatchObject({
        status: 404,
        title: "Not Found",
      })
    }
  })
})

test.describe("discovery documents", () => {
  test("openapi.json describes every API path, and each one responds", async ({
    request,
  }) => {
    const res = await request.get("/openapi.json")
    expect(header(res, "content-type")).toMatch(/^application\/openapi\+json/)
    const spec = await res.json()
    expect(spec.openapi).toBe("3.1.0")
    expect(spec.info.title).toBe("Sayeed Joy API")

    const paths = Object.keys(spec.paths)
    expect(paths).toEqual(
      expect.arrayContaining([
        "/api/v1/profile",
        "/api/v1/posts",
        "/api/v1/posts/{slug}",
        "/api/v1/projects",
        "/api/v1/projects/{slug}",
      ])
    )
    for (const path of paths.filter((p) => !p.includes("{"))) {
      expect((await request.get(path)).status(), path).toBe(200)
    }
  })

  test("api-catalog points at the spec and the docs", async ({ request }) => {
    const res = await request.get("/.well-known/api-catalog")
    expect(header(res, "content-type")).toMatch(/^application\/linkset\+json/)
    const api = (await res.json()).linkset.find((entry: { anchor: string }) =>
      entry.anchor.endsWith("/api/v1")
    )
    expect(api["service-desc"][0].href).toMatch(/\/openapi\.json$/)
    expect(api["service-doc"][0].href).toMatch(/\/api$/)
  })

  test("llms.txt and the sitemap link the API docs", async ({ request }) => {
    expect(await (await request.get("/llms.txt")).text()).toMatch(
      /\[API docs\]\(https?:\/\/[^)]+\/api\)/
    )
    expect(await (await request.get("/sitemap.xml")).text()).toMatch(
      /<loc>https?:\/\/[^<]+\/api<\/loc>/
    )
  })

  test("API docs page names the API in its heading", async ({ page }) => {
    await page.goto("/api")
    await expect(page).toHaveTitle(/API/)
    await expect(
      page.getByRole("heading", { level: 1, name: "Sayeed Joy API" })
    ).toBeVisible()
    await expect(page.getByText("/api/v1/posts/{slug}")).toBeVisible()
  })
})

test.describe("content without JavaScript", () => {
  test.use({ javaScriptEnabled: false })

  test("tag archives list each post's description", async ({
    page,
    request,
  }) => {
    const { posts } = await (await request.get("/api/v1/posts")).json()
    const post = posts.find((p: { tags: string[] }) => p.tags.length > 0)

    await page.goto(`/blog/tag/${encodeURIComponent(post.tags[0])}`)
    await expect(page.getByText(post.description)).toBeVisible()
  })
})
