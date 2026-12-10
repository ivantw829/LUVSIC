import { useEffect, useState } from "react";
import { Layers, ShieldCheck, ShieldAlert } from "lucide-react";
import {
  overlayAvailable,
  hasOverlayPermission,
  requestOverlayPermission,
  syncOverlayTimer,
} from "@/lib/floatingOverlay";
import { useRecordStore } from "@/store/useRecordStore";
import { cn } from "@/lib/utils";
import { t } from "@/store/useI18nStore";

/** 全局懸浮窗卡片（外觀面板與後台保活面板共用，僅原生顯示） */
export default function OverlayTimerCard() {
  const showOverlayTimer = useRecordStore((s) => s.settings.overlayTimer);
  const setShowOverlayTimer = useRecordStore((s) => s.setShowOverlayTimer);

  // 全局悬浮窗权限状态（原生才有；授权页返回后自动刷新）
  const [overlayPerm, setOverlayPerm] = useState<"unknown" | "granted" | "denied">("unknown");
  useEffect(() => {
    if (!overlayAvailable()) return;
    const check = () => {
      void hasOverlayPermission().then((g) => setOverlayPerm(g ? "granted" : "denied"));
    };
    check();
    document.addEventListener("visibilitychange", check);
    return () => document.removeEventListener("visibilitychange", check);
  }, []);

  if (!overlayAvailable()) return null;

  return (
    <section>
      <div className="rounded-xl border border-line bg-ink-900/60 p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-ink-800 text-mist">
              <Layers size={18} />
            </span>
            <div className="min-w-0">
              <div className="text-sm font-medium text-cream">
                {t("floatingTimer.overlayTitle")}
              </div>
              <div className="mt-0.5 text-xs text-muted">
                {t("floatingTimer.overlayDesc")}
              </div>
            </div>
          </div>
          <button
            onClick={() => {
              const next = !showOverlayTimer;
              setShowOverlayTimer(next);
              void syncOverlayTimer();
            }}
            role="switch"
            aria-checked={showOverlayTimer}
            disabled={overlayPerm !== "granted"}
            className={cn(
              "relative h-7 w-12 shrink-0 appearance-none rounded-full border-0 p-0 transition-colors disabled:opacity-40",
              showOverlayTimer ? "bg-amber" : "bg-ink-700",
            )}
          >
            <span className={cn(
              "absolute left-0.5 top-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform",
              showOverlayTimer ? "translate-x-5" : "translate-x-0",
            )} />
          </button>
        </div>
        <div className="mt-3 flex items-center gap-2 border-t border-line pt-3">
          {overlayPerm === "granted" ? (
            <span className="flex items-center gap-1.5 text-xs text-teal-300">
              <ShieldCheck size={13} /> {t("floatingTimer.overlayGranted")}
            </span>
          ) : (
            <button
              onClick={() => void requestOverlayPermission()}
              className="flex items-center gap-1.5 rounded-lg border border-amber/40 bg-amber/10 px-3 py-1.5 text-xs text-amber-glow transition hover:bg-amber/20"
            >
              <ShieldAlert size={13} /> {t("floatingTimer.overlayGrant")}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
