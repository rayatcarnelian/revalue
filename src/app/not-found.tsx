import Link from "next/link";

export default function NotFound() {
  return (
    <div className="rv-container py-20">
      <div className="mx-auto max-w-lg rounded-xl border border-line bg-surface p-8 text-center">
        <p className="rv-eyebrow">404 · Record not available</p>
        <h1 className="mt-2 font-display text-2xl font-medium text-ink">
          This listing or page could not be found.
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Only demonstration records with approved publication status appear on public ReValue
          routes.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            href="/marketplace"
            className="rounded-lg bg-forest px-5 py-2.5 text-xs font-semibold text-ivory hover:bg-forest-hover"
          >
            Browse marketplace
          </Link>
          <Link
            href="/"
            className="rounded-lg border border-line bg-ivory px-5 py-2.5 text-xs font-semibold text-ink hover:border-forest"
          >
            Return home
          </Link>
        </div>
      </div>
    </div>
  );
}
