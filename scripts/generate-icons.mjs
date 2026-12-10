#!/usr/bin/env node
/**
 * 產生全專案的應用程式圖示（Web PWA + Android 原生）。
 *
 * 圖示概念「解放倡議手帳」：一本附書籤緞帶的手帳，外框在右上角留出開口；
 * 頁面上的節律線一路向上，從開口穿出框外，末端是一顆光點（掙脫框架的那一刻）。
 * 單一線條、圓角端點、暖琥珀色配深墨底。
 *
 * 用法：node scripts/generate-icons.mjs
 * 修改圖示時只需調整下方 GLYPH，再重新執行本腳本。
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import ico from "sharp-ico";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const RES = join(ROOT, "android/app/src/main/res");

const BG_TOP = "#241F2D";
const BG_BOTTOM = "#15131A";
const LINE_LIGHT = "#F2C9A8";
const LINE_DEEP = "#D9956A";

/** 以 512×512、中心 (256,256) 為座標系的圖形本體 */
const GLYPH = `
  <g transform="translate(-22 4)">
    <g fill="none" stroke="url(#ln)" stroke-width="20" stroke-linecap="round" stroke-linejoin="round">
      <path d="M262 110 H182 A30 30 0 0 0 152 140 V372 A30 30 0 0 0 182 402 H320 A30 30 0 0 0 350 372 V272"/>
      <path d="M190 314 C208 314 214 276 234 276 C256 276 260 324 284 324 C318 324 322 236 366 184"/>
    </g>
    <path d="M194 104 H226 V178 L210 164 L194 178 Z" fill="${LINE_DEEP}"/>
    <circle cx="392" cy="150" r="15" fill="${LINE_LIGHT}"/>
  </g>`;

const DEFS = `
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${BG_TOP}"/>
      <stop offset="1" stop-color="${BG_BOTTOM}"/>
    </linearGradient>
    <linearGradient id="ln" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${LINE_LIGHT}"/>
      <stop offset="1" stop-color="${LINE_DEEP}"/>
    </linearGradient>
  </defs>`;

/**
 * @param {object} o
 * @param {"rounded"|"square"|"circle"|"none"} o.shape 背景形狀
 * @param {number} o.scale 圖形相對 512 畫布的縮放
 * @param {number} [o.w] 畫布寬（預設 512）
 * @param {number} [o.h] 畫布高（預設 512）
 */
function svg({ shape, scale, w = 512, h = 512 }) {
  const bg = {
    rounded: `<rect width="${w}" height="${h}" rx="${Math.min(w, h) * 0.21875}" fill="url(#bg)"/>`,
    square: `<rect width="${w}" height="${h}" fill="url(#bg)"/>`,
    circle: `<circle cx="${w / 2}" cy="${h / 2}" r="${Math.min(w, h) / 2}" fill="url(#bg)"/>`,
    none: "",
  }[shape];
  const s = (Math.min(w, h) / 512) * scale;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${DEFS}
  ${bg}
  <g transform="translate(${w / 2} ${h / 2}) scale(${s}) translate(-256 -256)">${GLYPH}
  </g>
</svg>
`;
}

async function png(svgText, size, out) {
  const [w, h] = Array.isArray(size) ? size : [size, size];
  await mkdir(dirname(out), { recursive: true });
  const svgW = Number(/width="(\d+(?:\.\d+)?)"/.exec(svgText)[1]);
  await sharp(Buffer.from(svgText), { density: (72 * w) / svgW })
    .resize(w, h)
    .png()
    .toFile(out);
}

// ── Web / PWA ────────────────────────────────────────────────
const pub = (f) => join(ROOT, "public", f);
const full = svg({ shape: "rounded", scale: 1 });
await writeFile(pub("icon-source.svg"), full);
// 小尺寸 favicon：放大圖形以保留辨識度
await writeFile(pub("favicon.svg"), svg({ shape: "rounded", scale: 1.12 }));
await png(full, 192, pub("pwa-192x192.png"));
await png(full, 512, pub("pwa-512x512.png"));
// maskable：滿版背景，圖形縮在 80% 安全圓內
await png(svg({ shape: "square", scale: 0.95 }), 192, pub("maskable-icon-192x192.png"));
await png(svg({ shape: "square", scale: 0.95 }), 512, pub("maskable-icon-512x512.png"));
// iOS 會自行裁圓角，使用不透明滿版背景
await png(svg({ shape: "square", scale: 0.9 }), 180, pub("apple-touch-icon-180x180.png"));
await png(svg({ shape: "rounded", scale: 1.12 }), 32, pub("favicon-32.png"));
const icoBufs = await Promise.all(
  [16, 32, 48].map((n) =>
    sharp(Buffer.from(svg({ shape: "rounded", scale: 1.12 }))).resize(n, n).png().toBuffer(),
  ),
);
await writeFile(pub("favicon.ico"), ico.encode(icoBufs));

// ── Android launcher ─────────────────────────────────────────
const DENSITIES = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
for (const [d, k] of Object.entries(DENSITIES)) {
  const dir = join(RES, `mipmap-${d}`);
  // 舊版（API < 26）圖示：48dp
  await png(svg({ shape: "rounded", scale: 0.92 }), 48 * k, join(dir, "ic_launcher.png"));
  await png(svg({ shape: "circle", scale: 0.86 }), 48 * k, join(dir, "ic_launcher_round.png"));
  // Adaptive icon 前景：108dp 畫布，圖形須落在中央 66dp 安全區內
  await png(svg({ shape: "none", scale: 0.7 }), 108 * k, join(dir, "ic_launcher_foreground.png"));
}

// ── Android splash（沿用既有尺寸）───────────────────────────
const splashDirs = [
  "drawable",
  ...["land", "port"].flatMap((o) =>
    Object.keys(DENSITIES).map((d) => `drawable-${o}-${d}`),
  ),
];
for (const d of splashDirs) {
  const file = join(RES, d, "splash.png");
  const { width, height } = await sharp(await readFile(file)).metadata();
  await png(svg({ shape: "square", scale: 0.6, w: width, h: height }), [width, height], file);
}

console.log("✓ 圖示已重新產生");
