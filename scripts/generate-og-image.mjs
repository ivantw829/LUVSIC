#!/usr/bin/env node
/**
 * 產生分享預覽圖（Open Graph / Twitter Card）public/og-image.jpg，1200×630。
 *
 * 版面在 scripts/og/og.html，改文案或樣式請改那個檔案後重新執行：
 *   npm run og:generate
 *
 * 需要本機的 Google Chrome（或以環境變數 CHROME_PATH 指定 Chrome / Chromium 執行檔）。
 * 先用 Headless Chrome 截 PNG，再以 sharp 轉成較小的 JPG。
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import sharp from "sharp";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE = join(ROOT, "scripts/og/og.html");
const OUTPUT = join(ROOT, "public/og-image.jpg");
const WIDTH = 1200;
const HEIGHT = 630;

const CANDIDATES = [
  process.env.CHROME_PATH,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
].filter(Boolean);

const chrome = CANDIDATES.find((p) => existsSync(p));
if (!chrome) {
  console.error("找不到 Chrome，請安裝 Google Chrome 或設定 CHROME_PATH。");
  process.exit(1);
}

const tmp = mkdtempSync(join(tmpdir(), "og-"));
const png = join(tmp, "og.png");
try {
  execFileSync(
    chrome,
    [
      "--headless",
      "--disable-gpu",
      "--hide-scrollbars",
      "--force-device-scale-factor=1",
      `--window-size=${WIDTH},${HEIGHT}`,
      // 等字型與圖片載入完成
      "--virtual-time-budget=2000",
      `--screenshot=${png}`,
      pathToFileURL(SOURCE).href,
    ],
    { stdio: "ignore" },
  );
  await sharp(png)
    .resize(WIDTH, HEIGHT, { fit: "cover", position: "left top" })
    .jpeg({ quality: 86, mozjpeg: true })
    .toFile(OUTPUT);
  const { size } = statSync(OUTPUT);
  console.log(`已輸出 public/og-image.jpg（${WIDTH}×${HEIGHT}，${(size / 1024).toFixed(0)} KB）`);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
