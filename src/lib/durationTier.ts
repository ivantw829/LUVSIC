/** 時長分級圖例（key 而非文案：在渲染時才翻譯，切換語系即時生效） */
export const TIER_LEGEND = [
  { label: "history.moment", desc: "history.d1", dot: "bg-amber/30" },
  { label: "history.d1Label", desc: "history.d2", dot: "bg-amber/50" },
  { label: "history.d2Label", desc: "history.d3", dot: "bg-amber/75" },
  { label: "history.d3Label", desc: "history.d4", dot: "bg-amber" },
  { label: "history.d4Label", desc: "history.d5", dot: "bg-amber-deep" },
];

/** 按時長分級：越久顏色越深 */
export function durationTier(minutes: number): { label: string; bar: string; badge: string } {
  const m = Math.max(0, minutes);
  if (m < 3) return { label: TIER_LEGEND[0].label, bar: "bg-amber/30", badge: "border-amber/20 bg-amber/[0.06] text-amber-glow/75" };
  if (m < 10) return { label: TIER_LEGEND[1].label, bar: "bg-amber/50", badge: "border-amber/30 bg-amber/10 text-amber-glow/90" };
  if (m < 20) return { label: TIER_LEGEND[2].label, bar: "bg-amber/75", badge: "border-amber/40 bg-amber/15 text-amber-glow" };
  if (m < 40) return { label: TIER_LEGEND[3].label, bar: "bg-amber", badge: "border-amber/50 bg-amber/20 text-amber-glow" };
  return { label: TIER_LEGEND[4].label, bar: "bg-amber-deep", badge: "border-amber-deep/70 bg-amber-deep/30 text-amber-glow" };
}
