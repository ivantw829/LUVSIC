import type { RecordEntry } from "@/types";
import { formatDateTime } from "./date";
import { saveFile } from "./saveFile";
import { t } from "@/lib/i18n";

/**
 * 導出記錄為可被 Excel / WPS 直接打開的 .xls（HTML Table）文件。
 * 不依賴任何第三方庫，體積小兼容性好。
 */
export async function exportRecordsXls(records: RecordEntry[]): Promise<void> {
  const rows: string[] = [];
  // 表頭
  rows.push(
    [
      t('settings.dataExport.excelHeaders.dateTime'),
      t('settings.dataExport.excelHeaders.kind'),
      t('settings.dataExport.excelHeaders.durationMinutes'),
      t('settings.dataExport.excelHeaders.orgasms'),
      t('settings.dataExport.excelHeaders.partners'),
      t('settings.dataExport.excelHeaders.acts'),
      t('settings.dataExport.excelHeaders.forms'),
      t('settings.dataExport.excelHeaders.tools'),
      t('settings.dataExport.excelHeaders.note'),
      t('settings.dataExport.excelHeaders.createdAt'),
    ].map(htmlCellEscape).join("</td><td>"),
  );

  for (const r of records) {
    rows.push(
      [
        formatDateTime(r.timestamp),
        r.kind === "partner" ? t("recordKind.partner") : t("recordKind.solo"),
        r.duration > 0 ? String(r.duration) : "",
        r.orgasms != null ? String(r.orgasms) : "",
        r.partners.join("、"),
        r.acts.join("、"),
        (r.forms ?? []).join("、"),
        (r.tools ?? []).join("、"),
        r.note ?? "",
        formatDateTime(r.createdAt),
      ]
        .map(htmlCellEscape)
        .join("</td><td>"),
    );
  }

  const body = rows.map((r) => `<tr><td>${r}</td></tr>`).join("");

  // Excel 能識別 HTML 為 xls，需要帶 <html xmlns:o...> 頭才不彈提示
  const html = `
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
<head>
<meta charset="utf-8" />
<!--[if gte mso 9]>
<xml>
<x:ExcelWorkbook>
<x:ExcelWorksheets><x:ExcelWorksheet><x:Name>記錄</x:Name><x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions></x:ExcelWorksheet></x:ExcelWorksheets>
</x:ExcelWorkbook>
</xml>
<![endif]-->
<style>
td { border: 1px solid #ccc; font-family: "Microsoft YaHei", sans-serif; padding: 4px 8px; }
tr:nth-child(1) td { background:#F5E6CE; font-weight:bold; }
</style>
</head>
<body>
<table border="1">${body}</table>
</body>
</html>`.trim();

  // BOM 讓 Excel 正確識別 UTF-8
  const content = "\uFEFF" + html;
  const date = new Date().toISOString().slice(0, 10);
  await saveFile({
    filename: `${t('app.name')}-${t('record.title')}-${date}.xls`,
    content,
    mimeType: "application/vnd.ms-excel;charset=utf-8",
  });
}

function htmlCellEscape(s: string | number): string {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
