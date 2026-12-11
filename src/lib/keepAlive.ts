import { Capacitor, Plugin, registerPlugin } from "@capacitor/core";

interface BackgroundKeepAlivePlugin extends Plugin {
  isIgnoringBatteryOptimizations(): Promise<{ ignored: boolean }>;
  requestIgnoreBatteryOptimizations(): Promise<{ ignored: boolean; opened: boolean }>;
  openAppInfo(): Promise<{ opened: boolean }>;
  openBatteryOptimizationSettings(): Promise<{ opened: boolean }>;
}

const plugin = registerPlugin<BackgroundKeepAlivePlugin>("BackgroundKeepAlive", {
  web: {
    async isIgnoringBatteryOptimizations() { return { ignored: true }; },
    async requestIgnoreBatteryOptimizations() { return { ignored: true, opened: false }; },
    async openAppInfo() { return { opened: false }; },
    async openBatteryOptimizationSettings() { return { opened: false }; },
  },
});

export interface KeepAliveStatus {
  ignored: boolean;
}

/** 是否已加入電池優化白名單（原生環境真實查詢，Web 端當 true）*/
export async function checkKeepAliveStatus(): Promise<KeepAliveStatus> {
  if (!Capacitor.isNativePlatform()) return { ignored: true };
  try {
    return await plugin.isIgnoringBatteryOptimizations();
  } catch {
    return { ignored: false };
  }
}

/** 請求加入電池優化忽略白名單 → 返回 {ignored, opened}；
 *  opened=true 說明已彈系統彈窗（或跳系統設置頁），後續要再 check 一次。
 */
export async function requestIgnoreBatteryOptimizations(): Promise<{
  ignored: boolean; opened: boolean;
}> {
  if (!Capacitor.isNativePlatform()) return { ignored: true, opened: false };
  try {
    return await plugin.requestIgnoreBatteryOptimizations();
  } catch {
    return { ignored: false, opened: false };
  }
}

/** 打開應用詳情頁（用戶手動設置 自啟動 / 鎖後台 / 無限制省電 / 後台彈出界面）*/
export async function openAppInfo(): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) return false;
  try {
    const { opened } = await plugin.openAppInfo();
    return opened;
  } catch {
    return false;
  }
}

/** 打開系統電池優化白名單列表（用戶手動切換應用為「不優化」）*/
export async function openBatteryOptimizationSettings(): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) return false;
  try {
    const { opened } = await plugin.openBatteryOptimizationSettings();
    return opened;
  } catch {
    return false;
  }
}
