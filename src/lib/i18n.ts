import zhTW from "@/locales/zh-TW.json";

/**
 * 介面文案字典：本 App 只提供繁體中文（臺灣），字典直接隨程式打包，無語言切換。
 * 所有 UI 字串仍集中於 src/locales/zh-TW.json，由 t() 依點路徑讀取。
 */
export const LOCALE = "zh-TW";

type DictValue = string | string[] | { [key: string]: DictValue };
type Dict = { [key: string]: DictValue };

const DICT = zhTW as Dict;

/** 依點路徑取出字典節點（找不到回傳 undefined） */
function resolve(dict: Dict, path: string): DictValue | undefined {
  let cur: DictValue | undefined = dict;
  for (const p of path.split(".")) {
    if (cur == null || typeof cur !== "object" || Array.isArray(cur)) return undefined;
    cur = cur[p];
  }
  return cur;
}

type Arg = string | number | null | undefined;

function format(tmpl: string, args: Arg[]): string {
  if (args.length === 0) return tmpl;
  return tmpl.replace(/\{(\d+)\}/g, (_m, idx) => {
    const i = Number(idx);
    return args[i] != null ? String(args[i]) : "";
  });
}

export function t(key: string, ...args: Arg[]): string {
  const v = resolve(DICT, key);
  const result = typeof v === "string" ? v : undefined;
  if (result == null) {
    // 找不到 key：若首參數為字串，視為 fallback 模板（例：t(`themes.${id}`, 預設名稱)）
    if (args.length > 0 && typeof args[0] === "string") {
      return format(args[0], args.slice(1));
    }
    if (import.meta.env.DEV) console.warn(`[i18n] Missing key: ${key}`);
    return key;
  }
  // 找到 key 時參數一律照順序代入 {0}、{1}…
  return format(result, args);
}
