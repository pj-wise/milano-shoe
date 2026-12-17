#!/usr/bin/env node
/**
 * Generates the proposed Milano brand assets from original vector geometry:
 *  - Logo lockups (SVG) with all lettering converted to outline paths (font-independent).
 *  - components/brand/logo-paths.json (geometry consumed by the <Logo> React component).
 *  - Favicons, PWA icons (standard + maskable), Apple touch icon, favicon.ico.
 *  - Localized Open Graph share images (1200x630 PNG).
 *
 * Fonts (SIL OFL): Noto Serif, Lato, Noto Serif SC, Noto Sans SC, fetched as glyph subsets
 * from the Google Fonts CSS API (only the characters needed) and cached in scripts/.font-cache.
 * Run: npm run icons
 */
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import opentype from "opentype.js";
import sharp from "sharp";
import pngToIco from "png-to-ico";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CACHE = path.join(ROOT, "scripts", ".font-cache");
const tokens = JSON.parse(await fs.readFile(path.join(ROOT, "design-tokens.json"), "utf8"));
const art = JSON.parse(await fs.readFile(path.join(ROOT, "components/brand/art-paths.json"), "utf8"));
const C = tokens.color;

// ---------- fonts ----------
async function loadFont(family, weight, text) {
  await fs.mkdir(CACHE, { recursive: true });
  const chars = [...new Set(text)].sort().join("");
  const key = `${family}-${weight}-${Buffer.from(chars).toString("base64url").slice(0, 40)}-${chars.length}`;
  const file = path.join(CACHE, `${key.replace(/[^\w.-]/g, "_")}.ttf`);
  try {
    return opentype.parse(toArrayBuffer(await fs.readFile(file)));
  } catch {
    /* not cached */
  }
  const url = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:wght@${weight}&text=${encodeURIComponent(chars)}`;
  // A legacy user agent makes the API return TrueType, which opentype.js can parse.
  const css = await (await fetch(url, { headers: { "User-Agent": "Mozilla/4.0" } })).text();
  const src = css.match(/url\((https:[^)]+)\)/)?.[1];
  if (!src) throw new Error(`No font URL for ${family} ${weight}: ${css.slice(0, 200)}`);
  const buf = Buffer.from(await (await fetch(src)).arrayBuffer());
  await fs.writeFile(file, buf);
  return opentype.parse(toArrayBuffer(buf));
}
const toArrayBuffer = (b) => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength);

/** Lay out text glyph by glyph with tracking (em), return {d, width, ascent} with the baseline at y=0, x starting at 0. */
function textPath(font, text, size, trackingEm = 0) {
  const scale = size / font.unitsPerEm;
  let x = 0;
  const parts = [];
  const glyphs = font.stringToGlyphs(text);
  glyphs.forEach((g, i) => {
    const p = g.getPath(x, 0, size);
    parts.push(p.toPathData(2));
    x += g.advanceWidth * scale;
    if (i < glyphs.length - 1) x += trackingEm * size;
  });
  const capH = (font.tables.os2?.sCapHeight || font.ascender * 0.7) * scale;
  return { d: parts.join(""), width: x, capHeight: capH };
}

const translate = (d, dx, dy) =>
  // opentype path data is absolute (M/L/C/Q/Z); shift every coordinate pair.
  d.replace(/([MLCQ])([^MLCQZ]*)/g, (_, cmd, args) => {
    const nums = args.trim().split(/[\s,]+|(?=-)/).filter(Boolean).map(Number);
    const shifted = nums.map((n, i) => +(n + (i % 2 === 0 ? dx : dy)).toFixed(2));
    return cmd + shifted.join(" ");
  });

// ---------- geometry ----------
const WORD = "MILANO";
const SUB = "SHOE REPAIR SERVICE";
const DESC = "PASADENA / CALIFORNIA";

const serif = await loadFont("Noto Serif", 400, WORD);
const latoBold = await loadFont("Lato", 700, SUB + DESC + "0123456789()-· /");
const latoRegular = await loadFont("Lato", 400, "(626) 449-9905  ·  728 E Green St, Pasadena");

function monogramMarkup(x, y, height, strokeWidth = 3) {
  const s = height / 80;
  return `<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke-width="${strokeWidth}" stroke-linecap="square" stroke-linejoin="miter">${art.monogram.strokes
    .map((d) => `<path d="${d}"/>`)
    .join("")}</g>`;
}

/** Build stacked lockup geometry. All coordinates final. */
function buildLockup({ monogram = true, descriptor = false } = {}) {
  const word = textPath(serif, WORD, 72, 0.16);
  const sub = textPath(latoBold, SUB, 15, 0.14);
  const desc = textPath(latoBold, DESC, 11, 0.16);
  const mH = 64; // monogram height (cap height ~= 56)
  const mW = mH * (100 / 80);
  const clear = (mH * (70 / 80)) / 2; // clear space = half the M cap height
  const contentW = Math.max(word.width, sub.width, descriptor ? desc.width : 0, mW);
  const W = Math.ceil(contentW + clear * 2);
  let y = clear;
  const out = { strokes: null, word: "", sub: "", desc: "" };
  if (monogram) {
    out.monogram = { x: +(W / 2 - mW / 2).toFixed(2), y: +y.toFixed(2), height: mH };
    y += mH + 22;
  }
  const wordBase = y + word.capHeight;
  out.word = translate(word.d, (W - word.width) / 2, wordBase);
  y = wordBase + 26;
  const subBase = y + sub.capHeight;
  out.sub = translate(sub.d, (W - sub.width) / 2, subBase);
  y = subBase;
  if (descriptor) {
    y += 22;
    out.rule = { x1: W / 2 - 40, x2: W / 2 + 40, y: +y.toFixed(2) };
    y += 22;
    const descBase = y + desc.capHeight;
    out.desc = translate(desc.d, (W - desc.width) / 2, descBase);
    y = descBase;
  }
  const H = Math.ceil(y + clear);
  return { width: W, height: H, ...out };
}

const lockup = buildLockup({ monogram: true });
const lockupDesc = buildLockup({ monogram: true, descriptor: true });
const wordmark = buildLockup({ monogram: false });

function lockupSvg(g, colors, title) {
  const { mark, word, sub } = colors;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${g.width} ${g.height}" width="${g.width}" height="${g.height}" role="img" aria-labelledby="t"><title id="t">${title}</title>${
    g.monogram ? `<g stroke="${mark}">${monogramMarkup(g.monogram.x, g.monogram.y, g.monogram.height)}</g>` : ""
  }<path fill="${word}" d="${g.word}"/><path fill="${sub}" d="${g.sub}"/>${
    g.rule ? `<path stroke="${sub}" stroke-width="1" d="M${g.rule.x1} ${g.rule.y}H${g.rule.x2}"/>` : ""
  }${g.desc ? `<path fill="${sub}" d="${g.desc}"/>` : ""}</svg>\n`;
}

