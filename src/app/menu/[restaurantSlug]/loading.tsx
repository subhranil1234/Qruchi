export default function MenuLoadingSkeleton() {
  return (
    <div
      aria-label="Loading menu"
      className="mx-auto w-full max-w-6xl px-4 md:px-6 pt-4 space-y-5"
    >
      <div className="flex items-center justify-between">
        <div className="h-9 w-28 animate-pulse rounded-xl bg-[var(--qruchi-surface-secondary)]" />
        <div className="h-8 w-24 animate-pulse rounded-full bg-[var(--qruchi-surface-secondary)]" />
      </div>
      <div className="h-44 sm:h-56 w-full animate-pulse rounded-[24px] bg-[var(--qruchi-surface-secondary)]" />
      <div className="h-12 w-full animate-pulse rounded-[16px] bg-[var(--qruchi-surface-secondary)]" />
      <div className="grid grid-cols-4 gap-3">
        {[1, 2, 3, 4].map((idx) => (
          <div
            key={idx}
            className="h-20 animate-pulse rounded-[18px] bg-[var(--qruchi-surface-secondary)]"
          />
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {[1, 2, 3, 4].map((idx) => (
          <div
            key={idx}
            className="h-28 animate-pulse rounded-[20px] bg-[var(--qruchi-surface-secondary)]"
          />
        ))}
      </div>
    </div>
  );
}
