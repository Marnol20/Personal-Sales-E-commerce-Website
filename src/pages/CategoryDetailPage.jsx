import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  MessageCircle,
} from 'lucide-react';
import {
  HOMEPAGE_CATEGORIES,
  WATER_SOFTENER_PACKAGES,
} from '../data/catalog';
import { getProducts } from '../services/productService';
import ProductGrid from '../components/ProductGrid';
import Pagination from '../components/Pagination';

const CATEGORY_PAGE_SIZE = 12;

export default function CategoryDetailPage({ onInquire }) {
  const { slug } = useParams();
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const catalogSectionRef = useRef(null);

  const category = useMemo(
    () => HOMEPAGE_CATEGORIES.find((c) => c.slug === slug) || null,
    [slug]
  );

  useEffect(() => {
    let active = true;
    setLoading(true);
    setCurrentPage(1);
    getProducts().then((prods) => {
      if (!active) return;
      setAllProducts(prods || []);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [slug]);

  const matchingDbProducts = useMemo(() => {
    if (!category) return [];
    const allowed = (category.supabaseCategoryNames || []).map((n) =>
      n.toLowerCase()
    );
    return allProducts.filter((p) =>
      allowed.includes(String(p.categoryName || '').toLowerCase())
    );
  }, [allProducts, category]);

  const totalPages = Math.max(
    1,
    Math.ceil(matchingDbProducts.length / CATEGORY_PAGE_SIZE)
  );
  const safePage = Math.min(currentPage, totalPages);
  const paginatedDbProducts = useMemo(() => {
    const start = (safePage - 1) * CATEGORY_PAGE_SIZE;
    return matchingDbProducts.slice(start, start + CATEGORY_PAGE_SIZE);
  }, [matchingDbProducts, safePage]);

  const handlePageChange = (nextPage) => {
    setCurrentPage(Math.max(1, Math.min(nextPage, totalPages)));
    catalogSectionRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  if (!category) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-navy-900">Category Not Found</h1>
        <p className="mt-2 text-sm text-slate-600">
          The product category you are looking for is not available.
        </p>
        <Link
          to="/products"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Products
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-slate-50/70 pb-16">
      {/* Category Header */}
      <section className="border-b border-slate-200 bg-white py-10 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb */}
          <nav
            className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500"
            aria-label="Breadcrumb"
          >
            <Link to="/" className="hover:text-navy-900">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link to="/products" className="hover:text-navy-900">
              Products
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="font-semibold text-navy-900">{category.name}</span>
          </nav>

          <div className="mt-6 grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <Link
                to="/products"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:text-navy-900"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Products
              </Link>
              <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">
                {category.name}
              </h1>
              <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
                {category.shortDescription}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700 ring-1 ring-sky-200">
                  {category.optionsSummary}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onInquire({
                      id: category.slug,
                      name: `Category Inquiry: ${category.name}`,
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-navy-900 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-800 cursor-pointer"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  Inquire About {category.name}
                </button>
              </div>
            </div>

            <div className="flex h-48 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 p-4 lg:col-span-4">
              <img
                src={category.image}
                alt={category.name}
                className="h-full w-full object-contain"
              />
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8 space-y-12">
        {/* Multi-Media Filtration System — Packages A, B & C */}
        {category.isPackagesCategory && (
          <section>
            <div className="mb-6">
              <h2 className="text-xl font-bold text-navy-900">
                Available Packages (Includes FREE INSTALLATION)
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Choose Package A, Package B, or Package C — each shown with actual
                installation photos and complete brochure specifications.
              </p>
            </div>
            <div className="grid gap-6 md:grid-cols-3">
              {WATER_SOFTENER_PACKAGES.map((pkg) => (
                <div
                  key={pkg.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition-all hover:-translate-y-1 hover:border-sky-300 hover:shadow-lg"
                >
                  <Link
                    to={`/packages/${pkg.id}`}
                    className="relative flex h-60 items-center justify-center bg-slate-50 p-3"
                  >
                    <img
                      src={pkg.image}
                      alt={pkg.title}
                      className="h-full w-full object-contain"
                    />
                    <span className="absolute right-3 top-3 rounded-full bg-sky-600 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                      FREE INSTALLATION
                    </span>
                  </Link>
                  <div className="flex flex-1 flex-col p-6">
                    <span className="text-xs font-bold uppercase tracking-wider text-sky-700">
                      {pkg.name}
                    </span>
                    <h3 className="mt-1 text-base font-bold text-navy-900">
                      {pkg.subtitle}
                    </h3>
                    <ul className="mt-4 flex-1 space-y-1.5 text-xs text-slate-600">
                      {pkg.specifications.map((spec) => (
                        <li key={spec} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-600" />
                          <span>{spec}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-6 grid grid-cols-1 gap-2 border-t border-slate-100 pt-4 sm:grid-cols-2">
                      <Link
                        to={`/packages/${pkg.id}`}
                        className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold text-navy-900 hover:bg-slate-50"
                      >
                        View Details
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                      <button
                        type="button"
                        onClick={() =>
                          onInquire({ id: pkg.id, name: pkg.title })
                        }
                        className="inline-flex items-center justify-center gap-1 rounded-xl bg-navy-900 px-3 py-2.5 text-xs font-semibold text-white hover:bg-navy-800 cursor-pointer"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        Inquire {pkg.name}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Structured Option Groups (Capacities / Orientations / Models) */}
        {Array.isArray(category.optionGroups) &&
          category.optionGroups.map((group) => (
            <section key={group.title}>
              <div className="mb-5">
                <h2 className="text-xl font-bold text-navy-900">
                  {group.title}
                </h2>
                {group.subtitle && (
                  <p className="mt-1 text-sm text-slate-600">
                    {group.subtitle}
                  </p>
                )}
              </div>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {group.items.map((item) => (
                  <div
                    key={item.name}
                    className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition-all hover:border-sky-300 hover:shadow-md"
                  >
                    <div className="flex h-44 items-center justify-center bg-white p-4 border-b border-slate-100">
                      <img
                        src={item.image}
                        alt={item.name}
                        loading="lazy"
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <h3 className="text-sm font-bold text-navy-900">
                        {item.name}
                      </h3>
                      <p className="mt-1 flex-1 text-xs text-slate-600">
                        {item.detail}
                      </p>
                      <p className="mt-2 text-xs font-semibold text-sky-700">
                        Contact for Price
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          onInquire({
                            id: `${category.slug}-${item.name}`,
                            name: item.name,
                          })
                        }
                        className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-navy-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-navy-800 cursor-pointer"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        Inquire Now
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}

        {/* Live Supabase Catalog Products in this Category */}
        {(loading || matchingDbProducts.length > 0) && (
          <section ref={catalogSectionRef} className="scroll-mt-24">
            <div className="mb-5">
              <h2 className="text-xl font-bold text-navy-900">
                Catalog Products in {category.name}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Live products managed in our catalog under this category.
              </p>
            </div>
            <ProductGrid
              products={paginatedDbProducts}
              onInquire={onInquire}
              loading={loading}
            />
            {!loading && (
              <Pagination
                currentPage={safePage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />
            )}
          </section>
        )}
      </div>
    </div>
  );
}
