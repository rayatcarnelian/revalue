"use client";

export default function MarketplaceError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="rv-container py-16">
      <div className="mx-auto max-w-lg rounded-xl border border-red-900/20 bg-surface p-8 text-center">
        <p className="rv-eyebrow">Catalog error</p>
        <h1 className="mt-2 font-display text-2xl font-medium text-ink">
          Unable to load the demonstration catalog.
        </h1>
        <p className="mt-2 text-sm text-muted">
          {error.message || "An unexpected local error occurred while loading marketplace records."}
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-6 rounded-lg bg-forest px-5 py-2.5 text-xs font-semibold text-ivory hover:bg-forest-hover"
        >
          Try again
        </button>
      </div>
    </div>
  );
}
