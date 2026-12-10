import { useEffect, useState } from "react";

/** 經過時間取整到秒：顯示只到秒，值不變時 React 會略過重新渲染 */
const toWholeSecondMs = (ms: number) => Math.floor(Math.max(0, ms) / 1000) * 1000;

/**
 * 依牆鐘時間計算計時經過的毫秒數（整秒）。
 * startTime 為 null 時回傳 0；App 回到前景時立即校正。
 */
export function useElapsed(startTime: number | null): number {
  const [elapsed, setElapsed] = useState(() => (startTime === null ? 0 : toWholeSecondMs(Date.now() - startTime)));

  useEffect(() => {
    if (startTime === null) {
      setElapsed(0);
      return;
    }
    const tick = () => setElapsed(toWholeSecondMs(Date.now() - startTime));
    tick();
    // 500ms 取樣確保秒數跳動及時；取整後同一秒內不會重繪
    const id = window.setInterval(tick, 500);
    const onVis = () => {
      if (document.visibilityState === "visible") tick();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [startTime]);

  return elapsed;
}

/** 毫秒 → MM:SS（超過一小時為 H:MM:SS） */
export function formatClock(ms: number): string {
  const totalSec = Math.floor(Math.max(0, ms) / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  const mm = String(m).padStart(2, "0");
  const ss = String(s).padStart(2, "0");
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}
