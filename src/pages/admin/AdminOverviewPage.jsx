import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  CheckCircle2,
  Clock,
  FolderTree,
  Inbox,
  Loader2,
  Package,
  Plus,
  RefreshCw,
  Star,
} from 'lucide-react';
import { fetchDashboardOverview } from '../../services/adminService';
import { formatPrice } from '../../components/ProductCard';

const STATUS_BADGE = {
  Pending: 'bg-amber-50 text-amber-800 border-amber-200',
  Contacted: 'bg-sky-50 text-sky-800 border-sky-200',
  Completed: 'bg-emerald-50 text-emerald-800 border-emerald-200',
};

export default function AdminOverviewPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const res = await fetchDashboardOverview();
    setData(res);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center gap-2.5 py-20 text-sm text-slate-500">
        <Loader2 className="h-5 w-5 animate-spin text-navy-800" />
        Loading live dashboard metrics...
      </div>
    );
  }

  const { stats, recentInquiries, recentProducts, recentReviews = [], error } = data;

  const statCards = [
    { label: 'Total Products', value: stats.totalProducts, icon: Package, accent: 'text-navy-700' },
    { label: 'Total Categories', value: stats.totalCategories, icon: FolderTree, accent: 'text-navy-700' },
    { label: 'Total Inquiries', value: stats.totalInquiries, icon: Inbox, accent: 'text-navy-700' },
    { label: 'New Inquiries (24h)', value: stats.newInquiries, icon: Bell, accent: 'text-sky-600' },
    { label: 'Pending Inquiries', value: stats.pendingInquiries, icon: Clock, accent: 'text-amber-600' },
    { label: 'Completed Inquiries', value: stats.completedInquiries, icon: CheckCircle2, accent: 'text-emerald-600' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-navy-900">
            Dashboard Overview
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Live business metrics from your connected Supabase database.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={load}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-navy-800 hover:bg-slate-50 cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
          <Link
            to="/admin/products"
            className="inline-flex items-center gap-1.5 rounded-xl bg-navy-900 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-800"
          >
            <Plus className="h-3.5 w-3.5" />
            Manage Products
          </Link>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
          {error}
        </div>
      )}

      {/* 6 Live Stat Cards */}
      <div className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 sm:gap-4 md:grid-cols-3 xl:grid-cols-6">
        {statCards.map(({ label, value, icon: Icon, accent }) => (
          <div
            key={label}
            className="flex h-full min-w-0 flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs font-medium leading-snug text-slate-500">
                {label}
              </span>
              <Icon className={`h-4 w-4 shrink-0 ${accent}`} />
            </div>
            <p className="mt-2.5 text-2xl font-bold text-navy-900">{value}</p>
          </div>
        ))}
      </div>

      {/* Review Statistics Row */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Total Reviews</span>
            <Star className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-navy-900">{stats.totalReviews || 0}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Avg. Business Rating</span>
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-navy-900">
            {(stats.averageRating || 0).toFixed(1)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <span className="text-xs font-medium text-slate-500">Pending Reviews</span>
          <p className="mt-2 text-2xl font-bold text-amber-700">{stats.pendingReviews || 0}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <span className="text-xs font-medium text-slate-500">Approved / Rejected</span>
          <p className="mt-2 text-2xl font-bold text-emerald-700">
            {stats.approvedReviews || 0}{' '}
            <span className="text-base font-semibold text-rose-600">
              / {stats.rejectedReviews || 0}
            </span>
          </p>
        </div>
      </div>

      {/* Recent Inquiries & Recent Products */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5 lg:col-span-7">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
            <h2 className="text-base font-bold text-navy-900">
              Recent Customer Inquiries
            </h2>
            <Link
              to="/admin/inquiries"
              className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-sky-700 hover:text-navy-900"
            >
              View all
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentInquiries.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500">
              No customer inquiries yet.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {recentInquiries.map((inq) => (
                <li
                  key={inq.id}
                  className="flex flex-col gap-2 py-3.5 sm:flex-row sm:items-start sm:justify-between sm:gap-4"
                >
                  <div className="min-w-0 flex-1">
                    <p className="break-words text-sm font-semibold text-navy-900">
                      {inq.customer_name}
                    </p>
                    <p className="break-all text-xs text-slate-500">
                      {inq.contact}
                    </p>
                    <p className="mt-1 break-words text-xs text-slate-600 line-clamp-2">
                      {inq.message}
                    </p>
                  </div>
                  <span
                    className={`w-fit shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                      STATUS_BADGE[inq.status] || STATUS_BADGE.Pending
                    }`}
                  >
                    {inq.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5 lg:col-span-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
            <h2 className="text-base font-bold text-navy-900">
              Recent Products
            </h2>
            <Link
              to="/admin/products"
              className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:text-navy-900"
            >
              Manage
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentProducts.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500">
              No products added in Supabase yet.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {recentProducts.map((prod) => (
                <li
                  key={prod.id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                      {prod.image_url && (
                        <img
                          src={prod.image_url}
                          alt={prod.name}
                          className="h-full w-full object-cover"
                        />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-navy-900">
                        {prod.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {prod.categories?.name || 'Uncategorized'}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 text-xs font-semibold text-navy-800">
                    {formatPrice(prod.price)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      {/* Recent Customer Reviews */}
      <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
          <h2 className="text-base font-bold text-navy-900">
            Recent Customer Reviews
          </h2>
          <Link
            to="/admin/reviews"
            className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:text-navy-900"
          >
            Manage reviews
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        {recentReviews.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            No customer reviews submitted yet.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {recentReviews.map((rev) => (
              <li
                key={rev.id}
                className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-navy-900">
                    {rev.customer_name || 'Anonymous Customer'}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600 line-clamp-1">
                    {rev.comment}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="text-xs font-bold text-amber-600">
                    {rev.rating} ★
                  </span>
                  <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                    {rev.status}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
