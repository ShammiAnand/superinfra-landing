# Brand assets

Generated, not hand-edited. Regenerate after any change to the brand marks:

```bash
node scripts/generate-brand-assets.mjs
```

The mark geometry is derived from the live `.purpose-glyph` rules in `app/globals.css`, so the exports and the site cannot drift apart. Banners are rendered in headless Chrome with the Geist webfont inlined, so the wordmark is real type rather than a system fallback.

Everything here is served from the site — e.g. `https://superinfra.tech/assets/avatar-dark-512.png`.

## Profile photos

Square, safe inside the circular crop every platform applies. Use `dark` on light-themed profiles and `light` on dark-themed ones.

| File | Use |
|---|---|
| `avatar-dark-{128,256,400,512,800,1024}.png` | Ink field, paper mark. Default profile photo. |
| `avatar-light-{128,256,400,512,800,1024}.png` | Paper field, ink mark. |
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
| `mark-fused-light.svg`, `mark-fused-dark.svg` | The combined mark: one container carrying all three brand colours. Built for small sizes. |
| `mark-triad.svg`, `mark-triad-1504.png` | The three product marks in a row — control plane, governed run, verified evidence. |
| `mark-fused-{light,dark}-1024.png` | Transparent PNG exports for decks. |

## Palette

| Token | Hex |
|---|---|
| Purple — control plane | `#6650E8` |
| Ink — governed run | `#17131F` |
| Green — verified evidence | `#466F59` |
| Paper | `#F6F4EF` |
