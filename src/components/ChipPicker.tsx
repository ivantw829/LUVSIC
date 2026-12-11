import { useEffect, useState } from "react";
import { Check, Pencil, X } from "lucide-react";
import { t } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/**
 * 可複選的 chip 清單（形式、道具、對象、行為共用）。
 * 給 onRemove 時，清單尾端會多一顆「編輯」鈕；平常不顯示移除鈕，避免誤觸，
 * 按下「編輯」後每個 chip 才出現移除鈕，按「完成」收起。
 */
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
  const [editing, setEditing] = useState(false);
  const canEdit = !!onRemove && items.length > 0;

  // 選項全部移除後自動離開編輯模式
  useEffect(() => {
    if (!canEdit) setEditing(false);
  }, [canEdit]);

  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {items.map((item) => {
        const on = selected.includes(item);
        if (!editing || !onRemove) {
          return (
            <button
              key={item}
              onClick={() => onToggle(item)}
              aria-pressed={on}
              className={cn("chip", chipClassName, on && "chip-active")}
            >
              {on && <Check size={14} />}
              {item}
            </button>
          );
        }
        const label = removeLabel ? removeLabel(item) : `${t("common.delete")} ${item}`;
        return (
          <button
            key={item}
            onClick={() => onRemove(item)}
            className={cn(
              "chip border-red-400/40 pr-2 text-red-200 hover:border-red-400/70 hover:bg-red-500/15",
              chipClassName,
            )}
            title={label}
            aria-label={label}
          >
            {item}
            <X size={13} className="text-red-300" />
          </button>
        );
      })}
      {canEdit && <EditToggle editing={editing} onChange={setEditing} className={chipClassName} />}
    </div>
  );
}

/** 「編輯／完成」切換鈕：進入編輯模式後才顯示移除鈕 */
export function EditToggle({
  editing,
  onChange,
  className,
}: {
  editing: boolean;
  onChange: (v: boolean) => void;
  className?: string;
}) {
  return (
    <button
      onClick={() => onChange(!editing)}
      aria-pressed={editing}
      className={cn(
        "chip border-dashed text-muted hover:text-mist",
        editing && "border-solid border-amber/50 text-amber-glow hover:text-amber-glow",
        className,
      )}
    >
      {editing ? <Check size={13} /> : <Pencil size={13} />}
      {editing ? t("common.done") : t("common.edit")}
    </button>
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
