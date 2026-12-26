import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { getCategories, getProducts } from '../services/productService';
import ProductGrid from '../components/ProductGrid';
import Pagination from '../components/Pagination';

const PRODUCTS_PER_PAGE = 12;

export default function ProductsPage({ onInquire }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const listingTopRef = useRef(null);

  const selectedCategory = searchParams.get('category') || 'all';
  const searchQuery = searchParams.get('q') || '';
  const pageParam = Math.max(1, Number(searchParams.get('page')) || 1);
  const [sortBy, setSortBy] = useState('featured');

  useEffect(() => {
    let active = true;
    Promise.all([getCategories(), getProducts()]).then(([cats, prods]) => {
      if (!active) return;
      setCategories(cats);
      setProducts(prods);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const updateParams = (updates, resetPage = true) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (!value || value === 'all') {
        next.delete(key);
      } else {
        next.set(key, String(value));
      }
    });
    if (resetPage && updates.page === undefined) {
      next.delete('page');
    }
    setSearchParams(next, { replace: true });
  };

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = products.filter((product) => {
      const matchesCategory =
        selectedCategory === 'all' || product.categoryId === selectedCategory;
      const matchesSearch =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.categoryName.toLowerCase().includes(query) ||
        (product.shortDescription &&
          product.shortDescription.toLowerCase().includes(query));

      return matchesCategory && matchesSearch;
    });

    const sorted = [...filtered];
    if (sortBy === 'name-asc') {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === 'name-desc') {
      sorted.sort((a, b) => b.name.localeCompare(a.name));
    } else if (sortBy === 'price-asc') {
      sorted.sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
    } else {
      sorted.sort((a, b) => Number(b.featured) - Number(a.featured));
    }

    return sorted;
  }, [products, selectedCategory, searchQuery, sortBy]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / PRODUCTS_PER_PAGE)
  );
  const currentPage = Math.min(pageParam, totalPages);
  const startIndex = (currentPage - 1) * PRODUCTS_PER_PAGE;
  const paginatedProducts = useMemo(
    () =>
      filteredProducts.slice(startIndex, startIndex + PRODUCTS_PER_PAGE),
    [filteredProducts, startIndex]
  );

  const handlePageChange = (nextPage) => {
    const clamped = Math.max(1, Math.min(nextPage, totalPages));
    updateParams({ page: clamped === 1 ? '' : clamped }, false);
    if (listingTopRef.current) {
      listingTopRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="bg-slate-50/60 py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="pb-6">
          <span className="text-xs font-semibold uppercase tracking-widest text-sky-700">
            Cebu Plumbing Services and Supplies
          </span>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
            Product Catalog
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base">
            Browse water refilling station equipment, reverse osmosis machines,
            water softeners, filtration systems, heaters, tanks, pumps, and
            plumbing supplies.
          </p>
        </div>

        {/* Elevated Search, Sort & Category Filter Card */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => updateParams({ q: e.target.value })}
                placeholder="Search products by name..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-9 text-sm text-slate-800 placeholder:text-slate-400 transition-colors focus:border-navy-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy-100"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => updateParams({ q: '' })}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              <SlidersHorizontal className="h-4 w-4 text-slate-400" />
              <label htmlFor="sort-select" className="text-xs font-medium text-slate-500">
                Sort by:
              </label>
              <select
                id="sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm font-medium text-slate-700 focus:border-navy-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy-100"
              >
                <option value="featured">Featured</option>
                <option value="name-asc">Name: A to Z</option>
                <option value="name-desc">Name: Z to A</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => updateParams({ category: 'all' })}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-navy-800 text-white shadow-xs'
                  : 'border border-slate-200 bg-white text-slate-600 hover:border-navy-200 hover:bg-slate-50 hover:text-navy-800'
              }`}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => updateParams({ category: cat.id })}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  selectedCategory === cat.id
                    ? 'bg-navy-800 text-white shadow-xs'
                    : 'border border-slate-200 bg-white text-slate-600 hover:border-navy-200 hover:bg-slate-50 hover:text-navy-800'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Results Count */}
        <div ref={listingTopRef} className="scroll-mt-24 pt-6">
          <p className="text-xs font-medium text-slate-500">
            {filteredProducts.length === 0
              ? 'Showing 0 products'
              : `Showing ${startIndex + 1}–${Math.min(
                  startIndex + PRODUCTS_PER_PAGE,
                  filteredProducts.length
                )} of ${filteredProducts.length} ${
                  filteredProducts.length === 1 ? 'product' : 'products'
                }`}
          </p>
        </div>

        {/* Product Grid */}
        {loading || filteredProducts.length > 0 ? (
          <div className="mt-4">
            <ProductGrid
              products={paginatedProducts}
              onInquire={onInquire}
              loading={loading}
            />
            {!loading && (
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />
            )}
          </div>
        ) : (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <h2 className="text-base font-semibold text-navy-900">
              No matching products found
            </h2>
            <p className="mt-1.5 text-sm text-slate-500">
              Try adjusting your search keyword or selecting a different category.
            </p>
            <button
              type="button"
              onClick={() => updateParams({ category: 'all', q: '' })}
              className="mt-4 rounded-lg bg-navy-800 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-700 cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