const variants = {
  "on-dark": { mark: C.brass, word: C.parchment, sub: C.brass },
  "on-light": { mark: C.saddle, word: C.espresso, sub: C.saddle },
  "mono-espresso": { mark: C.espresso, word: C.espresso, sub: C.espresso },
  "mono-white": { mark: C.white, word: C.white, sub: C.white },
};

const brandDir = path.join(ROOT, "public", "brand");
await fs.mkdir(brandDir, { recursive: true });
const title = "Milano Shoe Repair Service";
for (const [name, colors] of Object.entries(variants)) {
  await fs.writeFile(path.join(brandDir, `milano-lockup-${name}.svg`), lockupSvg(lockup, colors, title));
  await fs.writeFile(path.join(brandDir, `milano-lockup-descriptor-${name}.svg`), lockupSvg(lockupDesc, colors, title));
  await fs.writeFile(path.join(brandDir, `milano-wordmark-${name}.svg`), lockupSvg(wordmark, colors, title));
}
for (const [name, color] of Object.entries({ brass: C.brass, saddle: C.saddle, espresso: C.espresso, white: C.white })) {
  await fs.writeFile(
    path.join(brandDir, `milano-monogram-${name}.svg`),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -4 108 88" width="108" height="88" role="img" aria-label="Milano monogram"><g stroke="${color}">${monogramMarkup(0, 0, 80, 4)}</g></svg>\n`,
  );
}

// Geometry for the React <Logo> (inline SVG, colors via CSS).
await fs.writeFile(
  path.join(ROOT, "components/brand/logo-paths.json"),
  JSON.stringify({ $comment: "GENERATED by scripts/generate-brand.mjs. Do not edit.", lockup, wordmark }, null, 0) + "\n",
);

// ---------- icons ----------
const iconsDir = path.join(ROOT, "public", "icons");
await fs.mkdir(iconsDir, { recursive: true });

