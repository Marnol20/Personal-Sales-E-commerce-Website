import { Link } from 'react-router-dom';
import { ArrowRight, MessageCircle } from 'lucide-react';

export function formatPrice(price) {
  if (price === null || price === undefined || Number.isNaN(Number(price))) {
    return 'Price upon inquiry';
  }
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
  }).format(Number(price));
}

export default function ProductCard({ product, onInquire }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-sky-200 hover:shadow-lg hover:shadow-navy-900/5">
      <Link
        to={`/products/${product.id}`}
        className="relative aspect-[4/3] overflow-hidden bg-white p-2"
      >
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-contain transition-transform duration-500 ease-out group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-900/15 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        <span className="absolute left-3.5 top-3.5 rounded-full bg-white/95 px-3 py-1 text-[11px] font-semibold tracking-wide text-navy-800 shadow-xs backdrop-blur-xs">
          {product.categoryName}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <Link to={`/products/${product.id}`} className="block">
          <h3 className="text-base font-semibold leading-snug text-navy-900 transition-colors group-hover:text-navy-600 line-clamp-2">
            {product.name}
          </h3>
        </Link>

        {product.shortDescription && (
          <p className="mt-2 text-sm leading-relaxed text-slate-500 line-clamp-2">
            {String(product.shortDescription).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()}
          </p>
        )}

        <div className="mt-auto pt-5">
          <div className="flex items-center justify-between border-t border-slate-100 pt-3.5">
            <span className="text-xs font-medium text-slate-400">Price</span>
            <p className="text-sm font-semibold text-navy-800">
              {formatPrice(product.price)}
            </p>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <Link
              to={`/products/${product.id}`}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-navy-800 transition-colors hover:border-navy-200 hover:bg-slate-50"
            >
              View Details
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <button
              type="button"
              onClick={() => onInquire(product)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-navy-800 px-3 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-navy-700 cursor-pointer"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              Inquire Now
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
