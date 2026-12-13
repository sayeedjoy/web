# github-contributions-3d

An interactive GitHub contribution graph that lifts off the page into a shaded isometric 3D plinth on click — rendered on a single 2D `<canvas>` with **zero WebGL / Three.js**, automatic light & dark mode support, pointer-follow tilt, hover column pop, and subtle Web Audio feedback.

Live interactive playground: **[sayeedjoy.com/components/github-contributions-3d](https://sayeedjoy.com/components/github-contributions-3d)**

## Install

### Option 1: shadcn/ui Registry (Tailwind)

```bash
npx shadcn@latest add https://sayeedjoy.com/r/github-contributions-3d.json
```

### Option 2: npm Package (works with or without Tailwind)

```bash
npm install github-contributions-3d motion
# or
pnpm add github-contributions-3d motion
```

Import the stylesheet once in your app (e.g. `layout.tsx` or `main.tsx`):

```tsx
import "github-contributions-3d/styles.css"
```

## Quick Start

### 1-line client-fetched usage

```tsx
import { ContributionStrip } from "github-contributions-3d"
import "github-contributions-3d/styles.css"

export function GitHubActivity() {
  return <ContributionStrip username="sayeedjoy" theme="github" />
}
```

### Server-cached / Next.js App Router usage

```tsx
import { ContributionStrip, fetchContributions } from "github-contributions-3d"
import "github-contributions-3d/styles.css"

export default async function Page() {
  const data = await fetchContributions("sayeedjoy")
  return <ContributionStrip data={data} weeks={46} theme="neutral" />
}
```

`data` also accepts a `Promise<Activity[]>` (React 19 `use()` + `<Suspense>`).

### Custom theme colors

```tsx
<ContributionStrip
  username="sayeedjoy"
  theme={{
    light: ["#f1f5f9", "#bfdbfe", "#60a5fa", "#2563eb", "#1e3a8a"],
    dark: ["#0f172a", "#1e3a8a", "#1d4ed8", "#3b82f6", "#93c5fd"],
  }}
/>
```

## Props (`ContributionStrip`)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `data` | `Activity[] \| Promise<Activity[]>` | — | Contribution entries (`{ date, count, level }`). Takes precedence over `username`. |
| `username` | `string` | — | GitHub username to fetch client-side when `data` is omitted. |
| `apiUrl` | `string` | `https://github-contributions-api.jogruber.de/v4` | Base URL for fetching contributions when using `username`. |
| `weeks` | `number` | `52` | Number of trailing weeks to display. |
| `theme` | `"neutral" \| "github" \| { light: [5]; dark: [5] }` | `"neutral"` | Color palette preset or custom 5-step light/dark colors. |
| `sound` | `boolean` | `true` | Enable tactile Web Audio feedback on open, glint, hover, and close. |
| `hint` | `ReactNode \| false` | `"click me\nfor some magic ✦"` | Desktop right-margin callout text/element, or `false` to hide. |
| `className` | `string` | — | Optional class name on the outer wrapper. |

## License

MIT © [Sayeed Joy](https://sayeedjoy.com). Bundled UI sound effects by [Kenney](https://kenney.nl) (CC0).
