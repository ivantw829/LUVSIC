// JSON 備份的匯出 / 匯入（設定面板與洞察頁共用，含提示訊息）
import type { RecordEntry } from "@/types";
import { useRecordStore } from "@/store/useRecordStore";
import { toast } from "@/store/useToastStore";
import { t } from "@/store/useI18nStore";
import { saveFile } from "@/lib/saveFile";

/** 匯出全部紀錄為 JSON 備份檔（無紀錄時僅提示） */
export async function exportBackupJson(records: RecordEntry[]): Promise<void> {
  if (records.length === 0) {
    toast(t("settings.dataExport.noRecordsToExport"), "warn");
    return;
  }
  const date = new Date().toISOString().slice(0, 10);
  try {
    await saveFile({
      filename: `zwba-backup-${date}.json`,
      content: JSON.stringify(records, null, 2),
      mimeType: "application/json",
    });
    toast(t("settings.dataExport.exportSuccess"), "success");
  } catch (err) {
    console.error(err);
    toast(t("settings.dataExport.exportFailed"), "warn");
  }
}

/**
 * 讀取 JSON 備份檔並取代現有紀錄。
 * 檔案格式錯誤，或內容沒有任何有效紀錄時，保留現有資料並提示。
 */
export async function importBackupFile(file: File): Promise<void> {
  try {
    const parsed: unknown = JSON.parse(await file.text());
    if (!Array.isArray(parsed)) throw new Error("invalid backup format");
    const count = useRecordStore.getState().importData(parsed);
    if (parsed.length > 0 && count === 0) throw new Error("no valid records");
    toast(t("settings.dataExport.importSuccess", count), "success");
  } catch {
    toast(t("settings.dataExport.invalidFileFormat"), "warn");
  }
}
