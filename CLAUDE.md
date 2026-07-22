# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

M.P. Tech Solution is a local plumbing business website built with Astro. It showcases plumbing services, service areas across Kathmandu Valley, customer reviews, and contact information. The site includes SEO optimization with LocalBusiness structured data and smooth scroll animations powered by GSAP.

## Development Commands

**Start development server:**
```bash
npm run dev
```
Opens at `http://localhost:3000`. Hot module reload on file changes.

**Build for production:**
```bash
npm run build
```
Generates optimized static HTML in `dist/`. Compiles TypeScript and CSS.

**Preview production build locally:**
```bash
npm run preview
```
Serves the built site to test before deployment.

**Run Astro CLI directly:**
```bash
npm run astro -- <command>
```
For custom Astro commands not in scripts.

## Project Structure

```
src/
├── pages/                    # Astro routes (becomes /about, /contact, etc.)
│   ├── index.astro          # Homepage with hero, services grid, reviews carousel
│   ├── about.astro
│   ├── contact.astro
│   ├── areas/               # Service area pages
│   │   ├── index.astro
│   │   ├── kathmandu.astro
│   │   ├── lalitpur.astro
│   │   └── pokhara.astro
│   ├── services/            # Dynamic service pages
│   │   └── [...slug].astro  # Catch-all route per service
│   └── blog/                # Blog posts
│       └── [...slug].astro
├── components/              # Reusable Astro components
│   ├── Header.astro
│   ├── Footer.astro
│   ├── ServiceCard.astro    # Individual service card
│   ├── ReviewCard.astro     # Customer review card
│   └── Icon.astro           # SVG icon renderer
├── layouts/
│   └── Layout.astro         # Master layout with head, globals, GSAP setup
├── styles/
│   └── global.css           # Root CSS variables, theme colors
├── lib/
│   └── data.ts              # Reads CSV, exports service areas & services
└── content/                 # Content collections (blog, config)
    ├── config.ts
    └── blog/                # MDX blog posts
```

## Data Flow

**CSV-driven content:**
The site reads from CSV files at the project root (`Data 01(Sheet1).csv`, `Data02(Sheet1).csv`). Service areas and services are extracted in [lib/data.ts](src/lib/data.ts) using the `csv-parse` library.

```typescript
// Query functions in src/lib/data.ts
getServiceAreas()  // Returns ['Kathmandu', 'Lalitpur', 'Pokhara', ...]
getServices()      // Returns service names from CSV
```

These are called in pages and components to:
- Render the services grid on the homepage
- Generate dynamic service-specific pages
- Populate area-specific service listings

**Slug generation:**
Services and areas are slugified with `slugify()` for URL-safe routing (e.g., "Plumbing Leak Detection" → `plumbing-leak-detection`).

## Styling & Theme

**Global CSS:** [src/styles/global.css](src/styles/global.css) defines:
- Color tokens: `--deep-water-blue`, `--pipe-copper` (thematic plumbing colors)
- Typography: Sora, IBM Plex Sans, IBM Plex Mono (Google Fonts, preloaded)
- Layout grid, spacing scale (`--padding-inline`, `--max-width`)

**Scoped styles:** Each `.astro` component includes `<style>` blocks with scoped CSS (automatically namespaced by Astro).

**Animations:** Wave backgrounds, carousel transitions, and scroll-triggered reveal animations are handled by GSAP + ScrollTrigger (see below).

## Animations & Interactivity

**GSAP setup:** Imported and registered in [Layout.astro](src/layouts/Layout.astro):
```typescript
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);
```

**Key animations:**
- Wave background drift (CSS keyframes + SVG, no JS needed)
- Service card fade-in on scroll (GSAP + ScrollTrigger)
- Review carousel auto-rotate (vanilla JS, 5-second interval)

**Page-load events:** Animations re-trigger on route changes via:
```typescript
document.addEventListener('astro:page-load', initScrollAnimations);
document.addEventListener('DOMContentLoaded', initScrollAnimations);
```

## SEO & Structured Data

**LocalBusiness JSON-LD:** Embedded in [Layout.astro](src/layouts/Layout.astro) with:
- Business name, phone, email, address
- Service areas (Lalitpur, Kathmandu, Pokhara)
- Opening hours specification

**Meta tags:** Each page sets `title` and `description` props (passed to Layout), automatically rendered in `<head>`.

**Open Graph:** Social share metadata pulled from page title/description.

## Building & Deployment

**Astro build output:** Static HTML files in `dist/`. No server required — deploy to any static host (Vercel, Netlify, GitHub Pages).

**TypeScript:** Enabled by default; check types with `astro check` (part of `@astrojs/check`, included in devDependencies).

## Git Workflow

1. Create a new branch: `git checkout -b feat/... or fix/...`
2. Make changes and test locally with `npm run dev`
3. Commit: `git commit -m "description"`
4. Push: `git push -u origin <branch>`
5. Create PR: `gh pr create` (if repo is on GitHub)
6. Never push directly to `main`

## Common Tasks

**Add a new service:**
1. Add row to `Data 01(Sheet1).csv` with `field: "service"` and `value: "Your Service"`
2. Services auto-appear in grid and get dynamic pages via `src/pages/services/[...slug].astro`
3. Restart dev server if needed

**Add a new service area:**
1. Add row to CSV with `field: "service_area"` and `value: "Area Name"`
2. Create page in `src/pages/areas/yourarea.astro` or use catch-all `[area].astro`

**Update review carousel:**
- Edit `reviews` array in [src/pages/index.astro](src/pages/index.astro) (line 38)
- Carousel auto-rotates; update interval with `setInterval(nextSlide, 5000)` (line 140)

**Customize colors:**
- Edit CSS variables in [src/styles/global.css](src/styles/global.css) (`:root` block)
- `--deep-water-blue`, `--pipe-copper` are theme-primary

## Dependencies

- **astro** v4.11.0 — Static site generator
- **@astrojs/mdx** v7.0.3 — MDX support for blog content
- **gsap** v3.12.5 — Animation library (with ScrollTrigger plugin)
- **csv-parse** v7.0.1 — CSV parsing for data
- **typescript** v5.5.3 — Type checking
- **@astrojs/check** v0.8.1 — Astro type validation

## Troubleshooting

**CSV not found / data query returns empty:**
- Check `Data 01(Sheet1).csv` exists at project root
- Verify CSV column headers and row structure in the file
- Ensure path in [src/lib/data.ts](src/lib/data.ts) matches filename exactly

**Animations not triggering on page load:**
- Ensure GSAP and ScrollTrigger are registered in [Layout.astro](src/layouts/Layout.astro)
- Check that `astro:page-load` event listeners are attached (fallback to `DOMContentLoaded` for initial load)

**Port 3000 already in use:**
```bash
npm run dev -- --port 3001
```

**Build fails with TypeScript errors:**
```bash
astro check
```
Shows full type report. Fix errors or use `// @ts-ignore` sparingly if blocking development.
