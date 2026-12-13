import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  DEFAULT_API_URL,
  THEMES,
  buildWeeks,
  contributionLevel,
  fetchContributions,
  isValidGitHubUsername,
  resolveTheme,
} from "../dist/calendar.js"

describe("contributionLevel", () => {
  it("maps counts into the 5 GitHub intensity bands", () => {
    assert.equal(contributionLevel(0), 0)
    assert.equal(contributionLevel(1), 1)
    assert.equal(contributionLevel(3), 1)
    assert.equal(contributionLevel(4), 2)
    assert.equal(contributionLevel(8), 2)
    assert.equal(contributionLevel(9), 3)
    assert.equal(contributionLevel(14), 3)
    assert.equal(contributionLevel(15), 4)
    assert.equal(contributionLevel(100), 4)
  })
})

describe("isValidGitHubUsername", () => {
  it("accepts valid GitHub handles", () => {
    for (const valid of [
      "a",
      "sayeedjoy",
      "octocat",
      "user-123",
      "a-b-c",
      "a".repeat(39),
    ]) {
      assert.equal(isValidGitHubUsername(valid), true, `expected ${valid} valid`)
    }
  })

  it("rejects empty, malformed, traversal, or overlong handles", () => {
    for (const invalid of [
      "",
      " ",
      "-leading",
      "trailing-",
      "double--hyphen",
      "../secret",
      "foo/bar",
      "has space",
      "a".repeat(40),
    ]) {
      assert.equal(
        isValidGitHubUsername(invalid),
        false,
        `expected ${invalid} invalid`
      )
    }
  })
})

describe("buildWeeks", () => {
  it("returns empty weeks and months for empty input", () => {
    assert.deepEqual(buildWeeks([]), { weeks: [], months: [] })
  })

  it("ignores entries with malformed date strings", () => {
    const result = buildWeeks([
      { date: "not-a-date", count: 10, level: 3 },
      { date: "2026-01-01", count: 2, level: 1 },
    ])
    assert.equal(result.weeks.length, 1)
    assert.equal(result.weeks[0][4]?.count, 2)
  })

  it("places days into their local weekday slot (Sun=0..Sat=6)", () => {
    // 2026-01-01 is a Thursday (weekday 4)
    const result = buildWeeks([
      { date: "2026-01-01", count: 5, level: 2 },
      { date: "2026-01-02", count: 0, level: 0 },
      { date: "2026-01-03", count: 16, level: 4 },
      { date: "2026-01-04", count: 2, level: 1 }, // Sunday -> starts week 2
    ])

    assert.equal(result.weeks.length, 2)
    assert.equal(result.weeks[0][0], undefined)
    assert.equal(result.weeks[0][4]?.count, 5)
    assert.equal(result.weeks[0][4]?.level, 2)
    assert.equal(result.weeks[0][5]?.count, 0)
    assert.equal(result.weeks[0][6]?.level, 4)
    assert.equal(result.weeks[1][0]?.count, 2)
    assert.equal(result.weeks[1][0]?.level, 1)
  })

  it("slices to the trailing requested week count", () => {
    const days = []
    const start = new Date(2025, 0, 5) // Sunday
    for (let i = 0; i < 60 * 7; i++) {
      const d = new Date(start)
      d.setDate(start.getDate() + i)
      const yyyy = d.getFullYear()
      const mm = String(d.getMonth() + 1).padStart(2, "0")
      const dd = String(d.getDate()).padStart(2, "0")
      days.push({ date: `${yyyy}-${mm}-${dd}`, count: i % 16, level: 0 })
    }

    assert.equal(buildWeeks(days).weeks.length, 52)
    assert.equal(buildWeeks(days, 46).weeks.length, 46)
    assert.equal(buildWeeks(days, 12).weeks.length, 12)
  })

  it("de-crowds month labels so adjacent labels stay at least 3 weeks apart", () => {
    const days = []
    const start = new Date(2025, 0, 5)
    for (let i = 0; i < 52 * 7; i++) {
      const d = new Date(start)
      d.setDate(start.getDate() + i)
      const yyyy = d.getFullYear()
      const mm = String(d.getMonth() + 1).padStart(2, "0")
      const dd = String(d.getDate()).padStart(2, "0")
      days.push({ date: `${yyyy}-${mm}-${dd}`, count: 1, level: 1 })
    }

    const { weeks, months } = buildWeeks(days, 52)
    assert.ok(months.length >= 10)
    for (let i = 1; i < months.length; i++) {
      assert.ok(
        months[i].week - months[i - 1].week >= 3,
        `expected >=3 weeks between ${months[i - 1].label} and ${months[i].label}`
      )
    }
    const last = months[months.length - 1]
    assert.ok(weeks.length - last.week >= 2)
  })
})

describe("themes", () => {
  it("provides 5-step light and dark palettes for neutral and github presets", () => {
    assert.equal(THEMES.neutral.light.length, 5)
    assert.equal(THEMES.neutral.dark.length, 5)
    assert.equal(THEMES.github.light.length, 5)
    assert.equal(THEMES.github.dark.length, 5)
    assert.deepEqual(resolveTheme("github"), THEMES.github)
    assert.deepEqual(resolveTheme(undefined), THEMES.neutral)
  })

  it("returns custom theme objects unchanged", () => {
    const custom = {
      light: ["#111", "#222", "#333", "#444", "#555"],
      dark: ["#555", "#444", "#333", "#222", "#111"],
    }
    assert.deepEqual(resolveTheme(custom), custom)
  })
})

describe("fetchContributions", () => {
  it("fetches from the default API URL and returns contributions", async () => {
    let requestedUrl = ""
    const mockFetch = async (url) => {
      requestedUrl = String(url)
      return new Response(
        JSON.stringify({
          contributions: [{ date: "2026-01-01", count: 3, level: 1 }],
        }),
        { status: 200, headers: { "content-type": "application/json" } }
      )
    }

    const data = await fetchContributions("sayeedjoy", { fetchImpl: mockFetch })
    assert.equal(requestedUrl, `${DEFAULT_API_URL}/sayeedjoy?y=last`)
    assert.deepEqual(data, [{ date: "2026-01-01", count: 3, level: 1 }])
  })

  it("rejects invalid usernames without calling fetch", async () => {
    let called = false
    const mockFetch = async () => {
      called = true
      return new Response("{}", { status: 200 })
    }

    await assert.rejects(
      () => fetchContributions("../bad", { fetchImpl: mockFetch }),
      /Invalid GitHub username/
    )
    assert.equal(called, false)
  })

  it("throws with status when upstream responds non-OK", async () => {
    const mockFetch = async () => new Response("Not Found", { status: 404 })

    await assert.rejects(
      () =>
        fetchContributions("ghost-user-xyz", {
          apiUrl: "https://example.test/v4/",
          fetchImpl: mockFetch,
        }),
      (err) => err instanceof Error && err.message.includes("404")
    )
  })
})
