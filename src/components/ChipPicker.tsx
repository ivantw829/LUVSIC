import { Check, X } from "lucide-react";
import { t } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** 可複選的 chip 清單（形式、道具、對象、行為共用）；給 onRemove 時每個 chip 會多一顆移除鈕 */
export default function ChipPicker({
  items,
  selected,
  onToggle,
  onRemove,
  removeLabel,
  chipClassName,
  className = "mb-2.5",
}: {
  items: string[];
  selected: string[];
  onToggle: (v: string) => void;
  onRemove?: (v: string) => void;
  /** 移除鈕的無障礙標籤，收到選項名稱 */
  removeLabel?: (v: string) => string;
  chipClassName?: string;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {items.map((item) => {
        const on = selected.includes(item);
        const chip = (
          <button
            key={item}
            onClick={() => onToggle(item)}
            aria-pressed={on}
            className={cn("chip", chipClassName, on && "chip-active", onRemove && "pr-7")}
          >
            {on && <Check size={14} />}
            {item}
          </button>
        );
        if (!onRemove) return chip;
        const label = removeLabel ? removeLabel(item) : `${t("common.delete")} ${item}`;
        return (
          <div key={item} className="relative">
            {chip}
            <button
              onClick={() => onRemove(item)}
              className="absolute right-1 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full text-muted transition-colors hover:bg-red-500/20 hover:text-red-300"
              title={label}
              aria-label={label}
            >
              <X size={11} />
            </button>
          </div>
        );
      })}
    </div>
  );
}

export function AddInline({
  value,
  onChange,
  onAdd,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  onAdd: () => void;
  placeholder: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") onAdd();
        }}
        placeholder={placeholder}
        className="field-input flex-1 py-2"
      />
      <button
        onClick={onAdd}
        disabled={!value.trim()}
        className="btn shrink-0 border border-line px-3.5 py-2 text-xs text-mist hover:border-amber/40 hover:text-amber-glow"
      >
        {t("record.add")}
      </button>
    </div>
  );
}
