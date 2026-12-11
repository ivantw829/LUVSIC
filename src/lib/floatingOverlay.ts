import { Capacitor, registerPlugin } from "@capacitor/core";
import { useUIStore } from "@/store/useUIStore";
import { useRecordStore } from "@/store/useRecordStore";
import { t } from "@/lib/i18n";

/* ============================================================================
 * 全局懸浮計時窗（僅應用退後台後顯示）—— JS 側橋接
 * --------------------------------------------------------------------------
 * 原生側（FloatingTimerService）自己按牆鐘算時間並渲染膠囊，
 * JS 只負責：授權查詢/跳轉、啟動/停止信號、以及狀態變化的同步調度。
 * 注意：App 在前台時不顯示此原生懸浮窗（由網頁內 FloatingTimer 膠囊接管），
 * 避免一大一小兩個計時膠囊同時出現。
 * ========================================================================== */

interface FloatingTimerNative {
  hasPermission(): Promise<{ granted: boolean }>;
  requestPermission(): Promise<{ opened: boolean }>;
  start(options: { startAt: number; title: string; body: string }): Promise<{
    started: boolean;
    reason?: string;
  }>;
  stop(): Promise<void>;
}

const native = Capacitor.isNativePlatform()
  ? registerPlugin<FloatingTimerNative>("FloatingTimer")
  : null;

/** 是否在原生環境（APK）中 */
export function overlayAvailable(): boolean {
  return native !== null;
}

/** 是否已授予"顯示在其他應用上層"權限 */
export async function hasOverlayPermission(): Promise<boolean> {
  if (!native) return false;
  try {
    return (await native.hasPermission()).granted;
  } catch {
    return false;
  }
}

/** 跳轉系統懸浮窗授權頁（返回 App 後需重新查詢權限狀態） */
export async function requestOverlayPermission(): Promise<boolean> {
  if (!native) return false;
  try {
    return (await native.requestPermission()).opened;
  } catch {
    return false;
  }
}

/** App 是否在前台（默認前台）。原生懸浮窗只在後台顯示，
 *  前台時由網頁內 FloatingTimer 膠囊接管，避免一大一小兩個膠囊並存。 */
let appForeground = true;

/** 計時狀態是否應當顯示懸浮窗（原生 + 後台 + 開關 + 權限 四者齊備） */
async function shouldOverlayRun(): Promise<boolean> {
  if (!native) return false;
  if (appForeground) return false;
  const { timer } = useUIStore.getState();
  if (!timer.running || timer.startTime === null) return false;
  if (!useRecordStore.getState().settings.overlayTimer) return false;
  return await hasOverlayPermission();
}

/**
 * App 前後台切換時調用：
 * - 回前台 → 收起原生懸浮窗（網頁內膠囊接管）
 * - 退後台 → 計時中則拉起原生懸浮窗
 */
export async function noteAppVisibility(foreground: boolean): Promise<void> {
  appForeground = foreground;
  await syncOverlayTimer();
}

/**
 * 把懸浮窗狀態與計時狀態對齊：
 * - 計時中 + 開關開 + 已授權 → start（傳 startTime 牆鐘 + 本地化文案）
 * - 其他情況 → stop
 * 重複調用安全（原生冪等）。
 */
export async function syncOverlayTimer(): Promise<boolean> {
  if (!native) return false;
  try {
    if (await shouldOverlayRun()) {
      const startAt = useUIStore.getState().timer.startTime ?? Date.now();
      const res = await native.start({
        startAt,
        title: t("floatingTimer.notifTitle"),
        body: t("floatingTimer.notifBody"),
      });
      return res.started;
    }
    await native.stop();
    return false;
  } catch {
    return false;
  }
}

/** 停止懸浮窗（計時結束/取消時調用） */
export async function stopOverlayTimer(): Promise<void> {
  if (!native) return;
  try {
    await native.stop();
  } catch {
    /* ignore */
  }
}
