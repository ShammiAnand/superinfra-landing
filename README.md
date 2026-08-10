<img src="public/assets/logo-512.png" alt="Superinfra" width="120">

# Superinfra — Landing

Marketing site for Superinfra. Static-rendered Next.js App Router build, deployed on Vercel at [superinfra.tech](https://superinfra.tech).

Development is underway and the product is in private beta. This repository contains the public site only — no product code.

## Stack

| | |
|---|---|
| Framework | Next.js 16 (App Router, React 19) |
| Styling | Tailwind CSS 4 via PostCSS, plus plain CSS in `app/globals.css` |
| Graph | `d3-force` / `d3-selection` / `d3-drag`, rendered client-side |
| Hosting | Vercel |

## Getting started

Requires Node.js >= 20.9.

```bash
npm install
npm run dev     # http://localhost:3000
```

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Development server with hot reload |
| `npm run build` | Production build |
| `npm run start` | Serve the production build locally |
| `npm run lint` | ESLint over the project |

## Layout

```
app/
  layout.tsx              root layout, fonts, metadata
  page.tsx                single-page composition
  InfrastructureGraph.tsx interactive force-directed topology (client)
  KeyboardShortcuts.tsx   keyboard navigation (client)
  BrandMarks.tsx          brand symbol and wordmark
  globals.css             design tokens and section styles
public/                   static assets and the product whitepaper
  assets/                 brand marks, profile photos, banners — see assets/README.md
scripts/
  generate-whitepaper.py  regenerates public/superinfra-whitepaper.pdf (reportlab)
  generate-brand-assets.mjs
                          regenerates public/assets/ from the mark geometry
```

## Brand assets

The logo sets the three product marks — control plane, governed run, verified evidence — as a triangle inside a circle. It, the profile photos, and the social banners live in `public/assets/` and are generated from the CSS that draws the marks on the site:

```bash
node scripts/generate-brand-assets.mjs
```

See [`public/assets/README.md`](public/assets/README.md) for the file-by-file guide. Requires headless Chrome for the banner renders.

## Whitepaper

The PDF in `public/` is checked in. Regenerate it only when the source copy changes:

```bash
pip install reportlab
python scripts/generate-whitepaper.py
```

## Deployment

Every push to `main` deploys to production via the Vercel Git integration. Pull requests get preview deployments. No environment variables or backing services are required to build.

## Contact

founders@superinfra.tech
