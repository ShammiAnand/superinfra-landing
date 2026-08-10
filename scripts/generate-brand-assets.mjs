// Generates the Superinfra brand asset set into public/assets/.
//
//   node scripts/generate-brand-assets.mjs
//
// Geometry is derived from the live `.purpose-glyph` rules in app/globals.css,
// normalised to a 100x100 tile so every export scales from one source of truth.

import { mkdir, mkdtemp, writeFile } from "node:fs/promises";
import { execFile as execFileCallback } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { promisify } from "node:util";
import { tmpdir } from "node:os";
import sharp from "sharp";

const execFile = promisify(execFileCallback);

const PUBLIC = join(dirname(fileURLToPath(import.meta.url)), "..", "public");
const OUT = join(PUBLIC, "assets");

const PURPLE = "#6650E8";
const INK = "#17131F";
const GREEN = "#466F59";
const PAPER = "#F6F4EF";
const WHITE = "#FBFAF7";

// .purpose-glyph: 30x30 box, 6px padding, three 4px bars with a 3px gap,
// bottom aligned, heights 7 / 14 / 10. Multiplied by 100/30.
const BAR_W = 40 / 3;
const BAR_R = BAR_W / 2;
const BAR_BOTTOM = 80;
const BAR_X = [20, 20 + BAR_W + 10, 20 + (BAR_W + 10) * 2];
const BAR_H = [70 / 3, 140 / 3, 100 / 3];

/** Rounded rectangle path with independent corner radii (tl, tr, br, bl). */
function roundedRect(x, y, w, h, [tl, tr, br, bl]) {
  return [
    `M${x + tl},${y}`,
    `H${x + w - tr}`, `A${tr},${tr} 0 0 1 ${x + w},${y + tr}`,
    `V${y + h - br}`, `A${br},${br} 0 0 1 ${x + w - br},${y + h}`,
    `H${x + bl}`, `A${bl},${bl} 0 0 1 ${x},${y + h - bl}`,
    `V${y + tl}`, `A${tl},${tl} 0 0 1 ${x + tl},${y}`,
    "Z",
  ].join(" ");
}

function bars(fills) {
  return BAR_X.map((x, i) =>
    `<rect x="${x}" y="${BAR_BOTTOM - BAR_H[i]}" width="${BAR_W}" height="${BAR_H[i]}" rx="${BAR_R}" fill="${fills[i]}"/>`,
  ).join("");
}

// The three product marks, exactly as the site renders them.
const MARKS = {
  control: { shape: (a) => `<path d="${roundedRect(0, 0, 100, 100, [30, 30, 30, 30])}" fill="${PURPLE}" ${a}/>`, rotate: -7 },
  run: { shape: (a) => `<circle cx="50" cy="50" r="50" fill="${INK}" ${a}/>`, rotate: 0 },
  evidence: { shape: (a) => `<path d="${roundedRect(0, 0, 100, 100, [30, 30, 160 / 3, 160 / 3])}" fill="${GREEN}" ${a}/>`, rotate: 7 },
};

function markTile(name, { barFills = [WHITE, WHITE, WHITE], outline = "" } = {}) {
  const { shape, rotate } = MARKS[name];
  return `<g transform="rotate(${rotate} 50 50)">${shape(outline)}${bars(barFills)}</g>`;
}

