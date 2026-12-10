import type { DayCount } from "@/lib/stats";
import { isSameDay, weekdayShort } from "@/lib/date";
import { cn } from "@/lib/utils";
import { t } from "@/store/useI18nStore";

interface WeekBarsProps {
  data: DayCount[]; // 长度 7
  now?: Date;
}

export default function WeekBars({ data, now = new Date() }: WeekBarsProps) {
  const max = Math.max(1, ...data.map((d) => d.count));

  return (
    <div className="flex items-end justify-between gap-2 px-1 pt-2" role="list">
      {data.map((d, i) => {
        const isToday = isSameDay(d.day, now);
        const heightPct = (d.count / max) * 100;
        return (
          <div
            key={i}
            role="listitem"
            aria-label={`${weekdayShort(d.day)} ${t("overview.dayTooltip", d.count)}`}
            className="flex flex-1 flex-col items-center gap-1.5"
          >
            <span
              className={cn(
                "h-4 font-mono text-[11px] leading-4",
                d.count === 0 ? "text-transparent" : isToday ? "text-amber-glow" : "text-muted",
              )}
            >
              {d.count}
            </span>
            <div className="flex h-20 w-full items-end justify-center">
              <div
                className={cn(
                  "w-full max-w-[28px] rounded-md transition-all duration-500",
                  d.count === 0 ? "bg-ink-700/60" : isToday ? "bg-amber shadow-glow" : "bg-amber/35",
                )}
                style={{ height: d.count > 0 ? `${Math.max(10, heightPct)}%` : "4px" }}
                title={t("overview.dayTooltip", d.count)}
              />
            </div>
            <span
              className={cn(
                "flex h-6 w-6 items-center justify-center rounded-full text-xs",
                isToday ? "bg-amber/15 font-medium text-amber-glow" : "text-muted",
              )}
            >
              {weekdayShort(d.day)}
            </span>
          </div>
        );
      })}
    </div>
  );
}
