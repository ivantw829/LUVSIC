import { cn } from "@/lib/utils";
import { GRADIENTS, TEXT_AVATAR_PREFIX, avatarKind, pickGradientIndex } from "@/lib/avatar";

export interface AvatarProps {
  value: string;
  /** 圆形直径，默认 44px */
  size?: number;
  className?: string;
  /** 外框 ring（默认有一层 ring-line/60） */
  ringClass?: string;
  /** emoji 大小倍数（相对 size）。默认 0.55 */
  emojiScale?: number;
}

/**
 * 通用头像渲染：可替换所有内联的"圆形 div + emoji"
 *  现在支持 emoji / text 渐变 / data:image 三种格式。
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
