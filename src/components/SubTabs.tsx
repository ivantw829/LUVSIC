import { cn } from "@/lib/utils";

interface SubTabDef {
  key: string;
  label: string;
}

interface SubTabsProps {
  value: string;
  onChange: (key: string) => void;
  tabs: SubTabDef[];
}

/** 通用子 Tab 切换器（分段控制），用于页面内部多板块切换；捲動時吸附於頂部 */
export default function SubTabs({ value, onChange, tabs }: SubTabsProps) {
  const select = (key: string) => {
    if (key === value) return;
    onChange(key);
    // 切換分頁後回到頂部，避免停在上一頁的捲動位置
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="pt-safe sticky top-0 z-20 -mx-4 mb-6 border-b border-line/50 bg-ink-950/85 px-4 backdrop-blur-md">
      <div
        role="tablist"
        className="my-2.5 flex rounded-full border border-line/70 bg-ink-900/80 p-1"
        onKeyDown={(e) => {
          if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
          const i = tabs.findIndex((tab) => tab.key === value);
          const next = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
          select(next.key);
          (e.currentTarget.querySelector(`[data-key="${next.key}"]`) as HTMLElement | null)?.focus();
        }}
      >
        {tabs.map((tab) => {
          const active = value === tab.key;
          return (
            <button
              key={tab.key}
              data-key={tab.key}
              role="tab"
              aria-selected={active}
              tabIndex={active ? 0 : -1}
              onClick={() => select(tab.key)}
              className={cn(
                "flex-1 rounded-full px-3 py-2 text-sm font-medium transition-all duration-200",
                active
                  ? "bg-amber/15 text-amber-glow shadow-[inset_0_0_0_1px_rgb(var(--accent)/0.35)]"
                  : "text-muted hover:text-mist",
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
