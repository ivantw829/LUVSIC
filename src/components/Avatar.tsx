import { cn } from "@/lib/utils";
import { GRADIENTS, TEXT_AVATAR_PREFIX, avatarKind, pickGradientIndex } from "@/lib/avatar";

export interface AvatarProps {
  value: string;
  /** 圓形直徑，默認 44px */
  size?: number;
  className?: string;
  /** 外框 ring（默認有一層 ring-line/60） */
  ringClass?: string;
  /** emoji 大小倍數（相對 size）。默認 0.55 */
  emojiScale?: number;
}

/**
 * 通用頭像渲染：可替換所有內聯的"圓形 div + emoji"
 *  現在支持 emoji / text 漸變 / data:image 三種格式。
 */
export default function Avatar({
  value,
  size = 44,
  className,
  ringClass = "ring-1 ring-line/60",
  emojiScale = 0.55,
}: AvatarProps) {
  const kind = avatarKind(value);
  const base = cn(
    "shrink-0 flex items-center justify-center rounded-full overflow-hidden select-none bg-ink-800/80",
    ringClass,
    className,
  );
  const style: React.CSSProperties = { width: size, height: size };

  if (kind === "image") {
    return (
      <img
        src={value}
        alt=""
        className={cn(base, "object-cover")}
        style={style}
        draggable={false}
      />
    );
  }

  if (kind === "text") {
    const ch = value.slice(TEXT_AVATAR_PREFIX.length).slice(0, 4) || "·";
    const g = GRADIENTS[pickGradientIndex(value)];
    const fontSize = Math.max(10, Math.round(size * 0.5));
    return (
      <div
        className={cn(base, "bg-gradient-to-br text-white font-semibold", g, ringClass && "ring-1 ring-white/20")}
        style={{ ...style, fontSize }}
        aria-label={ch}
      >
        <span className="translate-y-[1px]">{ch}</span>
      </div>
    );
  }

  // emoji
  const fontSize = Math.max(14, Math.round(size * emojiScale));
  return (
    <div className={base} style={{ ...style, fontSize }} aria-label={value}>
      <span>{value || "🌙"}</span>
    </div>
  );
}
