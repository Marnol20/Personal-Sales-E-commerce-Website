import { Link } from 'react-router-dom';
import { ArrowRight, MessageCircle } from 'lucide-react';

export default function ServiceCard({ service, onInquire }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-sky-200 hover:shadow-lg hover:shadow-navy-900/5">
      <Link
        to={`/services/${service.id}`}
        className="aspect-[16/10] overflow-hidden bg-slate-100"
      >
        <img
          src={service.image}
          alt={service.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
      </Link>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <Link to={`/services/${service.id}`}>
          <h3 className="text-base font-semibold text-navy-900 transition-colors group-hover:text-sky-700">
            {service.title}
          </h3>
        </Link>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 line-clamp-3">
          {service.description}
        </p>
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
          <Link
            to={`/services/${service.id}`}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-navy-800 transition-colors hover:bg-slate-50"
          >
            View Details
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          {onInquire && (
            <button
              type="button"
              onClick={() =>
                onInquire({
                  id: service.id,
                  name: `Service Inquiry: ${service.title}`,
                })
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-navy-800 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-navy-700 cursor-pointer"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              Inquire
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
