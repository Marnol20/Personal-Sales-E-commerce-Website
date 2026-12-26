import { ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * Compact, accessible pagination bar matching Cebu Plumbing's navy/white/sky theme:
 * [ ← ] [ 1 ] [ 2 ] [ 3 ] [ → ]
 */
export default function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  className = '',
}) {
  if (!totalPages || totalPages <= 1) return null;

  // Build smart page list (all pages if <= 7, otherwise window with ellipsis)
  const getPages = () => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const pages = [1];
    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);
    if (start > 2) pages.push('ellipsis-start');
    for (let i = start; i <= end; i += 1) pages.push(i);
    if (end < totalPages - 1) pages.push('ellipsis-end');
    pages.push(totalPages);
    return pages;
  };

  const pages = getPages();

  return (
    <nav
      aria-label="Product pagination"
      className={`mt-10 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 ${className}`}
    >
      {/* Previous */}
      <button
        type="button"
        disabled={currentPage <= 1}
        onClick={() => onPageChange(currentPage - 1)}
        aria-label="Previous page"
        className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-navy-900 transition-colors hover:border-sky-300 hover:bg-sky-50 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>

      {/* Page Numbers */}
      {pages.map((item) =>
        typeof item === 'string' ? (
          <span
            key={item}
            className="inline-flex h-10 min-w-8 items-center justify-center text-sm font-medium text-slate-400"
          >
            &hellip;
          </span>
        ) : (
          <button
            key={item}
            type="button"
            onClick={() => onPageChange(item)}
            aria-current={item === currentPage ? 'page' : undefined}
            className={`inline-flex h-10 min-w-10 items-center justify-center rounded-xl border px-3 text-sm font-semibold transition-colors cursor-pointer ${
              item === currentPage
                ? 'border-navy-900 bg-navy-900 text-white shadow-xs'
                : 'border-slate-200 bg-white text-navy-900 hover:border-sky-300 hover:bg-sky-50'
            }`}
          >
            {item}
          </button>
        )
      )}

      {/* Next */}
      <button
        type="button"
        disabled={currentPage >= totalPages}
        onClick={() => onPageChange(currentPage + 1)}
        aria-label="Next page"
        className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-navy-900 transition-colors hover:border-sky-300 hover:bg-sky-50 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  );
}
