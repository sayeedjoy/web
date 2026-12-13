import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { dirname, resolve } from "node:path"
import { describe, it } from "node:test"
import { fileURLToPath } from "node:url"
import * as React from "react"
import { renderToStaticMarkup } from "react-dom/server"

import {
  Contribution3D,
  ContributionStrip,
  ContributionStripFallback,
  THEMES,
  buildWeeks,
  fetchContributions,
} from "../dist/index.js"

const pkgRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..")

function makeSampleDays(count = 28) {
  const days = []
  const start = new Date(2026, 0, 4) // Sunday
  for (let i = 0; i < count; i++) {
    const d = new Date(start)
    d.setDate(start.getDate() + i)
    const yyyy = d.getFullYear()
    const mm = String(d.getMonth() + 1).padStart(2, "0")
    const dd = String(d.getDate()).padStart(2, "0")
    days.push({ date: `${yyyy}-${mm}-${dd}`, count: i % 16, level: 0 })
  }
  return days
}

describe("github-contributions-3d npm entrypoint", () => {
  it("exports all public runtime symbols from dist/index.js", () => {
    assert.equal(typeof ContributionStrip, "function")
    assert.equal(typeof ContributionStripFallback, "function")
    assert.equal(typeof Contribution3D, "function")
    assert.equal(typeof buildWeeks, "function")
    assert.equal(typeof fetchContributions, "function")
    assert.ok(THEMES.neutral && THEMES.github)
  })

  it("SSR-renders neutral, github, and custom themes cleanly", () => {
    const data = makeSampleDays(28)

    const neutralHtml = renderToStaticMarkup(
      React.createElement(ContributionStrip, { data, weeks: 4 })
    )
    assert.match(neutralHtml, /data-gc3d-theme="neutral"/)
    assert.match(neutralHtml, /gc3d-cell gc3d-level-4/)
    assert.match(neutralHtml, /click me/)

    const githubHtml = renderToStaticMarkup(
      React.createElement(ContributionStrip, {
        data,
        weeks: 4,
        theme: "github",
        hint: false,
      })
    )
    assert.match(githubHtml, /data-gc3d-theme="github"/)
    assert.doesNotMatch(githubHtml, /gc3d-hint/)

    const customHtml = renderToStaticMarkup(
      React.createElement(ContributionStrip, {
        data,
        weeks: 4,
        theme: {
          light: ["#111", "#222", "#333", "#444", "#555"],
          dark: ["#555", "#444", "#333", "#222", "#111"],
        },
      })
    )
    assert.match(customHtml, /data-gc3d-theme="custom"/)
    assert.match(customHtml, /--gc3d-custom-light-0:#111/)
    assert.match(customHtml, /--gc3d-custom-dark-4:#111/)
  })

  it("SSR-renders fallback placeholder when data is empty or omitted", () => {
    const emptyHtml = renderToStaticMarkup(
      React.createElement(ContributionStrip, { data: [] })
    )
    const fallbackHtml = renderToStaticMarkup(
      React.createElement(ContributionStripFallback)
    )
    assert.equal(emptyHtml, fallbackHtml)
    assert.match(fallbackHtml, /gc3d-fallback/)
  })

  it("ships self-contained dist/styles.css with theme variables and keyframes", () => {
    const css = readFileSync(resolve(pkgRoot, "dist/styles.css"), "utf8")
    assert.match(css, /\.gc3d-scope/)
    assert.match(css, /data-gc3d-theme="github"/)
    assert.match(css, /prefers-color-scheme:\s*dark/)
    assert.match(css, /@keyframes gc3d-hint-bob/)
  })
})
