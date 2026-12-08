/** App 版本配置（請透過 `npm run version:sync` 統一更新，勿單獨手改） */

export const APP_VERSION = "0.1.0";

export const VERSION_CHECK_URL =
  import.meta.env.VITE_VERSION_CHECK_URL ||
  "https://ivantw829.github.io/LUVSIC/version.json";

export interface VersionInfo {
  version: string;
  apkUrl: string;
  notes?: string;
}

/** 比較版本號，回傳 true 表示 remote 比 local 新 */
export function isNewerVersion(remote: string, local: string): boolean {
  const r = remote.split(".").map(Number);
  const l = local.split(".").map(Number);
  for (let i = 0; i < Math.max(r.length, l.length); i++) {
    const rv = r[i] ?? 0;
    const lv = l[i] ?? 0;
    if (rv > lv) return true;
    if (rv < lv) return false;
  }
  return false;
}

/** 檢查更新 */
export async function checkUpdate(): Promise<{ hasUpdate: boolean; info?: VersionInfo }> {
  try {
    const res = await fetch(`${VERSION_CHECK_URL}?t=${Date.now()}`);
    if (!res.ok) return { hasUpdate: false };
    const info: VersionInfo = await res.json();
    if (isNewerVersion(info.version, APP_VERSION)) {
      return { hasUpdate: true, info };
    }
    return { hasUpdate: false };
  } catch {
    return { hasUpdate: false };
  }
}
