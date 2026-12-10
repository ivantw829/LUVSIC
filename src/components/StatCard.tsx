import { cn } from "@/lib/utils";
import Metric from "@/components/Metric";

interface StatCardProps {
  label: string;
  value: string | number;
  unit?: string;
  hint?: string;
  accent?: boolean;
  /** compact：三欄並排等窄卡片用較小字級 */
  size?: "default" | "compact";
  className?: string;
}

export default function StatCard({ label, value, unit, hint, accent, size = "default", className }: StatCardProps) {
  const compact = size === "compact";
  return (
    <div
      className={cn(
        "surface flex min-w-0 flex-col",
        compact ? "p-3.5" : "p-4 sm:p-5",
        accent && "border-amber/30 bg-amber/[0.06]",
        className,
      )}
    >
      {/* 窄卡片：標籤可換兩行並取消大寫字距，英文長標籤（Total duration）不會被截斷 */}
      <div
        className={cn(
          "label-eyebrow",
          compact ? "mb-2 line-clamp-2 normal-case leading-snug tracking-normal" : "mb-3 truncate",
        )}
      >
        {label}
      </div>
      <div className={cn("mt-auto", accent ? "text-amber-glow" : "text-cream")}>
        <Metric
          value={unit ? `${value}${unit}` : value}
          numClass={compact ? "text-2xl" : "text-3xl sm:text-4xl"}
          unitClass={compact ? "text-[11px]" : "text-xs"}
          className={typeof value === "string" && !/\d/.test(value) ? (compact ? "text-xl" : "text-2xl") : undefined}
        />
      </div>
      {hint && <p className="mt-2 text-xs text-muted">{hint}</p>}
    </div>
  );
}
