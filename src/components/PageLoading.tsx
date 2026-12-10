/** 子頁面按需載入時的骨架佔位，避免切換分頁時畫面瞬間空白 */
export default function PageLoading() {
  return (
    <div className="animate-fadeIn space-y-4" aria-busy="true">
      <div className="h-4 w-20 animate-pulse rounded-full bg-ink-800" />
      <div className="h-9 w-48 animate-pulse rounded-xl bg-ink-800" />
      <div className="h-40 animate-pulse rounded-2xl bg-ink-850" />
      <div className="h-24 animate-pulse rounded-2xl bg-ink-850" />
    </div>
  );
}
