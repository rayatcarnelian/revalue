export default function MarketplaceLoading() {
  return (
    <div className="rv-container py-8 lg:py-12" aria-busy="true" aria-label="Loading marketplace">
      <div className="border-b border-line pb-7">
        <div className="h-3 w-48 animate-pulse rounded bg-line" />
        <div className="mt-3 h-9 w-80 animate-pulse rounded bg-line" />
        <div className="mt-6 h-11 w-full animate-pulse rounded-lg bg-line" />
      </div>
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="hidden lg:col-span-3 lg:block">
          <div className="h-[460px] animate-pulse rounded-xl bg-line/70" />
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-9 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="h-96 animate-pulse rounded-xl border border-line bg-surface" />
          ))}
        </div>
      </div>
    </div>
  );
}
