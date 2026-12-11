import { useEffect, useState } from "react";
import { useUIStore } from "@/store/useUIStore";
import { useRecordStore } from "@/store/useRecordStore";
import { toast } from "@/store/useToastStore";
import { t } from "@/lib/i18n";
import RecordDetailSheet from "@/components/RecordDetailSheet";
import ConfirmDialog from "@/components/ConfirmDialog";
import type { RecordEntry } from "@/types";

/**
 * 全局記錄詳情 Provider：
 * - 讀取 detailRecordId 顯示詳情彈窗
 * - 詳情裡的"編輯"跳到記錄頁編輯
 * - 詳情裡的"刪除"先確認，確認後刪除並彈 5 秒撤銷
 */
export default function RecordDetailProvider() {
  const detailId = useUIStore((s) => s.detailRecordId);
  const closeDetail = useUIStore((s) => s.closeDetail);
  const goRecord = useUIStore((s) => s.goRecord);

  const records = useRecordStore((s) => s.records);
  const deleteRecord = useRecordStore((s) => s.deleteRecord);
  const restoreRecord = useRecordStore((s) => s.restoreRecord);

  const [confirmOpen, setConfirmOpen] = useState(false);

  const record: RecordEntry | null = detailId
    ? records.find((r) => r.id === detailId) ?? null
    : null;

  // 若記錄已被刪除/不存在，自動關閉詳情
  useEffect(() => {
    if (detailId && !record) closeDetail();
  }, [detailId, record, closeDetail]);

  const handleEdit = () => {
    if (detailId) goRecord(detailId);
    closeDetail();
  };

  const handleAskDelete = () => {
    setConfirmOpen(true);
  };

  const handleConfirmDelete = () => {
    if (!record) {
      setConfirmOpen(false);
      return;
    }
    const snapshot: RecordEntry = { ...record };
    deleteRecord(snapshot.id);
    setConfirmOpen(false);
    closeDetail();
    toast(t("recordDetail.deleted"), "warn", {
      label: t("common.undo"),
      onAction: () => {
        restoreRecord(snapshot);
        toast(t("recordDetail.restored"), "success");
      },
    });
  };

  return (
    <>
      <RecordDetailSheet
        record={record}
        onClose={closeDetail}
        onEdit={handleEdit}
        onDelete={handleAskDelete}
      />
      <ConfirmDialog
        open={confirmOpen}
        danger
        title={t("recordDetail.deleteTitle")}
        message={t("recordDetail.deleteMessage")}
        confirmText={t("recordDetail.confirmDelete")}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}
