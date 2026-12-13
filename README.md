<p align="center">
  <a href="https://sayeedjoy.com"><img src="public/s-logo-transparent.svg" width="64" height="64" alt="Sayeed Joy"></a>
</p>

<h1 align="center">sayeedjoy.com</h1>

<p align="center">
  My developer portfolio, engineering blog, and collection of reusable components.
</p>

<p align="center">
  <a href="https://sayeedjoy.com"><strong>Visit the site</strong></a> &nbsp;·&nbsp;
  <a href="https://sayeedjoy.com/project">Projects</a> &nbsp;·&nbsp;
  <a href="https://sayeedjoy.com/blog">Blog</a> &nbsp;·&nbsp;
  <a href="https://sayeedjoy.com/components">Components</a>
</p>

<p align="center">
  <a href="https://nextjs.org/"><img src="https://img.shields.io/badge/Next.js-000000?style=flat-square&amp;logo=nextdotjs" alt="Next.js" height="20"></a>
  <a href="https://mdxjs.com/"><img src="https://img.shields.io/badge/MDX-000000?style=flat-square&amp;logo=mdx" alt="MDX" height="20"></a>
  <a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TypeScript-000000?style=flat-square&amp;logo=typescript" alt="TypeScript" height="20"></a>
  <a href="https://ui.shadcn.com/"><img src="https://img.shields.io/badge/shadcn%2Fui-000000?style=flat-square&amp;logo=shadcnui" alt="shadcn/ui" height="20"></a>
</p>

## Inside the site

I built the site with Next.js and TypeScript, using shadcn/ui components and MDX for publishing. Every page shares a single-column layout with light and dark themes.

- **Project previews** show screenshots alongside links to the [project write-ups](content/project).
- **[Engineering posts](content/blog)** use MDX with syntax highlighting and Mermaid diagrams. Readers can follow new posts via [RSS](https://sayeedjoy.com/rss.xml).
- **GitHub activity** appears as an interactive 3D contribution graph. Try the [live demo](https://sayeedjoy.com/components/github-contributions-3d) or explore the [standalone package](packages/github-contributions-3d).
- **Markdown views** are available for the [homepage](https://sayeedjoy.com/?format=md), posts, and projects by adding `?format=md` to the URL.

## Local development

Use Node.js 22 and [pnpm](https://pnpm.io/).

```sh
git clone https://github.com/sayeedjoy/web.git
cd web
pnpm install
cp .env.example .env
pnpm dev
```

Open [localhost:1408](http://localhost:1408). The [example environment file](.env.example) includes the API URL for the contribution graph.

<details>
<summary><strong>Checks and production build</strong></summary>

Set `SITE_URL` in `.env` to your public origin, such as `https://sayeedjoy.com`. On Vercel, the site can use the deployment domain automatically.

```sh
pnpm lint
pnpm typecheck
pnpm build
pnpm start
```

</details>

## License

The code is available under the [MIT License](LICENSE). The bio, branding, photos, and original content in `content/`, `public/photos/`, and `public/projects/` remain © Sayeed Joy and are excluded from that license.