const svg = (viewBox, body, width, height) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="${width}" height="${height}" role="img">${body}</svg>`;

// The logo: the three marks set as a triangle — control plane and governed run
// above, verified evidence below — enclosed in a circle. Tile centres are placed
// so the marks' rotated corners stay clear of the circle's edge.
const TILE = 36;
const TRIANGLE = [
  { name: "control", cx: 31, cy: 38 },
  { name: "run", cx: 69, cy: 38 },
  { name: "evidence", cx: 50, cy: 71.5 },
];

/**
 * @param field  fill of the enclosing circle
 * @param bare   omit the circle, leaving the triangle on transparency
 */
function logoMark({ field = PAPER, bare = false } = {}) {
  // On an ink field the run mark's own ink circle would disappear, so it gets a
  // hairline ring in the field colour to hold its silhouette.
  const needsOutline = field === INK;
  const triangle = TRIANGLE.map(({ name, cx, cy }) => {
    const outline =
      needsOutline && name === "run" ? `stroke="${PAPER}" stroke-width="3" stroke-opacity=".9"` : "";
    const scale = TILE / 100;
    return `<g transform="translate(${cx - TILE / 2} ${cy - TILE / 2}) scale(${scale})">${markTile(name, { outline })}</g>`;
  }).join("");
  return (bare ? "" : `<circle cx="50" cy="50" r="50" fill="${field}"/>`) + triangle;
}

/** Three marks in a row, as shown in the site's purpose lockups. */
function triadRow() {
  const body = ["control", "run", "evidence"]
    .map((name, i) => `<g transform="translate(${i * 128} 0)">${markTile(name)}</g>`)
    .join("");
  return svg("-10 -10 376 120", body, 376, 120);
}

/**
 * Square profile photo: a full-bleed field in the logo's own circle colour, so
 * the circular crop every platform applies lands exactly on the logo's edge.
 */
function avatar(variant) {
  const field = variant === "dark" ? INK : PAPER;
  const body = `<rect width="100" height="100" fill="${field}"/>${logoMark({ field, bare: true })}`;
  return svg("0 0 100 100", body, 100, 100);
}

const SOURCES = {
  "logo.svg": svg("0 0 100 100", logoMark({ field: PAPER }), 100, 100),
  "logo-dark.svg": svg("0 0 100 100", logoMark({ field: INK }), 100, 100),
  "logo-bare.svg": svg("0 0 100 100", logoMark({ bare: true }), 100, 100),
  "mark-triad.svg": triadRow(),
  "avatar-light.svg": avatar("light"),
  "avatar-dark.svg": avatar("dark"),
};

const AVATAR_SIZES = [128, 256, 400, 512, 800, 1024];
const LOGO_SIZES = [256, 512, 1024];

// Banners carry the wordmark, so they are rendered in a real browser with the
// live Geist webfont rather than rasterised from SVG against a guessed font.
const CHROME =
  process.env.CHROME_BIN ??
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const BANNERS = [
  { name: "banner-x", width: 1500, height: 500, scale: 1, tagline: true, safeBottom: 120 },
  { name: "banner-linkedin", width: 1128, height: 191, scale: 0.62, tagline: false, safeBottom: 0 },
  { name: "banner-og", width: 1200, height: 630, scale: 1, tagline: true, safeBottom: 0 },
];

const CHROME_UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

/**
 * Google Fonts CSS with every woff2 inlined as a data URI. Headless Chrome
 * renders before a late-arriving webfont swaps in, so the font has to be part
 * of the document rather than a network dependency.
 */
async function inlineFontCss(href) {
  const css = await (await fetch(href, { headers: { "User-Agent": CHROME_UA } })).text();
  const urls = [...new Set([...css.matchAll(/url\((https:\/\/[^)]+\.woff2)\)/g)].map((m) => m[1]))];
  const encoded = new Map(
    await Promise.all(
      urls.map(async (url) => {
        const body = Buffer.from(await (await fetch(url)).arrayBuffer());
        return [url, `data:font/woff2;base64,${body.toString("base64")}`];
      }),
    ),
  );
  if (!encoded.size) throw new Error(`No woff2 files resolved from ${href}`);
  return css.replace(/https:\/\/[^)]+\.woff2/g, (url) => encoded.get(url) ?? url);
}

function bannerHtml({ width, height, scale, tagline, safeBottom }, fontCss) {
  return `<!doctype html>
