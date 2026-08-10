# Brand assets

<img src="logo-512.png" alt="Superinfra logo" width="160">

The logo sets the three product marks as a triangle inside a circle — **control plane** and **governed run** above, **verified evidence** below. Each mark keeps its own silhouette, colour, and tilt exactly as the site draws it.

Generated, not hand-edited. Regenerate after any change to the marks:

```bash
node scripts/generate-brand-assets.mjs
```

Geometry is derived from the live `.purpose-glyph` rules in `app/globals.css`, so the exports and the site cannot drift apart. Banners are rendered in headless Chrome with the Geist webfont inlined, so the wordmark is real type rather than a system fallback.

Everything here is served from the site — e.g. `https://superinfra.tech/assets/logo-512.png`.

## Logo

| File | Use |
|---|---|
| `logo.svg`, `logo-{256,512,1024}.png` | Primary. Paper circle. Default for light backgrounds. |
| `logo-dark.svg`, `logo-dark-{256,512,1024}.png` | Ink circle. The run mark carries a hairline ring so it holds its silhouette against the dark field. |
| `logo-bare.svg`, `logo-bare-1024.png` | Triangle only, no circle, transparent. For placing on your own shape or background. |
| `logo-{16,32,48}.png` | Small raster fallbacks. |

`public/favicon.svg` is written from `logo.svg` by the same script, so the browser tab matches everything else. The site's nav, whitepaper card, and footer use `logo-dark.svg` — the page background is paper, so the light variant's circle would vanish and leave three floating marks.

At a true 16px the three marks stop resolving. Retina tabs render 32px, where it reads fine; if you ever need a 1x-only placement, use a single mark from `mark-triad.svg` instead.

## Profile photos

Square, with a full-bleed field in the logo's own circle colour — the circular crop every platform applies lands exactly on the logo's edge.

| File | Use |
|---|---|
| `avatar-dark-{128,256,400,512,800,1024}.png` | Ink field. Default profile photo. |
| `avatar-light-{128,256,400,512,800,1024}.png` | Paper field. |
| `avatar-dark.svg`, `avatar-light.svg` | Vector sources. |

## Banners

| File | Use |
|---|---|
| `banner-x-1500x500.png` | X / Twitter header. Lockup sits clear of the avatar overlap. |
| `banner-linkedin-1128x191.png` | LinkedIn company page banner. |
| `banner-og-1200x630.png` | Open Graph and Twitter card. Wired into `app/layout.tsx`. |

## Marks

| File | Use |
|---|---|
| `mark-triad.svg`, `mark-triad-1504.png` | The three marks in a row, matching the purpose lockups on the site. For explaining the system, not as a logo. |

## Palette

| Token | Hex |
|---|---|
| Purple — control plane | `#6650E8` |
| Ink — governed run | `#17131F` |
| Green — verified evidence | `#466F59` |
| Paper | `#F6F4EF` |
