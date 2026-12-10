import { create } from "zustand";
import { persist } from "zustand/middleware";

export type LocaleCode = "zh-CN" | "zh-TW" | "en";

export const LOCALES: { code: LocaleCode; label: string; nativeName: string }[] = [
  { code: "zh-CN", label: "简体中文", nativeName: "简体中文" },
  { code: "zh-TW", label: "繁體中文", nativeName: "繁體中文" },
  { code: "en", label: "English", nativeName: "English" },
];

type DictValue = string | string[] | { [key: string]: DictValue };
type Dict = { [key: string]: DictValue };

/**
 * 語系字典按需載入：首屏只下載目前使用的語系，其餘切換時才載入。
 * （三檔 key 一致由 npm run i18n:check 保證；離線時由 Service Worker 預快取 / APK 內建提供）
 */
const LOADERS = import.meta.glob<Dict>("../locales/*.json", { import: "default" });
const DICT: Partial<Record<LocaleCode, Dict>> = {};
const FALLBACK: LocaleCode = "zh-CN";

/** 載入指定語系字典（已載入則直接返回）；失敗時改載入 fallback 語系 */
export async function loadLocale(code: LocaleCode): Promise<void> {
  if (DICT[code]) return;
  try {
    const loader = LOADERS[`../locales/${code}.json`];
    if (!loader) throw new Error(`unknown locale ${code}`);
    DICT[code] = await loader();
  } catch (err) {
    if (code === FALLBACK) throw err;
    console.error(`[i18n] 載入語系 ${code} 失敗，改用 ${FALLBACK}`, err);
    await loadLocale(FALLBACK);
  }
}

/** 取目前可用的字典：優先目前語系，否則退回任何已載入的字典 */
function activeDicts(locale: LocaleCode): Dict[] {
  return [DICT[locale], DICT[FALLBACK], ...Object.values(DICT)].filter((d): d is Dict => !!d);
}

function detectBrowserLocale(): LocaleCode {
  try {
    const nav = (navigator?.language || "zh-CN").toLowerCase();
    if (nav.startsWith("zh-tw") || nav.startsWith("zh-hk") || nav.startsWith("zh-mo")) return "zh-TW";
    if (nav.startsWith("zh")) return "zh-CN";
    if (nav.startsWith("en")) return "en";
  } catch {
    /* ignore */
  }
  return "zh-CN";
}

interface I18nState {
  locale: LocaleCode;
  setLocale: (code: LocaleCode) => void;
}

export const useI18nStore = create<I18nState>()(
  persist(
    (set) => ({
      locale: detectBrowserLocale(),
      // 先載入字典再切換，避免切換瞬間出現未翻譯的 key
      setLocale: (code) => {
        void loadLocale(code).then(() => set({ locale: code }));
      },
    }),
    {
      name: "zwba-i18n",
      partialize: (s) => ({ locale: s.locale }),
    },
  ),
);

/** 依點路徑取出字典節點（找不到回傳 undefined） */
function resolve(dict: Dict, path: string): DictValue | undefined {
  let cur: DictValue | undefined = dict;
  for (const p of path.split(".")) {
    if (cur == null || typeof cur !== "object" || Array.isArray(cur)) return undefined;
    cur = cur[p];
  }
  return cur;
}

function _lookup(dict: Dict, path: string): string | undefined {
  const v = resolve(dict, path);
  return typeof v === "string" ? v : undefined;
}

/** 目前語系（React 元件用：語系切換時會觸發重新渲染，可作為 useMemo 依賴） */
export function useLocale(): LocaleCode {
  return useI18nStore((s) => s.locale);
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
  const locale = useI18nStore.getState().locale;
  let result: string | undefined;
  for (const dict of activeDicts(locale)) {
    result = _lookup(dict, key);
    if (result != null) break;
  }
  if (result == null) {
    // 找不到 key：若首參數為字串，視為 fallback 模板（例：t(`themes.${id}`, 預設名稱)）
    if (args.length > 0 && typeof args[0] === "string") {
      return format(args[0], args.slice(1));
    }
    if (import.meta.env.DEV) console.warn(`[i18n] Missing key: ${key} (locale: ${locale})`);
    return key;
  }
  // 注意：找到 key 時參數一律照順序代入 {0}、{1}…
  // （舊版曾有「首參數為字串就視為 fallback 略過」的慣例，會吃掉 formatTime 的小時等正常參數，已移除）
  return format(result, args);
}
