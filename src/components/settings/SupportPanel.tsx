import { Heart } from "lucide-react";
import { t } from "@/store/useI18nStore";
import DonateSheet from "@/components/DonateSheet";

/** 支持作者 */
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
      <DonateSheet />
    </div>
  );
}
