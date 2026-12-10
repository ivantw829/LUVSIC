import { ChevronRight, Timer } from "lucide-react";
import type { RecordEntry } from "@/types";
import { formatDurationCompact, relativeTime } from "@/lib/date";
import { t } from "@/store/useI18nStore";
import Metric from "@/components/Metric";

interface RecordItemProps {
  record: RecordEntry;
  onOpen: (r: RecordEntry) => void;
}

export default function RecordItem({ record, onOpen }: RecordItemProps) {
  const hasForms = record.forms && record.forms.length > 0;
  const hasTools = record.tools && record.tools.length > 0;

  return (
    <button
      onClick={() => onOpen(record)}
      className="group surface surface-hover flex w-full items-center gap-3.5 p-3.5 text-left active:scale-[0.995]"
    >
      <div className="flex h-12 w-14 shrink-0 items-center justify-center rounded-xl border border-amber/25 bg-amber/10 px-1 text-center text-amber-glow">
        <Metric value={formatDurationCompact(record.duration)} numClass="text-base" unitClass="text-[10px]" className="justify-center gap-y-0.5" />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5 text-sm text-cream">
          <span className="truncate">{relativeTime(record.timestamp)}</span>
          {record.isTimerEntry && <Timer size={12} className="shrink-0 text-muted" aria-label={t("recordDetail.sourceTimer")} />}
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
          <p className="mt-1.5 truncate text-xs text-muted">{t('recordItem.noteFormat', record.note)}</p>
        )}
      </div>

      <ChevronRight
        size={16}
        className="shrink-0 text-muted transition-colors group-hover:text-amber-glow"
      />
    </button>
  );
}
