import { LayoutDashboard, NotebookPen, UserCircle } from "lucide-react";
import { useUIStore } from "@/store/useUIStore";
import { t } from "@/store/useI18nStore";
import type { ViewKey } from "@/types";
import { cn } from "@/lib/utils";

const ITEMS: { key: ViewKey; labelKey: string; icon: typeof LayoutDashboard }[] = [
  { key: "overview", labelKey: "bottomNav.overview", icon: LayoutDashboard },
  { key: "record", labelKey: "bottomNav.record", icon: NotebookPen },
  { key: "profile", labelKey: "bottomNav.profile", icon: UserCircle },
];

export default function BottomNav() {
  const view = useUIStore((s) => s.view);
  const setView = useUIStore((s) => s.setView);
  const timerRunning = useUIStore((s) => s.timer.running);

  return (
    <nav
      className="sticky bottom-0 z-30 border-t border-line/60 bg-ink-950/90 backdrop-blur-md"
      aria-label={t("bottomNav.label")}
    >
      <div className="mx-auto flex max-w-2xl items-stretch justify-around px-2 pb-safe">
        {ITEMS.map(({ key, labelKey, icon: Icon }) => {
          const active = view === key;
          return (
            <button
              key={key}
              onClick={() => {
                if (active) window.scrollTo({ top: 0, behavior: "smooth" });
                else {
                  setView(key);
                  window.scrollTo({ top: 0 });
                }
              }}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group flex flex-1 flex-col items-center gap-1 pb-2.5 pt-2 text-[11px] font-medium transition-colors",
                active ? "text-amber-glow" : "text-muted hover:text-mist",
              )}
            >
              <span
                className={cn(
                  "relative flex h-8 w-14 items-center justify-center rounded-full transition-all duration-300",
                  active ? "bg-amber/15" : "group-active:bg-ink-800",
                )}
              >
                <Icon size={20} strokeWidth={active ? 2 : 1.6} />
                {/* 計時中：在「記錄」分頁顯示紅點提示 */}
                {key === "record" && timerRunning && (
                  <span className="absolute right-3 top-1 h-2 w-2 rounded-full bg-red-400 ring-2 ring-ink-950" />
                )}
              </span>
              <span>{t(labelKey)}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
