import { useEffect, useState } from "react";
import { Play, Sparkles } from "lucide-react";
import type { RecordKind } from "@/types";
import { useRecordStore } from "@/store/useRecordStore";
import { useUIStore, getLastTimerSelection } from "@/store/useUIStore";
import { toast } from "@/store/useToastStore";
import { cn } from "@/lib/utils";
import { t } from "@/lib/i18n";
import Sheet from "@/components/Sheet";
import KindSwitch from "@/components/KindSwitch";
import ChipPicker, { AddInline } from "@/components/ChipPicker";

export default function TimerStartSheet() {
  const open = useUIStore((s) => s.showTimerStart);
  const startTimerWithSelection = useUIStore((s) => s.startTimerWithSelection);
  const closeTimerStart = useUIStore((s) => s.closeTimerStart);

  const forms = useRecordStore((s) => s.settings.forms);
  const tools = useRecordStore((s) => s.settings.tools);
  const partners = useRecordStore((s) => s.settings.partners);
  const acts = useRecordStore((s) => s.settings.acts);
  const presets = useRecordStore((s) => s.settings.presets);
  const addPartner = useRecordStore((s) => s.addPartner);
  const removePartner = useRecordStore((s) => s.removePartner);
  const removeForm = useRecordStore((s) => s.removeForm);
  const removeTool = useRecordStore((s) => s.removeTool);
  const removeAct = useRecordStore((s) => s.removeAct);

  const [kind, setKind] = useState<RecordKind>("solo");
  const [selectedForms, setSelectedForms] = useState<string[]>([]);
  // 道具兩種類型共用選項庫，但選擇分開記：切換類型時不會把另一邊的道具帶過來
  const [toolsByKind, setToolsByKind] = useState<Record<RecordKind, string[]>>({ solo: [], partner: [] });
  const [selectedPartners, setSelectedPartners] = useState<string[]>([]);
  const [selectedActs, setSelectedActs] = useState<string[]>([]);
  const [newPartner, setNewPartner] = useState("");

  // 只在開啟時預填上次使用的類型與選項（過濾掉已被刪除的選項），可直接確認或微調後開始。
  // 不依賴選項庫：在這裡新增對象時不應把已做的選擇重設回上次的內容。
  useEffect(() => {
    if (!open) return;
    const { settings } = useRecordStore.getState();
    const last = getLastTimerSelection();
    setKind(last.kind);
    setSelectedForms(last.forms.filter((f) => settings.forms.includes(f)));
    const lastTools = last.tools.filter((tool) => settings.tools.includes(tool));
    setToolsByKind({ solo: [], partner: [], [last.kind]: lastTools });
    setSelectedPartners(last.partners.filter((p) => settings.partners.includes(p)));
    setSelectedActs(last.acts.filter((a) => settings.acts.includes(a)));
    setNewPartner("");
  }, [open]);

  const selectedTools = toolsByKind[kind];
  const setSelectedTools: React.Dispatch<React.SetStateAction<string[]>> = (next) =>
    setToolsByKind((cur) => ({
      ...cur,
      [kind]: typeof next === "function" ? next(cur[kind]) : next,
    }));

  const toggle = (setter: React.Dispatch<React.SetStateAction<string[]>>) => (v: string) =>
    setter((cur) => (cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v]));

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

  const handleAddPartner = () => {
    const trimmed = newPartner.trim();
    if (!trimmed) return;
    addPartner(trimmed);
    setSelectedPartners((prev) => (prev.includes(trimmed) ? prev : [...prev, trimmed]));
    setNewPartner("");
  };

  const handleRemovePartner = (p: string) => {
    removePartner(p);
    setSelectedPartners((cur) => cur.filter((x) => x !== p));
    toast(t("record.partnerRemoved", p), "success");
  };

  const handleRemoveForm = (f: string) => {
    removeForm(f);
    setSelectedForms((cur) => cur.filter((x) => x !== f));
    toast(t("record.formRemoved", f), "success");
  };

  // 道具兩種類型共用選項庫，移除時兩邊的選擇都要拿掉
  const handleRemoveTool = (tool: string) => {
    removeTool(tool);
    setToolsByKind((cur) => ({
      solo: cur.solo.filter((x) => x !== tool),
      partner: cur.partner.filter((x) => x !== tool),
    }));
    toast(t("record.toolRemoved", tool), "success");
  };

  const handleRemoveAct = (a: string) => {
    removeAct(a);
    setSelectedActs((cur) => cur.filter((x) => x !== a));
    toast(t("record.actRemoved", a), "success");
  };

  const isPartner = kind === "partner";
  // 自慰需至少選一項形式或道具；親熱紀錄的對象與行為皆為選填，可直接開始
  const canStart = isPartner || selectedForms.length > 0 || selectedTools.length > 0;

  const handleStart = () => {
    if (!canStart) {
      toast(t("timerStart.needAtLeastOne"), "warn");
      return;
    }
    startTimerWithSelection(
      isPartner
        ? { kind, forms: [], tools: selectedTools, partners: selectedPartners, acts: selectedActs }
        : { kind, forms: selectedForms, tools: selectedTools, partners: [], acts: [] },
    );
    toast(t("timerStart.started"), "success");
  };

  return (
    <Sheet
      open={open}
      onClose={closeTimerStart}
      title={t("timerStart.title")}
      description={isPartner ? t("timerStart.descPartner") : t("timerStart.desc")}
      footer={
        <button onClick={handleStart} disabled={!canStart} className="btn-primary w-full text-base">
          <Play size={18} fill="currentColor" />
          {t("timerStart.start")}
        </button>
      }
    >
      <KindSwitch value={kind} onChange={setKind} className="mb-5" />

      {isPartner ? (
        <>
          <ChipGroup
            label={t("timerStart.partners")}
            items={partners}
            selected={selectedPartners}
            onToggle={toggle(setSelectedPartners)}
            onRemove={handleRemovePartner}
            removeLabel={(p) => t("record.removePartner", p)}
            empty={t("record.partnersEmpty")}
            footer={
              <AddInline
                value={newPartner}
                onChange={setNewPartner}
                onAdd={handleAddPartner}
                placeholder={t("record.addPartner")}
              />
            }
          />
          <ChipGroup
            label={t("timerStart.acts")}
            items={acts}
            selected={selectedActs}
            onToggle={toggle(setSelectedActs)}
            onRemove={handleRemoveAct}
            removeLabel={(a) => t("record.removeAct", a)}
          />
          <ChipGroup
            label={t("timerStart.tools")}
            items={tools}
            selected={selectedTools}
            onToggle={toggle(setSelectedTools)}
            onRemove={handleRemoveTool}
            removeLabel={(tool) => t("record.removeTool", tool)}
          />
          <p className="mb-1 text-xs text-muted">{t("timerStart.partnerOptional")}</p>
        </>
      ) : (
        <>
          {/* 預設 */}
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

          <ChipGroup
            label={t("timerStart.forms")}
            items={forms}
            selected={selectedForms}
            onToggle={toggle(setSelectedForms)}
            onRemove={handleRemoveForm}
            removeLabel={(f) => t("record.removeForm", f)}
          />
          <ChipGroup
            label={t("timerStart.tools")}
            items={tools}
            selected={selectedTools}
            onToggle={toggle(setSelectedTools)}
            onRemove={handleRemoveTool}
            removeLabel={(tool) => t("record.removeTool", tool)}
          />

          {!canStart && <p className="mb-1 text-xs text-muted">{t("timerStart.needAtLeastOne")}</p>}
        </>
      )}
    </Sheet>
  );
}

function ChipGroup({
  label,
  items,
  selected,
  onToggle,
  onRemove,
  removeLabel,
  empty,
  footer,
}: {
  label: string;
  items: string[];
  selected: string[];
  onToggle: (v: string) => void;
  onRemove?: (v: string) => void;
  removeLabel?: (v: string) => string;
  /** 選項庫為空時的說明 */
  empty?: string;
  footer?: React.ReactNode;
}) {
  return (
    <div className="mb-5">
      <p className="label-eyebrow mb-2.5">{label}</p>
      {items.length === 0 && empty && <p className="mb-2.5 text-xs text-muted">{empty}</p>}
      {items.length > 0 && (
        <ChipPicker
          items={items}
          selected={selected}
          onToggle={onToggle}
          onRemove={onRemove}
          removeLabel={removeLabel}
          chipClassName="py-2"
          className={footer ? "mb-2.5" : ""}
        />
      )}
      {footer}
    </div>
  );
}
