import { Users } from "lucide-react";
import type { RecordKind } from "@/types";
import { t } from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface RecordTagsProps {
  kind: RecordKind;
  forms: string[];
  tools: string[];
  partners: string[];
  acts: string[];
  className?: string;
}

/**
 * 紀錄的標籤列：親熱紀錄先顯示「親熱」徽章與對象、行為，再接形式與道具。
 * 自慰紀錄維持原本只有形式 / 道具的樣子。沒有任何內容時不渲染。
 */
export default function RecordTags({ kind, forms, tools, partners, acts, className }: RecordTagsProps) {
  const isPartner = kind === "partner";
  if (!isPartner && forms.length === 0 && tools.length === 0) return null;

  return (
    <div className={cn("flex flex-wrap items-center gap-1", className)}>
      {isPartner && (
        <span className="tag-kind-partner">
          <Users size={11} aria-hidden />
          {t("recordKind.partner")}
        </span>
      )}
      {isPartner && partners.map((p) => <span key={`p-${p}`} className="tag-partner">{p}</span>)}
      {isPartner && acts.map((a) => <span key={`a-${a}`} className="tag-act">{a}</span>)}
      {forms.map((f) => <span key={`f-${f}`} className="tag-form">{f}</span>)}
      {tools.map((tool) => <span key={`t-${tool}`} className="tag-tool">{tool}</span>)}
    </div>
  );
}
