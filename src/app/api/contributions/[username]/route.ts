import { NextResponse } from "next/server"

import {
  DEFAULT_API_URL,
  isValidGitHubUsername,
} from "@/lib/github-contributions-3d/calendar"
import type { Activity } from "@/lib/github-contributions-3d/types"

type UpstreamResponse = {
  contributions?: Activity[]
}

const CACHE_HEADERS = {
  "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ username: string }> }
) {
  const { username } = await context.params
  const trimmed = username.trim()

  if (!isValidGitHubUsername(trimmed)) {
    return NextResponse.json(
      { error: "Invalid GitHub username." },
      { status: 400 }
    )
  }

  const base = (
    process.env.NEXT_PUBLIC_GITHUB_CONTRIBUTIONS_API_URL || DEFAULT_API_URL
  ).replace(/\/+$/, "")

  try {
    const res = await fetch(`${base}/${encodeURIComponent(trimmed)}?y=last`, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(8000),
    })

    if (res.status === 404) {
      return NextResponse.json(
        { error: `GitHub user "${trimmed}" was not found.` },
        { status: 404 }
      )
    }

    if (!res.ok) {
      return NextResponse.json(
        { error: "Upstream GitHub contributions service returned an error." },
        { status: 502 }
      )
    }

    const payload = (await res.json()) as UpstreamResponse
    const contributions = Array.isArray(payload.contributions)
      ? payload.contributions
      : []
    const total = contributions.reduce((sum, day) => sum + day.count, 0)

    return NextResponse.json(
      { username: trimmed, contributions, total },
      { headers: CACHE_HEADERS }
    )
  } catch {
    return NextResponse.json(
      { error: "Failed to reach the GitHub contributions service." },
      { status: 502 }
    )
  }
}
