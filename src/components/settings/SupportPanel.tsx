import { ExternalLink, Heart } from "lucide-react";
import { Capacitor } from "@capacitor/core";
import { t } from "@/lib/i18n";
import { SPONSOR_URL } from "@/config/sponsor";

/** 支持作者：開啟外部贊助頁面 */
export default function SupportPanel() {
  return (
    <div className="rounded-xl border border-amber/20 bg-amber/5 p-4">
      <div className="mb-3 flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber/15 text-amber-glow">
          <Heart size={18} />
        </span>
        <div>
          <div className="text-sm font-medium text-cream">{t("settings.supportAuthor.title")}</div>
          <div className="mt-0.5 text-xs leading-relaxed text-muted">
            {t("settings.supportAuthor.desc")}
          </div>
        </div>
      </div>
      <button
        onClick={() => {
          const target = Capacitor.isNativePlatform() ? "_system" : "_blank";
          window.open(SPONSOR_URL, target, "noopener,noreferrer");
        }}
        className="flex w-full items-center justify-center gap-2 rounded-full border border-amber/40 bg-amber/10 px-4 py-2.5 text-sm text-amber-glow transition-colors hover:bg-amber/20"
      >
        <Heart size={15} />
        {t("donate.title")}
        <ExternalLink size={13} className="opacity-70" />
      </button>
    </div>
  );
}