<html><head><meta charset="utf-8">
<style>${fontCss}</style>
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{width:${width}px;height:${height}px;overflow:hidden;background:${INK};
       font-family:Geist,system-ui,sans-serif;color:${PAPER};
       display:flex;flex-direction:column;justify-content:center;align-items:center;
       padding:0 ${72 * scale}px ${safeBottom}px;position:relative}
  .grid{position:absolute;inset:0;
        background-image:linear-gradient(rgba(255,255,255,.055) 1px,transparent 1px),
                         linear-gradient(90deg,rgba(255,255,255,.055) 1px,transparent 1px),
                         radial-gradient(circle at 88% 22%,rgba(102,80,232,.42),transparent 46%),
                         radial-gradient(circle at 12% 88%,rgba(70,111,89,.32),transparent 42%);
        background-size:${44 * scale}px ${44 * scale}px,${44 * scale}px ${44 * scale}px,100% 100%,100% 100%}
  main{position:relative;display:flex;align-items:center;gap:${44 * scale}px}
  .marks{display:flex;align-items:center;flex:none}
  .marks img{width:${112 * scale}px;height:${112 * scale}px;display:block}
  .rule{width:1px;height:${76 * scale}px;background:rgba(255,255,255,.14);flex:none}
  h1{font-size:${64 * scale}px;font-weight:640;letter-spacing:-.05em;line-height:1}
  p{margin-top:${16 * scale}px;font-size:${20 * scale}px;font-weight:400;line-height:1.45;
    color:rgba(246,244,239,.66);max-width:${620 * scale}px}
  .eyebrow{margin-top:${20 * scale}px;font-family:"Geist Mono",monospace;font-weight:600;
    font-size:${12 * scale}px;letter-spacing:.16em;color:#DFFF67}
</style></head>
<body><div class="grid"></div><main>
  <div class="marks"><img src="logo-dark.svg" alt=""></div>
  <div class="rule"></div>
  <div>
    <h1>superinfra</h1>
    ${tagline ? `<p>The AI-native control plane for human-led, agent-operated infrastructure.</p>
    <div class="eyebrow">GOVERNED EXECUTION &middot; VERIFIED OUTCOMES</div>` : ""}
  </div>
</main></body></html>`;
}

async function main() {
  await mkdir(OUT, { recursive: true });

  for (const [name, source] of Object.entries(SOURCES)) {
    await writeFile(join(OUT, name), `${source}\n`);
  }

  // The site's favicon is the logo itself, so the tab matches every other
  // placement. Written to public/, not public/assets/.
  await writeFile(join(PUBLIC, "favicon.svg"), `${SOURCES["logo.svg"]}\n`);
  // 180 for apple-touch-icon, 192 for the web manifest.
  for (const size of [16, 32, 48, 180, 192]) {
    await sharp(Buffer.from(SOURCES["logo.svg"]), { density: 600 })
      .resize(size, size)
      .png({ compressionLevel: 9 })
      .toFile(join(OUT, `logo-${size}.png`));
  }

  for (const variant of ["light", "dark"]) {
    const source = Buffer.from(SOURCES[`avatar-${variant}.svg`]);
    for (const size of AVATAR_SIZES) {
      await sharp(source, { density: 600 })
        .resize(size, size)
        .png({ compressionLevel: 9 })
        .toFile(join(OUT, `avatar-${variant}-${size}.png`));
    }
  }

  for (const variant of ["logo", "logo-dark"]) {
    const source = Buffer.from(SOURCES[`${variant}.svg`]);
    for (const size of LOGO_SIZES) {
      await sharp(source, { density: 600 })
        .resize(size, size)
        .png({ compressionLevel: 9 })
        .toFile(join(OUT, `${variant}-${size}.png`));
    }
  }

  // Transparent exports for slide decks and dark or light placements.
  for (const [name, width] of [["logo-bare", 1024], ["mark-triad", 1504]]) {
    const source = Buffer.from(SOURCES[`${name}.svg`]);
    await sharp(source, { density: 600 })
      .resize({ width, background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png({ compressionLevel: 9 })
      .toFile(join(OUT, `${name}-${width}.png`));
  }

  const work = await mkdtemp(join(tmpdir(), "superinfra-brand-"));
  await writeFile(join(work, "logo-dark.svg"), SOURCES["logo-dark.svg"]);

  const fontCss = await inlineFontCss(
    "https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&family=Geist+Mono:wght@600&display=swap",
  );

  for (const banner of BANNERS) {
    const page = join(work, `${banner.name}.html`);
    await writeFile(page, bannerHtml(banner, fontCss));
    await execFile(CHROME, [
      "--headless=new",
      "--disable-gpu",
      "--hide-scrollbars",
      "--force-device-scale-factor=2",
      "--virtual-time-budget=8000",
      `--window-size=${banner.width},${banner.height}`,
      `--screenshot=${join(work, `${banner.name}.png`)}`,
      `file://${page}`,
    ]);
    // Quantised: WhatsApp and some other link unfurlers give up on large
    // images, and the gradients palettise without visible banding.
    await sharp(join(work, `${banner.name}.png`))
      .resize(banner.width, banner.height)
      .png({ compressionLevel: 9, palette: true, quality: 90, effort: 10 })
      .toFile(join(OUT, `${banner.name}-${banner.width}x${banner.height}.png`));
  }

  console.log(`Wrote brand assets to ${OUT}`);
}

await main();
