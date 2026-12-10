import { Check } from "lucide-react";
import { t } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** 可複選的 chip 清單（形式、道具、對象、行為共用） */
export default function ChipPicker({
  items,
  selected,
  onToggle,
}: {
  items: string[];
  selected: string[];
  onToggle: (v: string) => void;
}) {
  return (
    <div className="mb-2.5 flex flex-wrap gap-2">
      {items.map((item) => {
        const on = selected.includes(item);
        return (
          <button
            key={item}
            onClick={() => onToggle(item)}
            aria-pressed={on}
            className={cn("chip", on && "chip-active")}
          >
            {on && <Check size={14} />}
            {item}
          </button>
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
