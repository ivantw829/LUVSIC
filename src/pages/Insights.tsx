import { useMemo, useState } from "react";
import { Lightbulb } from "lucide-react";
import { useRecordStore } from "@/store/useRecordStore";
import {
  dailyStats,
  hourlyDistribution,
  formFrequency,
  toolFrequency,
  partnerFrequency,
  actFrequency,
  filterByKind,
  kindCounts,
  regularityAdvice,
  regularityScore,
  totalStats,
} from "@/lib/stats";
import { formatDuration, formatElapsed } from "@/lib/date";
import { t } from "@/lib/i18n";
import StatCard from "@/components/StatCard";
import SectionTitle from "@/components/SectionTitle";
import TrendChart from "@/components/charts/TrendChart";
import HourHeatmap from "@/components/charts/HourHeatmap";
import MaterialBars from "@/components/charts/MaterialBars";
import ScoreRing from "@/components/charts/ScoreRing";
import KindFilter, { type KindFilterValue } from "@/components/KindFilter";

export default function Insights() {
  const allRecords = useRecordStore((s) => s.records);
  const [kindValue, setKind] = useState<KindFilterValue>("all");
  const counts = useMemo(() => kindCounts(allRecords), [allRecords]);
  const hasPartner = counts.partner > 0;
  // 沒有多人紀錄時不顯示篩選列，也不套用篩選
  const kind: KindFilterValue = hasPartner ? kindValue : "all";
  const records = useMemo(() => filterByKind(allRecords, kind), [allRecords, kind]);

  const now = useMemo(() => new Date(), []);
  const totals = useMemo(() => totalStats(records), [records]);
  const trend = useMemo(() => dailyStats(records, 30, now), [records, now]);
  const hours = useMemo(() => hourlyDistribution(records), [records]);
  const forms = useMemo(() => formFrequency(records), [records]);
  const tools = useMemo(() => toolFrequency(records), [records]);
  const partners = useMemo(() => partnerFrequency(records), [records]);
  const acts = useMemo(() => actFrequency(records), [records]);
  const kindBars = useMemo(
    () => [
      { name: t("recordKind.solo"), count: counts.solo },
      { name: t("recordKind.partner"), count: counts.partner },
    ],
    [counts],
  );
  const showSolo = kind !== "partner";
  const showPartner = kind !== "solo" && hasPartner;
  const score = useMemo(() => regularityScore(records, now), [records, now]);
  // 文案依語系產生，不做 memo（成本極低），切換語系時即時更新
  const advice = regularityAdvice(score, totals.avgIntervalMs);

  if (records.length === 0) {
    return (
      <div className="animate-fadeIn">
        <header className="mb-6">
          <h1 className="page-title">
            {t('insights.headingLead')}<em className="not-italic text-amber-glow">{t('insights.headingEmphasis')}</em>
          </h1>
          {hasPartner && <KindFilter value={kind} onChange={setKind} className="mt-3" />}
        </header>
        <div className="surface mb-4 flex flex-col items-center gap-3 p-12 text-center">
          <ScoreRing score={0} />
          <p className="max-w-xs text-sm text-muted">
            {t('insights.needMoreData')}
          </p>
        </div>
        <HealthTip partner={kind === "partner"} />
      </div>
    );
  }

  return (
    <div className="animate-fadeIn space-y-6">
      <header>
        <h1 className="page-title">
          {t('insights.headingLead')}<em className="not-italic text-amber-glow">{t('insights.headingEmphasis')}</em>
        </h1>
        {hasPartner && <KindFilter value={kind} onChange={setKind} className="mt-3" />}
      </header>

      {/* 总览 */}
      <section className="grid grid-cols-2 gap-2.5">
        <StatCard label={t('insights.totalCount')} value={totals.count} unit={t('insights.countUnit')} accent />
        <StatCard label={t('insights.totalDuration')} value={formatDuration(totals.totalMinutes, { coarse: true })} />
        <StatCard
          label={t('insights.avgDuration')}
          value={formatDuration(totals.count > 0 ? totals.totalMinutes / totals.count : 0, { coarse: true })}
        />
        <StatCard
          label={t('insights.avgInterval')}
          value={totals.avgIntervalMs > 0 ? formatElapsed(totals.avgIntervalMs) : "—"}
        />
      </section>

      {/* 小提示 */}
      <HealthTip partner={kind === "partner"} />

      {/* 類型分布：全部檢視且有多人紀錄時才顯示 */}
      {kind === "all" && hasPartner && (
        <section className="surface p-5">
          <SectionTitle eyebrow={t('insights.kindEyebrow')} title={t('insights.kindSplit')} />
          <MaterialBars data={kindBars} />
        </section>
      )}

      {/* 规律性评分 */}
      <section className="surface flex flex-col items-center gap-4 p-6 sm:flex-row sm:items-center sm:gap-8">
        {score !== null ? (
          <ScoreRing score={score} />
        ) : (
          <div className="flex h-[120px] w-[120px] items-center justify-center rounded-full border border-line text-center text-xs text-muted">
            {t('stats.needMoreRecords')}
          </div>
        )}
        <div className="flex-1 text-center sm:text-left">
          <div className="label-eyebrow mb-2">{t('insights.rhythmScore')}</div>
          <p className="font-display text-xl text-cream">{advice}</p>
          <p className="mt-2 text-xs text-muted">
            {t('insights.scoreNote')}
          </p>
        </div>
      </section>

      {/* 30 天趋势 */}
      <section className="surface p-5">
        <SectionTitle eyebrow={t('insights.trend')} title={t('insights.last30Days')} />
        <TrendChart data={trend} />
      </section>

      {/* 时段分布 */}
      <section className="surface p-5">
        <SectionTitle eyebrow={t('insights.timeOfDay')} title={t('insights.withinDay')} />
        <HourHeatmap buckets={hours} />
      </section>

      {/* 對象與行為（多人） */}
      {showPartner && (
        <>
          <section className="surface p-5">
            <SectionTitle eyebrow={t('insights.preference')} title={t('insights.partnerPreference')} />
            <MaterialBars data={partners} />
          </section>
          <section className="surface p-5">
            <SectionTitle eyebrow={t('insights.preference')} title={t('insights.actPreference')} />
            <MaterialBars data={acts} />
          </section>
        </>
      )}

      {/* 形式偏好（自慰） */}
      {showSolo && (
        <section className="surface p-5">
          <SectionTitle eyebrow={t('insights.preference')} title={t('insights.formPreference')} />
          <MaterialBars data={forms} />
        </section>
      )}

      {/* 道具偏好 */}
      <section className="surface p-5">
        <SectionTitle eyebrow={t('insights.preference')} title={t('insights.toolPreference')} />
        <MaterialBars data={tools} />
      </section>

    </div>
  );
}

/** 健康小提示（多人檢視時改為安全性行為提醒） */
function HealthTip({ partner = false }: { partner?: boolean }) {
  const text = partner ? t("insights.healthTipPartner") : t("insights.healthTip");
  return (
    <div className="flex items-start gap-2.5 rounded-2xl border border-amber/20 bg-amber/[0.05] px-4 py-3 text-xs leading-relaxed text-amber-glow/90">
      <Lightbulb size={15} className="mt-px shrink-0" />
      <span>{text}</span>
    </div>
  );
}
