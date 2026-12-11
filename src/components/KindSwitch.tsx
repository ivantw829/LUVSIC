import { User, Users } from "lucide-react";
import type { RecordKind } from "@/types";
import { t } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const KINDS: { key: RecordKind; icon: typeof User }[] = [
  { key: "solo", icon: User },
  { key: "partner", icon: Users },
];

/** 紀錄類型切換：自慰（一個人）／親熱（做愛） */
export default function KindSwitch({
  value,
  onChange,
  className,
}: {
  value: RecordKind;
  onChange: (k: RecordKind) => void;
  className?: string;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={t("recordKind.label")}
      className={cn("grid grid-cols-2 gap-1 rounded-2xl border border-line bg-ink-900/60 p-1", className)}
    >
      {KINDS.map(({ key, icon: Icon }) => {
        const on = value === key;
        return (
          <button
            key={key}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(key)}
            className={cn(
              "flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-sm transition-colors",
              on
                ? key === "partner"
                  ? "bg-rose-400/15 text-rose-100 ring-1 ring-rose-300/40"
                  : "bg-amber/15 text-amber-glow ring-1 ring-amber/40"
                : "text-muted hover:text-mist",
            )}
          >
            <Icon size={15} aria-hidden />
            {t(`recordKind.${key}`)}
          </button>
        );
      })}
    </div>
  );
}
