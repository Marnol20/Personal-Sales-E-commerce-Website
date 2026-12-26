import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, MessageCircle } from 'lucide-react';
import { SERVICES } from '../data/catalog';
import { getProducts } from '../services/productService';
import ProductGrid from '../components/ProductGrid';

export default function ServiceDetailPage({ onInquire }) {
  const { serviceId } = useParams();
  const service = SERVICES.find((s) => s.id === serviceId);
  const [relatedProducts, setRelatedProducts] = useState([]);

  useEffect(() => {
    if (!service) return;
    let active = true;
    getProducts().then((all) => {
      if (!active) return;
      const matches = all.filter(
        (p) =>
          p.categoryName?.toLowerCase() ===
          String(service.relatedCategory || '').toLowerCase()
      );
      setRelatedProducts((matches.length > 0 ? matches : all).slice(0, 3));
    });
    return () => {
      active = false;
    };
  }, [service]);

  if (!service) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-navy-900">Service Not Found</h1>
        <Link
          to="/services"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Services
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-slate-50/70 py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <nav className="flex items-center gap-2 text-xs text-slate-500">
          <Link to="/" className="hover:text-navy-900">
            Home
          </Link>
          <span>/</span>
          <Link to="/services" className="hover:text-navy-900">
            Services
          </Link>
          <span>/</span>
          <span className="font-medium text-navy-900">{service.title}</span>
        </nav>

        <div className="mt-6 grid gap-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
              <img
                src={service.image}
                alt={service.title}
                className="aspect-[4/3] h-full w-full object-cover"
              />
            </div>
          </div>

          <div className="flex flex-col lg:col-span-7">
            <span className="inline-block w-fit rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-800">
              Cebu Plumbing Services and Supplies
            </span>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
              {service.title}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              {service.detailedDescription || service.description}
            </p>

            {service.options && service.options.length > 0 && (
              <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50/70 p-5">
                <h2 className="text-sm font-bold uppercase tracking-wider text-navy-900">
                  Available Options &amp; Scope
                </h2>
                <ul className="mt-3 space-y-2 text-sm text-slate-700">
                  {service.options.map((opt) => (
                    <li key={opt} className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
                      <span>{opt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {service.benefits && service.benefits.length > 0 && (
              <div className="mt-5">
                <h2 className="text-sm font-bold text-navy-900">Benefits</h2>
                <ul className="mt-2 space-y-1.5 text-sm text-slate-600">
                  {service.benefits.map((b) => (
                    <li key={b} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-500" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-7 border-t border-slate-200 pt-6">
              <button
                type="button"
                onClick={() =>
                  onInquire({
                    id: service.id,
                    name: `Service Inquiry: ${service.title}`,
                  })
                }
                className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-navy-800 cursor-pointer"
              >
                <MessageCircle className="h-4 w-4" />
                Inquire About This Service
              </button>
            </div>
          </div>
        </div>

        {relatedProducts.length > 0 && (
          <section className="mt-12">
            <h2 className="text-lg font-bold text-navy-900">
              Related Products
            </h2>
            <div className="mt-4">
              <ProductGrid products={relatedProducts} onInquire={onInquire} />
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
