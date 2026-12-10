import { cn } from "@/lib/utils";

interface MetricProps {
  /** 已格式化的數值字串，例如「26小時30分」「12時11分」「39」 */
  value: string | number;
  /** 數字部分的字級 class */
  numClass?: string;
  /** 單位部分的字級 class */
  unitClass?: string;
  className?: string;
}

/**
 * 把「數字＋單位」字串拆成段落渲染：數字放大、單位縮小。
 * 每一段（如「26小時」）不可斷開，空間不足時只會在段與段之間換行，
 * 避免窄卡片中出現「2 / 6 / 小 / 時」的逐字直排。
 */
export default function Metric({
  value,
  numClass = "text-3xl",
  unitClass = "text-xs",
  className,
}: MetricProps) {
  const text = String(value);
  const tokens = [...text.matchAll(/(\d+(?:[.:]\d+)*)(\D*)/g)];
  // 沒有數字（例如「無」「剛剛」「—」）：整段用較小字級顯示
  if (tokens.length === 0) {
    return <span className={cn("font-medium leading-none", className)}>{text}</span>;
  }
  const lead = text.slice(0, tokens[0].index ?? 0);
  return (
    <span className={cn("inline-flex flex-wrap items-baseline gap-x-1 gap-y-1 leading-none", className)}>
      {lead && <span className={cn("whitespace-nowrap text-muted", unitClass)}>{lead}</span>}
      {tokens.map((m, i) => (
        <span key={i} className="inline-flex items-baseline whitespace-nowrap">
          <span className={cn("stat-number font-medium", numClass)}>{m[1]}</span>
          {m[2].trim() && <span className={cn("ml-0.5 opacity-70", unitClass)}>{m[2].trim()}</span>}
        </span>
      ))}
    </span>
  );
}
