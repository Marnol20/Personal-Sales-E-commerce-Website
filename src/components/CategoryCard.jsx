import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function CategoryCard({ category }) {
  return (
    <Link
      to={`/products?category=${encodeURIComponent(category.id)}`}
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-sky-200 hover:shadow-lg hover:shadow-navy-900/5"
    >
      <div className="aspect-[16/10] overflow-hidden bg-slate-100">
        <img
          src={category.image}
          alt={category.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
        <div>
          <h3 className="text-base font-semibold text-navy-900 transition-colors group-hover:text-navy-600">
            {category.name}
          </h3>
          {category.description && (
            <p className="mt-1.5 text-sm leading-relaxed text-slate-500 line-clamp-2">
              {category.description}
            </p>
          )}
        </div>
        <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700">
          Browse category
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}
