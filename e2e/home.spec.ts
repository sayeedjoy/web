import { expect, test } from "@playwright/test"

test("home page renders the name and contact icons", async ({ page }) => {
  await page.goto("/")

  await expect(page).toHaveTitle(/Sayeed Joy/)
  await expect(
    page.getByRole("heading", { level: 1, name: /Sayeed Joy/ })
  ).toBeVisible()
  // The home page has no navbar: its header ends on the contact icons.
  await expect(
    page.getByRole("button", { name: "Copy email address" })
  ).toBeVisible()
  await expect(
    page.locator("#about").getByRole("link", { name: "GitHub" })
  ).toBeVisible()
})

test("inner pages expose the primary navigation", async ({ page }) => {
  await page.goto("/blog")

  await expect(
    page
      .getByRole("navigation")
      .getByRole("link", { name: "blog", exact: true })
  ).toBeVisible()
})

test("project cards link to their project pages", async ({ page }) => {
  await page.goto("/")

  const card = page
    .locator("#projects")
    .getByRole("link", { name: /R2 Manager/ })
  await expect(card).toHaveAttribute("href", "/project/r2-manager")
})

test("the email never ships in the page HTML", async ({ request }) => {
  const html = await (await request.get("/")).text()
  expect(html).not.toMatch(/hello@sayeedjoy\.com/)
})

test("contact page lists the channels without shipping the email", async ({
  page,
  request,
}) => {
  await page.goto("/contact")

  await expect(
    page.getByRole("heading", { level: 1, name: "Get in touch" })
  ).toBeVisible()
  await expect(page.getByRole("button", { name: /Email/ })).toBeVisible()
  await expect(page.getByRole("link", { name: /x\.com/ })).toHaveAttribute(
    "href",
    "https://x.com/sayeedjoydev"
  )
  await expect(page.getByRole("textbox", { name: "Message" })).toBeVisible()

  const html = await (await request.get("/contact")).text()
  expect(html).not.toMatch(/hello@sayeedjoy\.com/)
})
