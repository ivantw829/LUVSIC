import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { applyTheme, useThemeStore } from './store/useThemeStore'
import { setupTimerNotification } from './lib/timerNotify'
import { Capacitor } from '@capacitor/core'
import './index.css'

// 啟動前同步應用主題，避免非默認主題首屏閃爍
{
  const { themeId, customColor } = useThemeStore.getState();
  applyTheme(themeId, customColor);
}

// 原生 App 不需要 Service Worker（資源內建於 APK）；清除舊版遺留的註冊，避免 APK 升級後讀到舊快取
if (Capacitor.isNativePlatform() && 'serviceWorker' in navigator) {
  void navigator.serviceWorker.getRegistrations().then((regs) => {
    for (const reg of regs) void reg.unregister()
  })
}

function start() {
  // 計時通知：計時中在通知欄常駐，點按返回 App 並打開「記錄感受」頁（僅原生）
  setupTimerNotification();

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}

// 語言切換已移除（只提供繁體中文），清掉舊版遺留的語系設定
try {
  localStorage.removeItem('zwba-i18n')
} catch {
  /* ignore */
}

start()
