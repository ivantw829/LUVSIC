import type { RecordKind } from "@/types";
import { t } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export type KindFilterValue = "all" | RecordKind;

const OPTIONS: KindFilterValue[] = ["all", "solo", "partner"];

/** 依紀錄類型篩選：全部／自慰／多人（歷史與洞察頁共用） */
export default function KindFilter({
  value,
  onChange,
  className,
}: {
  value: KindFilterValue;
  onChange: (v: KindFilterValue) => void;
  className?: string;
}) {
  return (
    <div role="radiogroup" aria-label={t("recordKind.filter")} className={cn("flex flex-wrap gap-1.5", className)}>
      {OPTIONS.map((key) => {
        const on = value === key;
        return (
          <button
            key={key}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(key)}
            className={cn(
              "chip px-3 py-1 text-xs",
              on && (key === "partner" ? "border-rose-300/60 bg-rose-400/15 text-rose-100" : "chip-active"),
            )}
          >
            {t(`recordKind.${key}`)}
          </button>
        );
      })}
    </div>
  );
}
