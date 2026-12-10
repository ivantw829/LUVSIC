import { useEffect } from "react";
import { t } from "@/lib/i18n";

interface SplashProps {
  onDone: () => void;
}

/**
 * 開場動畫「解放倡議手帳」：與 App 圖示同一組圖形（scripts/generate-icons.mjs 的 GLYPH）。
 * 手帳外框描出 → 書籤緞帶落下 → 節律線畫出並從右上開口穿出 → 光點亮起、向外擴散。
 */
const STROKE = "rgb(var(--accent-glow))";

/** 以 pathLength=1 描線，搭配 animate-drawLine 由 0 畫到滿 */
function drawStyle(delay: number, duration: number): React.CSSProperties {
  return {
    strokeDasharray: 1,
    strokeDashoffset: 1,
    animationDelay: `${delay}s`,
    animationDuration: `${duration}s`,
  };
}

export default function Splash({ onDone }: SplashProps) {
  useEffect(() => {
    const timer = setTimeout(onDone, 2700);
    return () => clearTimeout(timer);
  }, [onDone]);

  return (
    <div
      onClick={onDone}
      className="fixed inset-0 z-[100] flex animate-splashFade cursor-pointer flex-col items-center justify-center bg-ink-950"
    >
      {/* 光暈背景 */}
      <div
        className="pointer-events-none absolute h-[34rem] w-[34rem] rounded-full opacity-40 blur-3xl"
        style={{ backgroundColor: "rgb(var(--accent) / 0.5)" }}
      />

      <svg viewBox="112 92 312 332" className="relative h-52 w-52" aria-hidden="true">
        <g transform="translate(-22 4)">
          <g
            fill="none"
            stroke={STROKE}
            strokeWidth={20}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {/* 手帳外框（右上角留開口） */}
            <path
              pathLength={1}
              className="animate-drawLine"
              style={drawStyle(0.05, 0.85)}
              d="M262 110 H182 A30 30 0 0 0 152 140 V372 A30 30 0 0 0 182 402 H320 A30 30 0 0 0 350 372 V272"
            />
            {/* 節律線：從頁面上一路向上，穿出開口 */}
            <path
              pathLength={1}
              className="animate-drawLine"
              style={drawStyle(0.75, 0.7)}
              d="M190 314 C208 314 214 276 234 276 C256 276 260 324 284 324 C318 324 322 236 366 184"
            />
          </g>

          {/* 書籤緞帶 */}
          <path
            d="M194 104 H226 V178 L210 164 L194 178 Z"
            fill="rgb(var(--accent))"
            className="animate-ribbonDrop"
            style={{ animationDelay: "0.55s", transformBox: "fill-box", transformOrigin: "top" }}
          />

          {/* 光點擴散的漣漪 */}
          {[1.45, 1.7].map((delay) => (
            <circle
              key={delay}
              cx={392}
              cy={150}
              r={15}
              fill="none"
              stroke={STROKE}
              strokeWidth={4}
              className="animate-splashRipple"
              style={{ animationDelay: `${delay}s`, transformBox: "fill-box", transformOrigin: "center" }}
            />
          ))}

          {/* 掙脫框架的光點 */}
          <circle
            cx={392}
            cy={150}
            r={15}
            fill={STROKE}
            className="animate-dotPop"
            style={{ animationDelay: "1.4s", transformBox: "fill-box", transformOrigin: "center" }}
          />
        </g>
      </svg>

      {/* 文案 */}
      <h1
        className="animate-riseIn mt-8 text-4xl font-medium tracking-[0.18em] text-amber-glow"
        style={{ animationDelay: "1.0s" }}
      >
        {t('splash.appName')}
      </h1>
      <p
        className="animate-fadeIn mt-3 text-sm text-muted"
        style={{ animationDelay: "1.25s" }}
      >
        {t('splash.subtitle')}
      </p>
      <p
        className="animate-fadeIn mt-4 max-w-xs text-center text-xs leading-relaxed text-muted/90"
        style={{ animationDelay: "1.45s" }}
      >
        {t('splash.message')}
      </p>

      {/* 跳過提示 */}
      <p
        className="animate-fadeIn absolute bottom-8 text-[11px] text-muted/60"
        style={{ animationDelay: "1.6s" }}
      >
        {t('splash.tapToSkip')}
      </p>
    </div>
  );
}
