import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tsconfigPaths from 'vite-tsconfig-paths';
import { VitePWA } from 'vite-plugin-pwa';

// https://vite.dev/config/
export default defineConfig({
  base: './',
  build: {
    sourcemap: 'hidden',
    rollupOptions: {
      output: {
        // React 執行環境獨立成 vendor chunk：App 版本更新時檔名 hash 不變，
        // PWA / Service Worker 更新只需重新下載變動的應用程式碼
        manualChunks: {
          react: ['react', 'react-dom', 'scheduler'],
        },
      },
    },
  },
  plugins: [
    react(),
    tsconfigPaths(),
    VitePWA({
      // prompt：有新版時由 PWAUpdatePrompt 詢問使用者，避免填寫紀錄時被自動重新整理
      registerType: 'prompt',
      includeAssets: ['favicon.ico', 'icon-source.svg', 'apple-touch-icon-180x180.png'],
      manifest: {
        name: '自卫吧 · 节律日记',
        short_name: '自卫吧',
        description: '一本私密的节律日记。记录、觉察、与自己的身体好好相处。',
        theme_color: '#15131A',
        background_color: '#15131A',
        display: 'standalone',
        orientation: 'portrait',
        start_url: './',
        scope: './',
        lang: 'zh-CN',
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
          },
          {
            src: 'maskable-icon-192x192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'maskable',
          },
          {
            src: 'maskable-icon-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        // 預快取所有靜態資源，離線也能用（排除獨立介紹頁 /intro/）
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff,woff2,ttf}'],
        globIgnores: ['intro/**'],
        navigateFallbackDenylist: [/\/intro(\/|$)/],
      },
      devOptions: {
        enabled: true,
        type: 'module',
      },
    }),
  ],
});
