import { lazy, Suspense } from "react";
import { Loader2 } from "lucide-react";
import { t } from "@/store/useI18nStore";
import Sheet from "@/components/Sheet";

// 各面板按需載入：開啟哪個面板才下載哪段程式碼
const BackupPanel = lazy(() => import("@/components/settings/BackupPanel"));
const KeepAlivePanel = lazy(() => import("@/components/settings/KeepAlivePanel"));
const AppearancePanel = lazy(() => import("@/components/settings/AppearancePanel"));
const AboutPanel = lazy(() => import("@/components/settings/AboutPanel"));
const SupportPanel = lazy(() => import("@/components/settings/SupportPanel"));
const PasswordPanel = lazy(() => import("@/components/settings/PasswordPanel"));
const ReminderSettings = lazy(() => import("@/components/ReminderSettings"));

/* ==================== 子面板类型 ==================== */
export type SubPanel =
  | "backup"    // 数据备份
  | "appearance"// 外观与偏好
  | "keepalive" // 后台保活
  | "about"     // 关于
  | "support"   // 支持作者
  | "password"  // 密码锁
  | "reminder"; // 提醒设置

/* ==================== 設定面板容器（共用 Sheet） ==================== */
interface SheetProps {
  open: boolean;
  onClose: () => void;
  panel: SubPanel;
}
export default function OtherSettingsSheet({
  open,
  onClose,
  panel,
}: SheetProps) {
  const titleMap: Record<SubPanel, string> = {
    backup: t("settings.dataExport.title"),
    appearance: t("profile.appearanceTheme"),
    keepalive: t("keepalive.title"),
    about: t("settings.about.title"),
    support: t("settings.supportAuthor.title"),
    password: t("settings.passwordLock.title"),
    reminder: t("reminder.title"),
  };

  return (
    <Sheet open={open} onClose={onClose} title={titleMap[panel]} zIndex={90} className="sm:max-w-md">
      <div className="space-y-5 pt-1">
        <Suspense
          fallback={
            <div className="flex justify-center py-10 text-muted">
              <Loader2 size={18} className="animate-spin" />
            </div>
          }
        >
          {panel === "backup" && <BackupPanel />}
          {panel === "keepalive" && <KeepAlivePanel />}
          {panel === "appearance" && <AppearancePanel />}
          {panel === "about" && <AboutPanel />}
          {panel === "support" && <SupportPanel />}
          {panel === "password" && <PasswordPanel />}
          {panel === "reminder" && <ReminderSettings />}
        </Suspense>
      </div>
    </Sheet>
  );
}
