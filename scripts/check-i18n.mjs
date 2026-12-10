#!/usr/bin/env node
/**
 * 三語字典一致性檢查（AGENTS.md 紅線 2：i18n Parity）
 *
 * 檢查項目：
 *   1. zh-TW / zh-CN / en 三個語言檔的 key 完全一致
 *   2. 同一個 key 在三種語言中的值型別一致（字串 / 字串陣列）
 *   3. 同一個 key 使用的佔位符（{0}、{1}…）集合一致，避免翻譯漏參數
 *
 * 用法：node scripts/check-i18n.mjs（已併入 npm run check）
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const LOCALES = ["zh-TW", "zh-CN", "en"];

/** 攤平成 { "a.b.c": value } */
function flatten(obj, prefix = "", out = {}) {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) flatten(v, key, out);
    else out[key] = v;
  }
  return out;
}

const placeholders = (v) => {
  const text = Array.isArray(v) ? v.join("\n") : String(v);
  return [...new Set(text.match(/\{\d+\}/g) ?? [])].sort().join(",");
};
const kind = (v) => (Array.isArray(v) ? "array" : typeof v);

const dicts = Object.fromEntries(
  LOCALES.map((l) => [l, flatten(JSON.parse(readFileSync(join(ROOT, "src/locales", `${l}.json`), "utf8")))]),
);

const errors = [];
const allKeys = new Set(LOCALES.flatMap((l) => Object.keys(dicts[l])));

for (const key of [...allKeys].sort()) {
  const missing = LOCALES.filter((l) => !(key in dicts[l]));
  if (missing.length) {
    errors.push(`缺少 key「${key}」：${missing.join("、")}`);
    continue;
  }
  const kinds = new Set(LOCALES.map((l) => kind(dicts[l][key])));
  if (kinds.size > 1) {
    errors.push(`型別不一致「${key}」：${LOCALES.map((l) => `${l}=${kind(dicts[l][key])}`).join("、")}`);
    continue;
  }
  const ph = LOCALES.map((l) => placeholders(dicts[l][key]));
  if (new Set(ph).size > 1) {
    errors.push(`佔位符不一致「${key}」：${LOCALES.map((l, i) => `${l}=[${ph[i]}]`).join("、")}`);
  }
}

if (errors.length) {
  console.error(`✖ i18n 檢查失敗（${errors.length} 項）：`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log(`✓ i18n 檢查通過：${LOCALES.join(" / ")} 共 ${allKeys.size} 個 key 一致`);
