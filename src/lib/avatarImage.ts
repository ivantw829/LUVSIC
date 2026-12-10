/**
 * 頭貼圖片處理：將使用者選取的圖片置中裁成正方形並縮成小尺寸 JPEG data URI。
 * 全程在本機以 canvas 處理，結果只存入 localStorage，不會上傳任何地方。
 */

/** 輸出邊長（px）。256 足以涵蓋 64px 頭像在 3x 螢幕的顯示，base64 約 20–40 KB */
const OUTPUT_SIZE = 256;
const JPEG_QUALITY = 0.85;
/** 原始檔案上限，避免一次解碼過大的圖片讓低階裝置卡死 */
export const MAX_AVATAR_FILE_BYTES = 20 * 1024 * 1024;

export class AvatarImageError extends Error {
  constructor(public reason: "notImage" | "tooLarge" | "decode") {
    super(reason);
  }
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new AvatarImageError("decode"));
    };
    img.src = url;
  });
}

/** 讀取圖片檔並回傳裁切壓縮後的 `data:image/jpeg;base64,...` */
export async function fileToAvatarDataUrl(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) throw new AvatarImageError("notImage");
  if (file.size > MAX_AVATAR_FILE_BYTES) throw new AvatarImageError("tooLarge");

  // 現代瀏覽器繪製 <img> 時會套用 EXIF 方向，手機直拍照片不會躺平
  const img = await loadImage(file);
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  if (!w || !h) throw new AvatarImageError("decode");

  const side = Math.min(w, h);
  const sx = (w - side) / 2;
  const sy = (h - side) / 2;
  const out = Math.min(OUTPUT_SIZE, side);

  const canvas = document.createElement("canvas");
  canvas.width = out;
  canvas.height = out;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new AvatarImageError("decode");
  // JPEG 不支援透明，先鋪與介面相近的深色底，避免透明 PNG 的透明區變成純黑
  ctx.fillStyle = "#1a1a1f";
  ctx.fillRect(0, 0, out, out);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, sx, sy, side, side, 0, 0, out, out);

  return canvas.toDataURL("image/jpeg", JPEG_QUALITY);
}
