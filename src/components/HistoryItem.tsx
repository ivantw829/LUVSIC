import { memo } from "react";
import { ChevronRight, Timer } from "lucide-react";
import type { RecordEntry } from "@/types";
import { formatDurationCompact, formatTime } from "@/lib/date";
import { cn } from "@/lib/utils";
import { t } from "@/store/useI18nStore";
import Metric from "@/components/Metric";
import { durationTier } from "@/lib/durationTier";

interface HistoryItemProps {
  record: RecordEntry;
  onOpen: (r: RecordEntry) => void;
}

function HistoryItem({ record, onOpen }: HistoryItemProps) {
  const tier = durationTier(record.duration);
  const hasForms = record.forms && record.forms.length > 0;
  const hasTools = record.tools && record.tools.length > 0;

  return (
    <button
      onClick={() => onOpen(record)}
      className="group surface surface-hover relative flex w-full items-stretch overflow-hidden p-0 text-left active:scale-[0.995]"
    >
      {/* 左侧时长色条 */}
      <div className={cn("w-1 shrink-0", tier.bar)} aria-hidden />

      <div className="flex min-w-0 flex-1 items-center gap-3.5 p-3.5">
        {/* 时长徽章 */}
        <div className={cn("flex h-14 w-16 shrink-0 flex-col items-center justify-center rounded-xl border px-1", tier.badge)}>
          <Metric value={formatDurationCompact(record.duration)} numClass="text-base" unitClass="text-[10px]" className="justify-center gap-y-0" />
          <span className="mt-1 text-[10px] leading-none opacity-70">{t(tier.label)}</span>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="font-mono text-sm text-cream">{formatTime(record.timestamp)}</span>
            {record.isTimerEntry && <Timer size={12} className="text-muted" aria-label={t("recordDetail.sourceTimer")} />}
          </div>

          {(hasForms || hasTools) && (
            <div className="mt-1.5 flex flex-wrap gap-1">
              {record.forms.map((f) => (
                <span key={`f-${f}`} className="tag-form">{f}</span>
              ))}
              {record.tools.map((tool) => (
                <span key={`t-${tool}`} className="tag-tool">{tool}</span>
              ))}
            </div>
          )}

          {record.note && (
            <p className="mt-1.5 line-clamp-2 text-xs text-mist/90">{t("recordItem.noteFormat", record.note)}</p>
          )}
        </div>

        <ChevronRight size={16} className="shrink-0 text-muted transition-colors group-hover:text-amber-glow" />
      </div>
    </button>
  );
}

export default memo(HistoryItem);