/** Square icon: espresso tile, brass M. `markRatio` = monogram width / tile size. */
function iconSvg(size, markRatio, { radius = 0, stroke = 6 } = {}) {
  const mW = size * markRatio;
  const mH = mW * 0.8;
  const x = (size - mW) / 2;
  const y = (size - mH) / 2 + mH * 0.02;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><rect width="${size}" height="${size}" rx="${radius}" fill="${C.espresso}"/><g stroke="${C.brass}">${monogramMarkup(
    x,
    y,
    mH,
    stroke,
  )}</g></svg>`;
}

// favicon.svg (scales crisply); slightly heavier stroke for small sizes.
await fs.writeFile(path.join(ROOT, "app", "icon.svg"), iconSvg(64, 0.7, { radius: 8, stroke: 9 }) + "\n");

const png = (svg, out) => sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(out);
// Standard ("any") icons: full tile, mark ~ 62% width.
await png(iconSvg(192, 0.62, { stroke: 6 }), path.join(iconsDir, "icon-192.png"));
await png(iconSvg(512, 0.62, { stroke: 5 }), path.join(iconsDir, "icon-512.png"));
// Maskable: full-bleed, mark kept inside the central 80% safe circle (mark diagonal < 0.8 * size).
await png(iconSvg(192, 0.5, { stroke: 6 }), path.join(iconsDir, "maskable-192.png"));
await png(iconSvg(512, 0.5, { stroke: 5 }), path.join(iconsDir, "maskable-512.png"));
// Apple touch icon (iOS applies its own rounding).
await png(iconSvg(180, 0.6, { stroke: 6 }), path.join(ROOT, "app", "apple-icon.png"));
// favicon.ico (16/32/48).
const icoPngs = await Promise.all(
  [16, 32, 48].map((s) => sharp(Buffer.from(iconSvg(s, 0.74, { stroke: s <= 16 ? 12 : 9 }))).png().toBuffer()),
);
await fs.writeFile(path.join(ROOT, "app", "favicon.ico"), await pngToIco(icoPngs));

// ---------- Open Graph images ----------
const og = {
  en: { eyebrow: "PASADENA / CALIFORNIA", lines: ["Beautiful things", "deserve a second life."], cjk: false },
  es: { eyebrow: "PASADENA / CALIFORNIA", lines: ["Las cosas bellas merecen", "una segunda vida."], cjk: false },
  "zh-CN": { eyebrow: "加利福尼亚州帕萨迪纳", lines: ["美好之物，", "值得再续新生。"], cjk: true },
};
const contactLine = "(626) 449-9905  ·  728 E Green St, Pasadena";

function shoeMarkup(x, y, width) {
  const s = width / 520;
  const sh = art.shoe;
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="${sh.upper}" fill="${C.brass}" fill-opacity="0.32" stroke="${C.brass}" stroke-width="2.5"/><path d="${sh.sole}" fill="${C.espresso}" stroke="${C.brass}" stroke-width="2.5" stroke-linejoin="round"/><path d="${sh.stitch}" fill="none" stroke="${C.brass}" stroke-width="2.5" stroke-dasharray="1 7" stroke-linecap="round"/>${sh.laces
    .map((d) => `<path d="${d}" stroke="${C.brass}" stroke-width="2.5" stroke-linecap="round"/>`)
    .join("")}</g>`;
}

const imagesDir = path.join(ROOT, "public", "images");
await fs.mkdir(imagesDir, { recursive: true });
for (const [locale, cfg] of Object.entries(og)) {
  const headText = cfg.lines.join("");
  const display = cfg.cjk ? await loadFont("Noto Serif SC", 400, headText) : await loadFont("Noto Serif", 400, headText);
  const eyebrowFont = cfg.cjk ? await loadFont("Noto Sans SC", 700, cfg.eyebrow) : latoBold;
  const panelW = 660;
  const maxW = panelW - 64 * 2;
  let size = 60;
  const widest = () => Math.max(...cfg.lines.map((l) => textPath(display, l, size, cfg.cjk ? 0 : -0.02).width));
  while (widest() > maxW) size -= 2;
  const lineH = size * (cfg.cjk ? 1.3 : 1.12);
  const headY = 330;
  const head = cfg.lines
    .map((l, i) => translate(textPath(display, l, size, cfg.cjk ? 0 : -0.02).d, 64, headY + i * lineH))
    .join("");
  const eyebrow = translate(textPath(eyebrowFont, cfg.eyebrow, 15, cfg.cjk ? 0.05 : 0.14).d, 64, 196);
  const contact = translate(textPath(latoRegular, contactLine, 20, 0).d, 64, 560);
  const wm = wordmark;
  const wmScale = 220 / wm.width;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<rect width="1200" height="630" fill="${C.espresso}"/>
<rect x="${panelW}" width="${1200 - panelW}" height="630" fill="${C.saddle}"/>
${Array.from({ length: 11 }, (_, i) => `<path d="M${panelW + 24 + i * 48} 40V590" stroke="${C.brass}" stroke-opacity="0.12"/>`).join("")}
<rect x="24.5" y="24.5" width="1151" height="581" fill="none" stroke="${C.brass}" stroke-opacity="0.7"/>
<g transform="translate(40 40) scale(${wmScale})"><path fill="${C.parchment}" d="${wm.word}"/><path fill="${C.brass}" d="${wm.sub}"/></g>
<path fill="${C.brass}" d="${eyebrow}"/>
<path fill="${C.parchment}" d="${head}"/>
<path fill="${C.parchment}" d="${contact}"/>
${shoeMarkup(panelW + 30, 200, 480)}
</svg>`;
  await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(path.join(imagesDir, `og-${locale}.png`));
}

console.log("Brand assets generated.");
