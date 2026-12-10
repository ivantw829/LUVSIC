import { Globe, Palette, Timer } from "lucide-react";
import { useRecordStore } from "@/store/useRecordStore";
import { useThemeStore, THEMES } from "@/store/useThemeStore";
import { useI18nStore, LOCALES } from "@/store/useI18nStore";
import { cn } from "@/lib/utils";
import { t } from "@/store/useI18nStore";
import OverlayTimerCard from "@/components/settings/OverlayTimerCard";

/** 外觀與偏好：主題色、浮動計時按鈕、顯示語言 */
export default function AppearancePanel() {
  const themeId = useThemeStore((s) => s.themeId);
  const setTheme = useThemeStore((s) => s.setTheme);
  const customColor = useThemeStore((s) => s.customColor);
  const setCustomColor = useThemeStore((s) => s.setCustomColor);
  const showFloatingTimer = useRecordStore((s) => s.settings.showFloatingTimer);
  const setShowFloatingTimer = useRecordStore((s) => s.setShowFloatingTimer);
  const locale = useI18nStore((s) => s.locale);
  const setLocale = useI18nStore((s) => s.setLocale);

  return (
    <div className="space-y-4">
      {/* 主题 */}
      <section>
        <div className="mb-2.5 label-eyebrow flex items-center gap-1.5">
          <Palette size={12} /> {t("profile.themeColor")}
        </div>
        <div className="rounded-xl border border-line bg-ink-900/60 p-4">
          <div className="flex flex-wrap gap-2">
            {THEMES.map((theme) => {
              const active = themeId === theme.id;
              return (
                <button
                  key={theme.id}
                  onClick={() => setTheme(theme.id)}
                  className={cn(
                    "flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-all",
                    active ? "border-amber/60 bg-amber/10 text-amber-glow"
                           : "border-line text-muted hover:border-amber/40 hover:text-mist",
                  )}
                >
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: theme.swatch }} />
                  {t(`themes.${theme.id}`, theme.name)}
                </button>
              );
            })}
            <button
              onClick={() => setTheme("custom")}
              className={cn(
                "flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-all",
                themeId === "custom"
                  ? "border-amber/60 bg-amber/10 text-amber-glow"
                  : "border-line text-muted hover:border-amber/40 hover:text-mist",
              )}
            >
              <span className="h-3 w-3 rounded-full ring-1 ring-white/30" style={{ backgroundColor: customColor }} />
              {t("profile.customColor")}
            </button>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <label
              className="relative h-8 w-8 shrink-0 cursor-pointer overflow-hidden rounded-full ring-1 ring-line"
              style={{ backgroundColor: customColor }}
            >
              <input
                type="color"
                value={customColor}
                onChange={(e) => setCustomColor(e.target.value)}
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
              />
            </label>
            <input
              type="text"
              value={customColor}
              onChange={(e) => {
                let v = e.target.value.trim();
                if (v && !v.startsWith("#")) v = "#" + v;
                if (/^#?[0-9a-fA-F]{0,6}$/.test(v.replace("#", ""))) setCustomColor(v);
              }}
              maxLength={7}
              placeholder="#E8A87C"
              className="w-24 rounded-lg border border-line bg-ink-800 px-2.5 py-1.5 font-mono text-xs text-amber-glow outline-none focus:border-amber/50"
            />
            <span className="text-[11px] text-muted">{t("profile.customColorPlaceholder")}</span>
          </div>
        </div>
      </section>

      {/* 浮动计时开关 */}
      <section>
        <div className="rounded-xl border border-line bg-ink-900/60 p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-ink-800 text-mist">
                <Timer size={18} />
              </span>
              <div className="min-w-0">
                <div className="text-sm font-medium text-cream">{t("profile.floatingTimer")}</div>
                <div className="mt-0.5 text-xs text-muted">{t("profile.floatingTimerDesc")}</div>
              </div>
            </div>
            <button
              onClick={() => setShowFloatingTimer(!showFloatingTimer)}
              role="switch"
              aria-checked={showFloatingTimer}
              className={cn(
                "relative h-7 w-12 shrink-0 appearance-none rounded-full border-0 p-0 transition-colors",
                showFloatingTimer ? "bg-amber" : "bg-ink-700",
              )}
            >
              <span className={cn(
                "absolute left-0.5 top-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform",
                showFloatingTimer ? "translate-x-5" : "translate-x-0",
              )} />
            </button>
          </div>
        </div>
      </section>

      {/* 全局悬浮窗（应用外显示计时胶囊，仅原生） */}
      <OverlayTimerCard />

      {/* 语言 */}
      <section>
        <div className="rounded-xl border border-line bg-ink-900/60 p-4">
          <div className="mb-3 flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-ink-800 text-mist">
              <Globe size={18} />
            </span>
            <div className="flex-1">
              <div className="text-sm font-medium text-cream">{t("settings.language.label")}</div>
              <div className="mt-0.5 text-xs text-muted">{t("settings.language.desc")}</div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {LOCALES.map((opt) => {
              const selected = locale === opt.code;
              return (
                <button
                  key={opt.code}
                  onClick={() => setLocale(opt.code)}
                  className={cn(
                    "flex flex-col items-center gap-1 rounded-lg border px-2 py-3 text-center transition-all",
                    selected
                      ? "border-amber/60 bg-amber/10 text-amber-glow"
                      : "border-line bg-ink-800/40 text-mist hover:border-amber/30 hover:text-cream",
                  )}
                >
                  <span className="text-base font-semibold">{opt.nativeName}</span>
                  <span className="text-[10px] text-muted/80">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
