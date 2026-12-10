import { useCallback, useMemo, useState } from "react";
import type { RecordEntry } from "@/types";
import { Search, History as HistoryIcon, X } from "lucide-react";
import { useRecordStore } from "@/store/useRecordStore";
import { useUIStore } from "@/store/useUIStore";
import HistoryItem from "@/components/HistoryItem";
import KindFilter, { type KindFilterValue } from "@/components/KindFilter";
import { filterByKind } from "@/lib/stats";
import { TIER_LEGEND } from "@/lib/durationTier";
import { dayHeading, formatDuration, startOfDay, weekdayLabel } from "@/lib/date";
import { cn } from "@/lib/utils";
import { t } from "@/lib/i18n";

/** 一次最多渲染的筆數；紀錄很多時分批顯示，避免長清單卡頓 */
const PAGE_SIZE = 60;

export default function History() {
  const records = useRecordStore((s) => s.records);
  const openDetail = useUIStore((s) => s.openDetail);
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<KindFilterValue>("all");
  const hasPartner = useMemo(() => records.some((r) => r.kind === "partner"), [records]);
  // 沒有多人紀錄時不顯示篩選列，也不套用篩選
  const kindFilter: KindFilterValue = hasPartner ? kind : "all";
  const [limit, setLimit] = useState(PAGE_SIZE);
  const openRecord = useCallback((rec: RecordEntry) => openDetail(rec.id), [openDetail]);

  const sorted = useMemo(
    () => [...filterByKind(records, kindFilter)].sort((a, b) => b.timestamp - a.timestamp),
    [records, kindFilter],
  );

  const filtered = useMemo(() => {
    if (!query.trim()) return sorted;
    const q = query.trim().toLowerCase();
    return sorted.filter(
      (r) =>
        (r.forms ?? []).some((m) => m.toLowerCase().includes(q)) ||
        (r.tools ?? []).some((m) => m.toLowerCase().includes(q)) ||
        r.partners.some((m) => m.toLowerCase().includes(q)) ||
        r.acts.some((m) => m.toLowerCase().includes(q)) ||
        (r.note ?? "").toLowerCase().includes(q),
    );
  }, [sorted, query]);

  /** 依日期分組（已排序，相鄰同日即同組） */
  const groups = useMemo(() => {
    const out: { day: number; items: RecordEntry[]; minutes: number }[] = [];
    for (const r of filtered.slice(0, limit)) {
      const day = startOfDay(r.timestamp);
      const last = out[out.length - 1];
      if (last && last.day === day) {
        last.items.push(r);
        last.minutes += r.duration;
      } else {
        out.push({ day, items: [r], minutes: r.duration });
      }
    }
    return out;
  }, [filtered, limit]);

  // 总时长（分钟）
  const totalMinutes = useMemo(
    () => records.reduce((s, r) => s + r.duration, 0),
    [records],
  );
  const avgMinutes =
    records.length > 0 ? totalMinutes / records.length : 0;

  return (
    <div className="animate-fadeIn space-y-5">
      <header>
        <h1 className="page-title">
          {t("history.headingLead")}<em className="not-italic text-amber-glow">{t("history.headingEmphasis")}</em>
        </h1>
        {records.length > 0 && (
          <p className="mt-2 text-sm text-muted">
            {t("history.summary", records.length, formatDuration(totalMinutes, { coarse: true }), formatDuration(avgMinutes, { coarse: true }))}
          </p>
        )}
      </header>

      {records.length === 0 ? (
        <div className="surface flex flex-col items-center gap-3 px-6 py-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-line text-muted">
            <HistoryIcon size={22} />
          </div>
          <p className="text-sm text-muted">{t("history.emptyTip")}</p>
        </div>
      ) : (
        <>
          {/* 搜索 */}
          <div className="relative">
            <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setLimit(PAGE_SIZE);
              }}
              placeholder={t("history.searchPlaceholder")}
              aria-label={t("history.searchPlaceholder")}
              className="field-input rounded-full py-3 pl-10 pr-10 [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                className="icon-btn absolute right-1.5 top-1/2 h-8 w-8 -translate-y-1/2"
                aria-label={t("history.clearSearch")}
              >
                <X size={15} />
              </button>
            )}
          </div>

          {hasPartner && (
            <KindFilter
              value={kind}
              onChange={(v) => {
                setKind(v);
                setLimit(PAGE_SIZE);
              }}
            />
          )}

          {/* 时长图例 + 筆數 */}
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-1">
            <span className="text-xs text-muted">
              {query || kindFilter !== "all" ? t("history.matchCount", filtered.length) : t("history.totalCount", filtered.length)}
            </span>
            <div className="flex items-center gap-2.5" aria-label={t("history.durationLegend")}>
              {TIER_LEGEND.map((tier) => (
                <span key={tier.label} className="flex items-center gap-1 text-[11px] text-muted" title={t(tier.desc)}>
                  <span className={cn("h-2 w-2 rounded-full", tier.dot)} />
                  {t(tier.label)}
                </span>
              ))}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm text-muted">{t("history.noMatch")}</p>
              <button
                onClick={() => {
                  setQuery("");
                  setKind("all");
                }}
                className="btn-ghost mt-2 text-amber-dim"
              >
                {t("history.clearFilters")}
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {groups.map((g) => (
                <section key={g.day} aria-label={dayHeading(g.day)}>
                  <div className="sticky top-[calc(env(safe-area-inset-top,0px)+3.5rem)] z-10 -mx-4 mb-2 flex items-baseline justify-between bg-ink-950/90 px-5 py-2 backdrop-blur-md">
                    <h2 className="text-sm font-medium text-cream">
                      {dayHeading(g.day)}
                      <span className="ml-1.5 text-xs font-normal text-muted">{weekdayLabel(g.day)}</span>
                    </h2>
                    <span className="text-xs text-muted">
                      {t("calendar.timesUnit", g.items.length)} · {formatDuration(g.minutes, { coarse: true })}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {g.items.map((r) => (
                      <HistoryItem key={r.id} record={r} onOpen={openRecord} />
                    ))}
                  </div>
                </section>
              ))}
              {filtered.length > limit && (
                <button onClick={() => setLimit((n) => n + PAGE_SIZE)} className="btn-secondary w-full">
                  {t("history.loadMore", filtered.length - limit)}
                </button>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
