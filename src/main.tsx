import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { applyTheme, useThemeStore } from './store/useThemeStore'
import { setupTimerNotification } from './lib/timerNotify'
import { loadLocale, useI18nStore } from './store/useI18nStore'
import { Capacitor } from '@capacitor/core'
import './index.css'

// 启动前同步应用主题，避免非默认主题首屏闪烁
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
  // 计时通知：计时中在通知栏常驻，点按返回 App 并打开「记录感受」页（仅原生）
  setupTimerNotification();

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}

// 先載入目前語系字典（本機資源，幾乎無延遲）再啟動；即使載入失敗也照常啟動
loadLocale(useI18nStore.getState().locale).catch(() => undefined).finally(start)
