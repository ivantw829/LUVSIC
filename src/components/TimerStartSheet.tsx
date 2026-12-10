import { useEffect, useState } from "react";
import { Check, Play, Sparkles } from "lucide-react";
import { useRecordStore } from "@/store/useRecordStore";
import { useUIStore, getLastTimerSelection } from "@/store/useUIStore";
import { toast } from "@/store/useToastStore";
import { cn } from "@/lib/utils";
import { t } from "@/store/useI18nStore";
import Sheet from "@/components/Sheet";

export default function TimerStartSheet() {
  const open = useUIStore((s) => s.showTimerStart);
  const startTimerWithSelection = useUIStore((s) => s.startTimerWithSelection);
  const closeTimerStart = useUIStore((s) => s.closeTimerStart);

  const forms = useRecordStore((s) => s.settings.forms);
  const tools = useRecordStore((s) => s.settings.tools);
  const presets = useRecordStore((s) => s.settings.presets);

  const [selectedForms, setSelectedForms] = useState<string[]>([]);
  const [selectedTools, setSelectedTools] = useState<string[]>([]);

  useEffect(() => {
    if (open) {
      // 预填上次使用的形式/道具（过滤掉已被删除的选项），可直接确认或微调后开始
      const last = getLastTimerSelection();
      setSelectedForms(last.forms.filter((f) => forms.includes(f)));
      setSelectedTools(last.tools.filter((tool) => tools.includes(tool)));
    }
  }, [open, forms, tools]);

  const toggleForm = (f: string) =>
    setSelectedForms((cur) => (cur.includes(f) ? cur.filter((x) => x !== f) : [...cur, f]));

  const toggleTool = (tool: string) =>
    setSelectedTools((cur) => (cur.includes(tool) ? cur.filter((x) => x !== tool) : [...cur, tool]));

  /** 套用預設：直接以該組合取代目前選擇（再點一次同一組合即可確認） */
  const applyPreset = (id: string) => {
    const p = presets.find((p) => p.id === id);
    if (!p) return;
    setSelectedForms(p.forms.filter((f) => forms.includes(f)));
    setSelectedTools(p.tools.filter((tool) => tools.includes(tool)));
  };

  const isPresetActive = (formsOfPreset: string[], toolsOfPreset: string[]) =>
    formsOfPreset.length === selectedForms.length &&
    toolsOfPreset.length === selectedTools.length &&
    formsOfPreset.every((f) => selectedForms.includes(f)) &&
    toolsOfPreset.every((tool) => selectedTools.includes(tool));

  const canStart = selectedForms.length > 0 || selectedTools.length > 0;

  const handleStart = () => {
    if (!canStart) {
      toast(t("timerStart.needAtLeastOne"), "warn");
      return;
    }
    startTimerWithSelection(selectedForms, selectedTools);
    toast(t("timerStart.started"), "success");
  };

  return (
    <Sheet
      open={open}
      onClose={closeTimerStart}
      title={t("timerStart.title")}
      description={t("timerStart.desc")}
      footer={
        <button onClick={handleStart} disabled={!canStart} className="btn-primary w-full text-base">
          <Play size={18} fill="currentColor" />
          {t("timerStart.start")}
        </button>
      }
    >
      {/* 预设 */}
      {presets.length > 0 && (
        <div className="mb-5">
          <p className="label-eyebrow mb-2.5">{t("timerStart.quickCombo")}</p>
          <div className="flex flex-wrap gap-2">
            {presets.map((p) => {
              const active = isPresetActive(p.forms, p.tools);
              return (
                <button
                  key={p.id}
                  onClick={() => applyPreset(p.id)}
                  aria-pressed={active}
                  className={cn(
                    "flex items-center gap-1.5 rounded-full border px-3 py-2 text-sm transition-colors",
                    active
                      ? "border-amber bg-amber/20 text-amber-glow"
                      : "border-amber/30 bg-amber/[0.06] text-amber-glow/90 hover:bg-amber/[0.14]",
                  )}
                >
                  <Sparkles size={13} />
                  {p.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <ChipGroup label={t("timerStart.forms")} items={forms} selected={selectedForms} onToggle={toggleForm} />
      <ChipGroup label={t("timerStart.tools")} items={tools} selected={selectedTools} onToggle={toggleTool} />

      {!canStart && <p className="mb-1 text-xs text-muted">{t("timerStart.needAtLeastOne")}</p>}
    </Sheet>
  );
}

function ChipGroup({
  label,
  items,
  selected,
  onToggle,
}: {
  label: string;
  items: string[];
  selected: string[];
  onToggle: (v: string) => void;
}) {
  return (
    <div className="mb-5">
      <p className="label-eyebrow mb-2.5">{label}</p>
      <div className="flex flex-wrap gap-2">
        {items.map((item) => {
          const on = selected.includes(item);
          return (
            <button
              key={item}
              onClick={() => onToggle(item)}
              aria-pressed={on}
              className={cn("chip py-2", on && "chip-active")}
            >
              {on && <Check size={14} />}
              {item}
            </button>
          );
        })}
      </div>
    </div>
  );
}
