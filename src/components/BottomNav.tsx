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

  return (
    <nav className="sticky bottom-0 z-30 mt-8 border-t border-line/70 bg-ink-950/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-2xl items-stretch justify-around px-2 pb-[env(safe-area-inset-bottom)]">
        {ITEMS.map(({ key, labelKey, icon: Icon }) => {
          const active = view === key;
          return (
            <button
              key={key}
              onClick={() => setView(key)}
              className={cn(
                "relative flex flex-1 flex-col items-center gap-1 py-3 text-xs transition-colors",
                active ? "text-amber-glow" : "text-muted hover:text-mist",
              )}
            >
              {active && (
                <span className="absolute top-0 h-0.5 w-8 rounded-full bg-amber shadow-glow" />
              )}
              <div className="relative">
                <Icon size={20} strokeWidth={1.6} />
              </div>
              <span>{t(labelKey)}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
