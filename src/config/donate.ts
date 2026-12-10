/**
 * 贊賞收款碼設定
 *
 * === 使用方法 ===
 * 1. 將收款碼圖片放進 `public/`（隨 App 一起打包，離線可用）
 * 2. 填入相對路徑，例如："./donate-alipay.png"
 *    （本 App 為純離線應用，請勿填入外部 CDN 網址）
 *
 * === 未配置時的兜底 ===
 * URL 留空字串 "" 時，贊賞彈窗會自動顯示「二維碼即將上線」佔位提示，不會報錯。
 */

export const DONATE_ALIPAY_URL = "";
export const DONATE_WECHAT_URL = "";

export const DONATE_TITLE = "如果它陪你度过了一些时刻";
export const DONATE_SUBTITLE = "App 功能完全免费（非强制付费）";
export const DONATE_FOOTER = "长按图片可保存到相册";
