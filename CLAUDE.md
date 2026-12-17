# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

Package manager and runtime are both Bun (`bun.lock`). The Nuxt scripts run as `bun --bun nuxt …`, so Nuxt itself runs on Bun, not Node. There is no test suite.

- `bun run dev` — dev server on http://localhost:3000
- `bun run build` — `nuxt generate` (static site; output in `.output/public`)
- `bun run preview` — preview the generated build
- `bun run lint` — ESLint (`@nuxt/eslint` with stylistic rules)
- `bun run typecheck` — `nuxt typecheck` (vue-tsc)

## Architecture

Personal portfolio/blog: Nuxt 4 + Nuxt UI v4 (Tailwind CSS 4) + Nuxt Content v3 + Nuxt Image + motion-v. It is statically generated (`nitro.prerender` with `crawlLinks`, seeded with `/` and `/writing`).

- `app/` — Nuxt 4 `srcDir`. Pages: `index.vue`, `uses.vue`, `writing/index.vue`, `writing/[year]/[slug].vue`. Single `layouts/default.vue`.
- Nuxt Content's build-time SQLite database uses Bun's built-in `bun:sqlite` (`content.experimental.sqliteConnector: 'bun'` in `nuxt.config.ts`), so `better-sqlite3` is intentionally not a dependency. This only works when Nuxt runs on Bun: running plain `nuxt …` under Node logs a warning and Content tries to fall back to `better-sqlite3`. Keep the `--bun` flag on the scripts.
- `app/data/content.ts` — the site's profile/about/skills copy lives here as plain TS objects (imported as `~/data/content`), not in Markdown. Edit this for text changes to the home page. `land-dots-flat.ts` is data for `HeroBackground.vue`.
- `content/posts/<year>/*.md` — posts (the "Writing" section), defined as the `posts` collection in `content.config.ts` (routed under the `/writing` prefix, hence `/writing/<year>/<slug>`). The frontmatter schema is validated with valibot: `date` (ISO string, required), `tags`, `draft` (default `false`), and `rawbody` (used by the post page to compute reading time). Draft posts still render at their URL, with a `[Draft]` title and `noindex`. Listing and surround queries filter them with `draft = false`.
- `app/app.config.ts` — Nuxt UI theming: all UI icons are remapped to the Phosphor set (`i-ph-*`), primary color is teal (light mode uses teal-700 for text contrast, set in `app/assets/css/main.css`), and `pageSection` slots are customized globally.
- `app/seasons/` — pluggable seasonal effects (e.g. Christmas snow). Each season lives in its own folder (`app/seasons/<id>/index.ts`) as a `defineSeason({ id, label, icon, isActive, component })` and is registered in the `seasons` array in `app/seasons/index.ts`. The first season whose `isActive(date)` is true wins, so shorter seasons go before longer ones they overlap (`new-year` fireworks on Dec 31 – Jan 1 replace `christmas` snow, which runs Dec 1 – Jan 6). `between('MM-DD', 'MM-DD')` builds a date range, and ranges that cross New Year work. Load `component` with `defineAsyncComponent` so it stays out of the main bundle.
  - The active season is resolved on the client only, in `plugins/season.client.ts`, because the site is prerendered and the date must be the visitor's. Anything seasonal must render inside `<ClientOnly>`.
  - `useSeason()` returns `{ season, enabled, toggle }`. A visitor's opt-out is stored per season in `localStorage` (`season:<id>` = `off`), so turning one season off doesn't affect the next.
  - `SeasonalEffects.vue` (in the layout) renders the active season's component. `SiteSettings.vue` (the appearance popover in the header, which also holds the Light/Dark/System theme tabs) shows the season's toggle only while a season is active.
  - Preview a season out of its dates with `?season=<id>`, or disable seasons with `?season=none`.
  - Effects should respect `prefers-reduced-motion`, ignore pointer events (`pointer-events-none`) and follow light/dark mode. `christmas/SnowFall.vue` reads its flake color from the canvas's CSS `color` for this.
- Nuxt UI LLM reference docs: https://ui.nuxt.com/llms.txt. Consult it, or the `nuxt-ui` skill, when using components.

## Conventions

- Code style is enforced by ESLint stylistic config in `nuxt.config.ts`: 4-space indent, single quotes, semicolons, 1tbs braces, trailing commas only in multiline. `.editorconfig` matches (LF, final newline).
- Icons are bundled client-side by scanning `app/**/*.{vue,ts,md,yml,yaml}` and `content/**/*.{md,yml,yaml}` for `i-*` names (`icon.clientBundle.scan`). Use literal icon names, since dynamically built names won't be bundled. Icon sets: `@iconify-json/ph` (Phosphor; duotone variants for decorative icons) and `@iconify-json/simple-icons` (`i-simple-icons-*`, monochrome brand logos for the skills list). Brand logos Simple Icons lacks (Microsoft) are local SVGs in `app/assets/icons/`, registered as the `brand` custom collection (`i-brand-*`); keep them `fill="currentColor"` on a 24×24 viewBox.
- Images are served as avif/webp at quality 80 via `@nuxt/image`.
- `.nuxt`, `.output`, `.data`, and `dist` are generated directories.

## Dependencies and CI

- Renovate (`renovate.json`) opens dependency PRs on Monday mornings. Minor and patch updates are grouped into one PR and merged automatically when CI passes, while major updates wait for review. The TypeScript 7 PR is left open on purpose: its CI fails until both typescript-eslint (lint) and vue-tsc (typecheck) support TS 7, and Renovate refreshes it whenever `main` changes, so a green check means it's ready to merge.
- `.github/workflows/ci.yml` runs lint, typecheck and build on every PR and on pushes to `main`. It gates Renovate's automatic merges.
- `vercel.json` turns off Vercel deployments for `renovate/**` branches. `main` still deploys to production.
