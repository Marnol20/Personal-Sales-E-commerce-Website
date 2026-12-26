import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ChevronRight,
  Loader2,
  Package,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import {
  adminDeleteProduct,
  adminGetCategoryWithProducts,
} from '../../services/adminService';
import { formatPrice } from '../../components/ProductCard';
import { useDialog } from '../../context/DialogContext';

export default function AdminCategoryDetailPage() {
  const { confirm, showSuccess, showError } = useDialog();
  const { categoryId } = useParams();
  const navigate = useNavigate();

  const [category, setCategory] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [availabilityFilter, setAvailabilityFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    const res = await adminGetCategoryWithProducts(categoryId);
    if (res.error) setError(res.error);
    setCategory(res.category);
    setProducts(res.products);
    setLoading(false);
  }, [categoryId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleDeleteProduct = async (product) => {
    await confirm({
      variant: 'delete',
      title: 'Delete Product?',
      message: `Are you sure you want to delete "${product.name}"? This action cannot be undone.`,
      onConfirm: async () => {
        const res = await adminDeleteProduct(product.id);
        if (!res.success) {
          const msg = res.error || 'Failed to delete product.';
          setError(msg);
          showError(msg);
          return { error: msg };
        }
        setProducts((prev) => prev.filter((p) => p.id !== product.id));
        showSuccess(`"${product.name}" deleted.`);
        return true;
      },
    });
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = products.filter((p) => {
      const matchesSearch =
        !q ||
        String(p.name || '').toLowerCase().includes(q) ||
        String(p.description || '').toLowerCase().includes(q);

      const avail = String(p.availability || '').toLowerCase();
      let matchesAvailability = true;
      if (availabilityFilter === 'in-stock') {
        matchesAvailability = avail.includes('in stock') || avail.includes('available');
      } else if (availabilityFilter === 'inquire') {
        matchesAvailability = avail.includes('inquire');
      } else if (availabilityFilter === 'out-of-stock') {
        matchesAvailability =
          avail.includes('out of stock') || avail.includes('unavailable');
      }

      return matchesSearch && matchesAvailability;
    });

    const sorted = [...list];
    if (sortBy === 'name-asc') {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === 'name-desc') {
      sorted.sort((a, b) => b.name.localeCompare(a.name));
    } else if (sortBy === 'price-asc') {
      sorted.sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
    }
    return sorted;
  }, [products, searchQuery, availabilityFilter, sortBy]);

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2.5 py-20 text-sm text-slate-500">
        <Loader2 className="h-5 w-5 animate-spin text-navy-800" />
        Loading category products...
      </div>
    );
  }

  if (!category) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
        <h1 className="text-lg font-bold text-navy-900">Category Not Found</h1>
        <p className="mt-1 text-sm text-slate-500">
          This category may have been deleted.
        </p>
        <Link
          to="/admin/categories"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-navy-900 px-4 py-2.5 text-xs font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Categories
        </Link>
      </div>
    );
  }

  return (
    <div className="min-w-0 space-y-6">
      {/* Breadcrumb & Back */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500"
        >
          <Link to="/admin/dashboard" className="hover:text-navy-900">
            Dashboard
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
          <Link to="/admin/categories" className="hover:text-navy-900">
            Categories
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
          <span className="font-semibold text-navy-900">{category.name}</span>
        </nav>

        <Link
          to="/admin/categories"
          className="inline-flex w-fit items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-navy-800 hover:bg-slate-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Categories
        </Link>
      </div>

      {/* Category Header Card */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="grid items-center gap-5 p-5 sm:p-6 md:grid-cols-12">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100 md:col-span-3">
            {category.image_url ? (
              <img
                src={category.image_url}
                alt={category.name}
                className="aspect-[16/10] h-full w-full object-cover"
              />
            ) : (
              <div className="flex aspect-[16/10] items-center justify-center text-slate-400">
                <Package className="h-8 w-8" />
              </div>
            )}
          </div>

          <div className="min-w-0 md:col-span-6">
            <span className="inline-block rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-800">
              {products.length} {products.length === 1 ? 'Product' : 'Products'}
            </span>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-navy-900">
              {category.name}
            </h1>
            {category.description && (
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                {category.description}
              </p>
            )}
          </div>

          <div className="flex md:col-span-3 md:justify-end">
            <button
              type="button"
              onClick={() =>
                navigate(`/admin/products?add=1&category=${encodeURIComponent(category.id)}`)
              }
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-navy-900 px-4 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-navy-800 md:w-auto cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Add Product
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Search, Filter & Sort Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search products in ${category.name}...`}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pl-10 pr-4 text-sm focus:border-navy-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={availabilityFilter}
              onChange={(e) => setAvailabilityFilter(e.target.value)}
              aria-label="Filter by availability"
              className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-semibold text-slate-700 focus:border-navy-600 focus:bg-white focus:outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="in-stock">In Stock / Available</option>
              <option value="inquire">Inquire for Availability</option>
              <option value="out-of-stock">Out of Stock</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort products"
              className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-semibold text-slate-700 focus:border-navy-600 focus:bg-white focus:outline-none"
            >
              <option value="newest">Sort: Newest</option>
              <option value="name-asc">Name: A to Z</option>
              <option value="name-desc">Name: Z to A</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        <p className="mt-3 text-xs font-medium text-slate-500">
          Showing {filteredProducts.length} of {products.length}{' '}
          {products.length === 1 ? 'product' : 'products'}
        </p>
      </div>

      {/* Products Grid or Empty State */}
      {filteredProducts.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white py-16 text-center shadow-xs">
          <Package className="mx-auto h-9 w-9 text-slate-300" />
          <h2 className="mt-3 text-base font-bold text-navy-900">
            No products found in this category.
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            {products.length === 0
              ? 'Add your first product to this category to display it on the website.'
              : 'Try adjusting your search keyword or status filter.'}
          </p>
          <button
            type="button"
            onClick={() =>
              navigate(`/admin/products?add=1&category=${encodeURIComponent(category.id)}`)
            }
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-navy-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-navy-800 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add Product
          </button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product) => {
            const plainDesc = String(product.description || '')
              .replace(/<[^>]+>/g, ' ')
              .replace(/\s+/g, ' ')
              .trim();

            return (
              <article
                key={product.id}
                className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition-all hover:border-sky-200 hover:shadow-md"
              >
                <div className="relative aspect-[4/3] bg-slate-100">
                  {product.image_url ? (
                    <img
                      src={product.image_url}
                      alt={product.name}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-slate-300">
                      <Package className="h-8 w-8" />
                    </div>
                  )}
                  <span className="absolute right-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-navy-800 shadow-xs">
                    {product.availability || 'Inquire'}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <h3 className="text-base font-bold text-navy-900 line-clamp-2">
                    {product.name}
                  </h3>
                  <p className="mt-1 text-sm font-semibold text-sky-700">
                    {formatPrice(product.price)}
                  </p>
                  {plainDesc && (
                    <p className="mt-2 text-xs leading-relaxed text-slate-500 line-clamp-2">
                      {plainDesc}
                    </p>
                  )}

                  <div className="mt-auto grid grid-cols-2 gap-2 border-t border-slate-100 pt-4">
                    <button
                      type="button"
                      onClick={() =>
                        navigate(`/admin/products?edit=${encodeURIComponent(product.id)}`)
                      }
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-navy-800 hover:bg-slate-50 cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit Product
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteProduct(product)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
