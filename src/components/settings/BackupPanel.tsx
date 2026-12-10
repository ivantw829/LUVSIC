import { useRef, useState } from "react";
import { FileSpreadsheet, FileJson, Upload, Trash2, ChevronRight, HardDrive } from "lucide-react";
import { useRecordStore } from "@/store/useRecordStore";
import { toast } from "@/store/useToastStore";
import { exportRecordsXls } from "@/lib/exportExcel";
import { exportBackupJson, importBackupFile } from "@/lib/backup";
import { t } from "@/store/useI18nStore";
import ConfirmDialog from "@/components/ConfirmDialog";

/** 資料備份：匯出 Excel / JSON、匯入 JSON，以及清空全部記錄 */
export default function BackupPanel() {
  const records = useRecordStore((s) => s.records);
  const clearAll = useRecordStore((s) => s.clearAll);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const handleExportXls = async () => {
    if (records.length === 0) {
      toast(t("settings.dataExport.noRecordsToExport"), "warn");
      return;
    }
    try {
      await exportRecordsXls(records);
      toast(t("settings.dataExport.exportSuccess"), "success");
    } catch {
      toast(t("settings.dataExport.exportFailed"), "warn");
    }
  };
  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) void importBackupFile(file);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-start gap-3 rounded-2xl border border-line bg-ink-850/70 p-4">
        <HardDrive size={18} className="mt-0.5 shrink-0 text-amber-glow" />
        <div className="min-w-0">
          <p className="text-sm text-cream">{t("settings.dataExport.exportableCount", records.length)}</p>
          <p className="mt-1 text-xs leading-relaxed text-muted">{t("insights.localOnlyWarning")}</p>
        </div>
      </div>

      <div>
        <p className="label-eyebrow mb-2 px-1">{t("settings.dataExport.exportSection")}</p>
        <div className="divide-y divide-line/50 overflow-hidden rounded-2xl border border-line bg-ink-850/60">
          <ActionRow icon={<FileJson size={17} />} label={t("settings.dataExport.exportJson")} desc={t("settings.dataExport.exportJsonDesc")} onClick={() => void exportBackupJson(records)} />
          <ActionRow icon={<FileSpreadsheet size={17} />} label={t("settings.dataExport.exportExcel")} desc={t("settings.dataExport.exportExcelDesc")} onClick={handleExportXls} />
          <ActionRow icon={<Upload size={17} />} label={t("settings.dataExport.importJson")} desc={t("settings.dataExport.importJsonDesc")} onClick={() => fileInputRef.current?.click()} />
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          onChange={handleImportJson}
          className="hidden"
        />
      </div>

      <div>
        <p className="label-eyebrow mb-2 px-1 text-red-300/80">{t("settings.dataExport.dangerZone")}</p>
        <button
          onClick={() => setConfirmClear(true)}
          disabled={records.length === 0}
          className="btn-danger w-full justify-start rounded-2xl px-4 py-3.5 disabled:opacity-40"
        >
          <Trash2 size={16} />
          <span className="flex-1 text-left">{t("settings.dataExport.clear")}</span>
        </button>
      </div>

      <ConfirmDialog
        open={confirmClear}
        danger
        title={t("insights.clearAllConfirm")}
        message={t("insights.clearAllWarning")}
        confirmText={t("insights.confirmClear")}
        onConfirm={() => {
          clearAll();
          setConfirmClear(false);
          toast(t("settings.dataExport.cleared"), "warn");
        }}
        onCancel={() => setConfirmClear(false)}
      />
    </div>
  );
}

function ActionRow({
  icon,
  label,
  desc,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  desc: string;
  onClick: () => void;
}) {
  return (
    <button onClick={onClick} className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-ink-800/60">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-ink-800 text-mist">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm text-cream">{label}</span>
        <span className="block truncate text-xs text-muted">{desc}</span>
      </span>
      <ChevronRight size={16} className="shrink-0 text-muted" />
    </button>
  );
}
