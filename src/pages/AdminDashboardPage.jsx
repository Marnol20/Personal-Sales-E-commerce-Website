import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Bell,
  CheckCircle2,
  Clock,
  Eye,
  Inbox,
  Loader2,
  LogOut,
  PhoneCall,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useDialog } from '../context/DialogContext';
import { supabase } from '../lib/supabase';
import {
  INQUIRY_STATUSES,
  deleteInquiry,
  fetchAllInquiries,
  updateInquiryStatus,
} from '../services/inquiryService';

const STATUS_STYLES = {
  Pending: 'bg-amber-50 text-amber-800 border-amber-200',
  Contacted: 'bg-sky-50 text-sky-800 border-sky-200',
  Completed: 'bg-emerald-50 text-emerald-800 border-emerald-200',
};

function formatDateTime(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('en-PH', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

function isWithinLast24Hours(iso) {
  if (!iso) return false;
  return Date.now() - new Date(iso).getTime() <= 24 * 60 * 60 * 1000;
}

export default function AdminDashboardPage() {
  const { user, signOut } = useAuth();
  const { confirm, showSuccess, showError } = useDialog();
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortOrder, setSortOrder] = useState('newest');
  const [selectedInquiry, setSelectedInquiry] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [newArrivalCount, setNewArrivalCount] = useState(0);

  const loadInquiries = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError('');

    const { data, error: fetchError } = await fetchAllInquiries();
    if (fetchError) {
      setError(fetchError);
    } else {
      setInquiries(data);
      setNewArrivalCount(0);
    }

    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    loadInquiries(false);
  }, [loadInquiries]);

  // Real-time subscription for newly submitted customer inquiries
  useEffect(() => {
    if (!supabase) return;

    const channel = supabase
      .channel('inquiries-admin-realtime')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'inquiries' },
        (payload) => {
          if (payload.new) {
            setInquiries((prev) => {
              if (prev.some((i) => i.id === payload.new.id)) return prev;
              return [payload.new, ...prev];
            });
            setNewArrivalCount((c) => c + 1);
          }
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'inquiries' },
        (payload) => {
          if (payload.new) {
            setInquiries((prev) =>
              prev.map((i) => (i.id === payload.new.id ? payload.new : i))
            );
          }
        }
      )
      .on(
        'postgres_changes',
        { event: 'DELETE', schema: 'public', table: 'inquiries' },
        (payload) => {
          if (payload.old?.id) {
            setInquiries((prev) => prev.filter((i) => i.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const stats = useMemo(() => {
    const total = inquiries.length;
    const pending = inquiries.filter((i) => i.status === 'Pending').length;
    const contacted = inquiries.filter((i) => i.status === 'Contacted').length;
    const completed = inquiries.filter((i) => i.status === 'Completed').length;
    const recentNew = inquiries.filter(
      (i) => i.status === 'Pending' && isWithinLast24Hours(i.created_at)
    ).length;

    return { total, recentNew, pending, contacted, completed };
  }, [inquiries]);

  const filteredInquiries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = inquiries.filter((item) => {
      const matchesStatus =
        statusFilter === 'All' || item.status === statusFilter;
      const matchesQuery =
        !q ||
        String(item.customer_name || '').toLowerCase().includes(q) ||
        String(item.contact || '').toLowerCase().includes(q) ||
        String(item.message || '').toLowerCase().includes(q) ||
        String(item.id || '').toLowerCase().includes(q);

      return matchesStatus && matchesQuery;
    });

    return [...list].sort((a, b) => {
      const timeA = new Date(a.created_at).getTime();
      const timeB = new Date(b.created_at).getTime();
      return sortOrder === 'newest' ? timeB - timeA : timeA - timeB;
    });
  }, [inquiries, searchQuery, statusFilter, sortOrder]);

  const handleStatusChange = async (id, nextStatus) => {
    setUpdatingId(id);
    const res = await updateInquiryStatus(id, nextStatus);
    setUpdatingId(null);

    if (!res.success) {
      setError(res.error || 'Failed to update status.');
      return;
    }

    setInquiries((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: nextStatus } : item
      )
    );
    if (selectedInquiry?.id === id) {
      setSelectedInquiry((prev) => ({ ...prev, status: nextStatus }));
    }
  };

  const handleDelete = async (item) => {
    await confirm({
      variant: 'delete',
      title: 'Delete Customer Inquiry?',
      message: `Are you sure you want to delete the inquiry from "${item.customer_name}"? This action cannot be undone.`,
      onConfirm: async () => {
        setUpdatingId(item.id);
        const res = await deleteInquiry(item.id);
        setUpdatingId(null);

        if (!res.success) {
          const msg = res.error || 'Failed to delete inquiry.';
          setError(msg);
          showError(msg);
          return { error: msg };
        }

        setInquiries((prev) => prev.filter((i) => i.id !== item.id));
        if (selectedInquiry?.id === item.id) {
          setSelectedInquiry(null);
        }
        showSuccess('Customer inquiry deleted.');
        return true;
      },
    });
  };

  return (
    <div className="min-w-0 space-y-6">
      <div className="min-w-0">
        {/* Top Bar */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl bg-navy-900 p-6 text-white shadow-sm sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
                Inquiries Management Dashboard
              </h1>
              {(stats.recentNew > 0 || newArrivalCount > 0) && (
                <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/20 px-2.5 py-0.5 text-xs font-semibold text-sky-300 ring-1 ring-sky-400/30">
                  <Bell className="h-3.5 w-3.5" />
                  {newArrivalCount > 0
                    ? `${newArrivalCount} new`
                    : `${stats.recentNew} new (24h)`}
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-slate-300">
              Signed in as <span className="font-medium text-white">{user?.email}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => loadInquiries(true)}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/20 cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <button
              type="button"
              onClick={signOut}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-navy-900 transition-colors hover:bg-slate-100 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Logout
            </button>
          </div>
        </div>

        {/* Overview Stat Cards */}
        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-medium">Total Inquiries</span>
              <Inbox className="h-4 w-4 text-navy-700" />
            </div>
            <p className="mt-2 text-2xl font-bold text-navy-900">{stats.total}</p>
          </div>

          <div className="rounded-2xl border border-sky-200 bg-sky-50/60 p-4 shadow-xs">
            <div className="flex items-center justify-between text-sky-800">
              <span className="text-xs font-medium">New Inquiries (24h)</span>
              <Bell className="h-4 w-4 text-sky-600" />
            </div>
            <p className="mt-2 text-2xl font-bold text-navy-900">{stats.recentNew}</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-medium">Pending</span>
              <Clock className="h-4 w-4 text-amber-600" />
            </div>
            <p className="mt-2 text-2xl font-bold text-navy-900">{stats.pending}</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-medium">Contacted</span>
              <PhoneCall className="h-4 w-4 text-sky-600" />
            </div>
            <p className="mt-2 text-2xl font-bold text-navy-900">{stats.contacted}</p>
          </div>

          <div className="col-span-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs lg:col-span-1">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-medium">Completed</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="mt-2 text-2xl font-bold text-navy-900">{stats.completed}</p>
          </div>
        </div>

        {/* Error Banner */}
        {error && (
          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            <span>{error}</span>
          </div>
        )}

        {/* Search, Filter & Sort Controls */}
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by customer name, phone, or email..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-4 text-sm text-slate-800 placeholder:text-slate-400 focus:border-navy-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy-100"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex flex-wrap gap-1.5">
                {['All', ...INQUIRY_STATUSES].map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setStatusFilter(status)}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      statusFilter === status
                        ? 'bg-navy-800 text-white'
                        : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>

              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                aria-label="Sort inquiries"
                className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-semibold text-slate-700 focus:border-navy-600 focus:bg-white focus:outline-none"
              >
                <option value="newest">Sort: Newest First</option>
                <option value="oldest">Sort: Oldest First</option>
              </select>
            </div>
          </div>
        </div>

        {/* Inquiries Table */}
        <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          {loading ? (
            <div className="flex items-center justify-center gap-2.5 py-16 text-sm text-slate-500">
              <Loader2 className="h-5 w-5 animate-spin text-navy-700" />
              Loading customer inquiries...
            </div>
          ) : filteredInquiries.length === 0 ? (
            <div className="py-16 text-center">
              <Inbox className="mx-auto h-8 w-8 text-slate-300" />
              <p className="mt-2 text-sm font-semibold text-navy-900">
                No inquiries found
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Adjust your search or status filter, or wait for new customer submissions.
              </p>
            </div>
          ) : (
            <>
              {/* Mobile Card View */}
              <ul className="divide-y divide-slate-100 md:hidden">
                {filteredInquiries.map((item) => (
                  <li key={item.id} className="space-y-3 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="break-words text-sm font-bold text-navy-900">
                          {item.customer_name}
                        </p>
                        <p className="break-all text-xs text-slate-500">
                          {item.contact}
                        </p>
                      </div>
                      <select
                        value={item.status}
                        disabled={updatingId === item.id}
                        onChange={(e) =>
                          handleStatusChange(item.id, e.target.value)
                        }
                        aria-label={`Change status for ${item.customer_name}`}
                        className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-semibold focus:outline-none cursor-pointer ${
                          STATUS_STYLES[item.status] || STATUS_STYLES.Pending
                        }`}
                      >
                        {INQUIRY_STATUSES.map((s) => (
                          <option key={s} value={s} className="bg-white text-slate-800">
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                    <p className="break-words text-xs leading-relaxed text-slate-600 line-clamp-3">
                      {item.message}
                    </p>
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span className="text-[11px] text-slate-400">
                        {formatDateTime(item.created_at)}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedInquiry(item)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-navy-800"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </button>
                        <button
                          type="button"
                          disabled={updatingId === item.id}
                          onClick={() => handleDelete(item)}
                          className="rounded-lg border border-red-200 bg-white p-1.5 text-red-600"
                          aria-label={`Delete inquiry from ${item.customer_name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Desktop Table View */}
              <div className="hidden overflow-x-auto md:block">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-3.5">Inquiry ID</th>
                    <th className="px-4 py-3.5">Customer Name</th>
                    <th className="px-4 py-3.5">Contact Info</th>
                    <th className="px-4 py-3.5">Message</th>
                    <th className="px-4 py-3.5">Date Submitted</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredInquiries.map((item) => (
                    <tr
                      key={item.id}
                      className="transition-colors hover:bg-slate-50/80"
                    >
                      <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs text-slate-500">
                        {String(item.id).slice(0, 8)}…
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-navy-900">
                        {item.customer_name}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-600">
                        {item.contact}
                      </td>
                      <td className="max-w-xs px-4 py-3.5 text-xs text-slate-600">
                        <p className="line-clamp-2">{item.message}</p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-500">
                        {formatDateTime(item.created_at)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <select
                          value={item.status}
                          disabled={updatingId === item.id}
                          onChange={(e) =>
                            handleStatusChange(item.id, e.target.value)
                          }
                          aria-label={`Change status for ${item.customer_name}`}
                          className={`rounded-full border px-2.5 py-1 text-xs font-semibold focus:outline-none cursor-pointer ${
                            STATUS_STYLES[item.status] || STATUS_STYLES.Pending
                          }`}
                        >
                          {INQUIRY_STATUSES.map((s) => (
                            <option key={s} value={s} className="bg-white text-slate-800">
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedInquiry(item)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-navy-800 hover:bg-slate-50 cursor-pointer"
                            title="View full inquiry"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View
                          </button>
                          <button
                            type="button"
                            disabled={updatingId === item.id}
                            onClick={() => handleDelete(item)}
                            className="inline-flex items-center justify-center rounded-lg border border-red-200 bg-white p-1.5 text-red-600 hover:bg-red-50 cursor-pointer"
                            title="Delete inquiry"
                            aria-label={`Delete inquiry from ${item.customer_name}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            </>
          )}
        </div>
      </div>

      {/* View Full Inquiry Details Modal */}
      {selectedInquiry && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <button
              type="button"
              onClick={() => setSelectedInquiry(null)}
              className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
              aria-label="Close inquiry details"
            >
              <X className="h-5 w-5" />
            </button>

            <span
              className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                STATUS_STYLES[selectedInquiry.status] || STATUS_STYLES.Pending
              }`}
            >
              {selectedInquiry.status}
            </span>
            <h2 className="mt-2 text-lg font-bold text-navy-900">
              {selectedInquiry.customer_name}
            </h2>
            <p className="mt-0.5 font-mono text-xs text-slate-400">
              ID: {selectedInquiry.id}
            </p>

            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="text-xs font-medium text-slate-500">
                  Contact Information
                </dt>
                <dd className="font-semibold text-navy-900">
                  {selectedInquiry.contact}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">
                  Date Submitted
                </dt>
                <dd className="text-slate-700">
                  {formatDateTime(selectedInquiry.created_at)}
                </dd>
              </div>
              {selectedInquiry.product_name && (
                <div>
                  <dt className="text-xs font-medium text-slate-500">
                    Product / Topic
                  </dt>
                  <dd className="text-slate-700">
                    {selectedInquiry.product_name}
                  </dd>
                </div>
              )}
              <div>
                <dt className="text-xs font-medium text-slate-500">
                  Inquiry Message
                </dt>
                <dd className="mt-1 whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm text-slate-700">
                  {selectedInquiry.message}
                </dd>
              </div>
            </dl>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-4">
              <div className="flex flex-wrap gap-1.5">
                {INQUIRY_STATUSES.map((status) => (
                  <button
                    key={status}
                    type="button"
                    disabled={
                      updatingId === selectedInquiry.id ||
                      selectedInquiry.status === status
                    }
                    onClick={() =>
                      handleStatusChange(selectedInquiry.id, status)
                    }
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      selectedInquiry.status === status
                        ? 'bg-navy-900 text-white'
                        : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    Mark {status}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => handleDelete(selectedInquiry)}
                className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
