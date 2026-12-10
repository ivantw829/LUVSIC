#!/usr/bin/env node
/**
 * 字典檢查（AGENTS.md 紅線 2）：本 App 只提供繁體中文，所有 UI 文案集中於 src/locales/zh-TW.json。
 *
 * 檢查項目：程式碼中以字串常值呼叫的 t("a.b.c") key，都必須存在於 zh-TW.json 且為字串。
 * （t(`themes.${id}`, …) 等動態 key 無法靜態檢查，略過）
 *
 * 用法：node scripts/check-i18n.mjs（已併入 npm run check）
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = join(ROOT, "src");

/** 攤平成 { "a.b.c": value } */
function flatten(obj, prefix = "", out = {}) {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) flatten(v, key, out);
    else out[key] = v;
  }
  return out;
}

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* walk(p);
    else if (/\.(ts|tsx)$/.test(name)) yield p;
  }
}

const dict = flatten(JSON.parse(readFileSync(join(SRC, "locales", "zh-TW.json"), "utf8")));

const errors = [];
let used = 0;
const CALL = /\bt\(\s*(["'`])([A-Za-z0-9_.]+)\1/g;
for (const file of walk(SRC)) {
  const text = readFileSync(file, "utf8");
  for (const m of text.matchAll(CALL)) {
    used++;
    const key = m[2];
    if (typeof dict[key] !== "string") {
      const line = text.slice(0, m.index).split("\n").length;
      errors.push(`${relative(ROOT, file)}:${line} 找不到 key「${key}」`);
    }
  }
}

if (errors.length) {
  console.error(`✖ i18n 檢查失敗（${errors.length} 項）：`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log(`✓ i18n 檢查通過：zh-TW 共 ${Object.keys(dict).length} 個 key，程式碼引用 ${used} 處皆存在`);
