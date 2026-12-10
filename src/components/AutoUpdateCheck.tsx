import { useEffect, useState } from "react";
import { Capacitor } from "@capacitor/core";
import AnnouncementDialog from "@/components/AnnouncementDialog";
import UpdateDialog from "@/components/UpdateDialog";
import { APP_VERSION, checkUpdate, isNewerVersion, type Announcement, type VersionInfo } from "@/config/appVersion";

/** 上次成功檢查的時間（毫秒）；只是快取性質，不放進 zwba_store */
const LAST_CHECK_KEY = "zwba_update_checked_at";
/** 最後一則看過的公告 id */
const SEEN_ANNOUNCEMENT_KEY = "zwba_announcement_seen";
const CHECK_INTERVAL_MS = 24 * 60 * 60 * 1000;

let checking = false;

/** 距上次成功檢查超過一天才連線；失敗不記時間，下次開啟再試 */
async function checkIfDue(): Promise<VersionInfo | null> {
  const elapsed = Date.now() - Number(localStorage.getItem(LAST_CHECK_KEY));
  // elapsed < 0：裝置時間曾被往回調，視為到期
  if (checking || (elapsed >= 0 && elapsed < CHECK_INTERVAL_MS)) return null;
  checking = true;
  try {
    const { failed, info } = await checkUpdate();
    if (failed) return null;
    localStorage.setItem(LAST_CHECK_KEY, String(Date.now()));
    return info ?? null;
  } finally {
    checking = false;
  }
}

/** 原生 App 有新版時跳更新提示；Web 由 Service Worker 負責更新，只看公告 */
function pickUpdate(info: VersionInfo): VersionInfo | null {
  return Capacitor.isNativePlatform() && isNewerVersion(info.version, APP_VERSION) ? info : null;
}

/** 還沒看過的公告（看過的 id 記在本機，不會再跳） */
function pickAnnouncement(info: VersionInfo): Announcement | null {
  const a = info.announcement;
  return a && localStorage.getItem(SEEN_ANNOUNCEMENT_KEY) !== a.id ? a : null;
}

/**
 * 啟動或從背景返回時讀 version.json：原生 App 發現新版先提示更新，
 * 接著顯示還沒看過的開發者公告
 */
export default function AutoUpdateCheck() {
  const [update, setUpdate] = useState<VersionInfo | null>(null);
  const [announcement, setAnnouncement] = useState<Announcement | null>(null);

  useEffect(() => {
    const run = () => {
      if (document.visibilityState !== "visible") return;
      void checkIfDue().then((found) => {
        if (!found) return;
        setUpdate(pickUpdate(found));
        setAnnouncement(pickAnnouncement(found));
      });
    };
    run();
    document.addEventListener("visibilitychange", run);
    return () => document.removeEventListener("visibilitychange", run);
  }, []);

  if (update) return <UpdateDialog info={update} onClose={() => setUpdate(null)} />;
  if (announcement) {
    return (
      <AnnouncementDialog
        announcement={announcement}
        onClose={() => {
          localStorage.setItem(SEEN_ANNOUNCEMENT_KEY, announcement.id);
          setAnnouncement(null);
        }}
      />
    );
  }
  return null;
}
