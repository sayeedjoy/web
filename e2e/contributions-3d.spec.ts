import { expect, test } from "@playwright/test"

test("showcase page renders the preview, opens 3D view, and closes on Escape", async ({
  page,
}) => {
  const errors: string[] = []
  page.on("pageerror", (err) => errors.push(err.message))
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text())
  })

  await page.goto("/components/github-contributions-3d")

  await expect(
    page.getByRole("heading", { level: 1, name: "GitHub Contributions 3D" })
  ).toBeVisible()

  // Open the 3D view by clicking the strip trigger
  const trigger = page.getByRole("button", {
    name: /GitHub contributions in the last year\. View in 3D/,
  })
  await expect(trigger).toBeVisible()
  await trigger.click()

  const dialog = page.getByRole("dialog", {
    name: "GitHub contributions in 3D",
  })
  await expect(dialog).toBeVisible()
  await expect(dialog.locator("canvas")).toBeVisible()

  // Press Escape to close and wait for the dialog to unmount
  await page.keyboard.press("Escape")
  await expect(dialog).toBeHidden({ timeout: 5000 })

  expect(errors).toEqual([])
})

test("API proxy rejects invalid GitHub usernames with 400", async ({
  request,
}) => {
  const res = await request.get("/api/contributions/bad--name")
  expect(res.status()).toBe(400)
  const body = (await res.json()) as { error?: string }
  expect(body.error).toMatch(/Invalid GitHub username/i)
})

test("shadcn registry JSON is served cleanly at /r/github-contributions-3d.json", async ({
  request,
}) => {
  const res = await request.get("/r/github-contributions-3d.json")
  expect(res.status()).toBe(200)
  const payload = (await res.json()) as {
    name: string
    dependencies: string[]
    files: { target: string }[]
  }
  expect(payload.name).toBe("github-contributions-3d")
  expect(payload.dependencies).toContain("motion")
  expect(payload.files).toHaveLength(6)
})

test("homepage exposes subtle link to the 3D contribution component page", async ({
  page,
}) => {
  await page.goto("/")
  const link = page.getByRole("link", { name: /get component/i })
  await expect(link).toBeVisible()
  await expect(link).toHaveAttribute(
    "href",
    "/components/github-contributions-3d"
  )
})
