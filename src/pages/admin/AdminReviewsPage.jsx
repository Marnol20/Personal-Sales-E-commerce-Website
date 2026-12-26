import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Loader2,
  MessageSquareReply,
  RefreshCw,
  Search,
  Star,
  Trash2,
  XCircle,
} from 'lucide-react';
import {
  adminDeleteBusinessReview,
  adminListBusinessReviews,
  adminUpdateBusinessReview,
} from '../../services/reviewService';
import { StarDisplay } from '../ReviewsPage';
import { useDialog } from '../../context/DialogContext';

const STATUS_STYLES = {
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  Approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Rejected: 'bg-rose-50 text-rose-700 border-rose-200',
};

export default function AdminReviewsPage() {
  const { confirm, showSuccess, showError } = useDialog();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [ratingFilter, setRatingFilter] = useState('All');
  const [busyId, setBusyId] = useState(null);
  const [replyingId, setReplyingId] = useState(null);
  const [replyDraft, setReplyDraft] = useState('');

  const loadReviews = async () => {
    setLoading(true);
    setError('');
    const { data, error: err } = await adminListBusinessReviews();
    if (err) {
      setError(err);
    } else {
      setReviews(data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadReviews();
  }, []);

  const stats = useMemo(() => {
    const total = reviews.length;
    const pending = reviews.filter((r) => r.status === 'Pending').length;
    const approvedList = reviews.filter((r) => r.status === 'Approved');
    const rejected = reviews.filter((r) => r.status === 'Rejected').length;
    const avg =
      approvedList.length > 0
        ? (
            approvedList.reduce((s, r) => s + Number(r.rating || 0), 0) /
            approvedList.length
          ).toFixed(1)
        : '0.0';
    return {
      total,
      pending,
      approved: approvedList.length,
      rejected,
      avg,
    };
  }, [reviews]);

  const filteredReviews = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reviews.filter((r) => {
      if (statusFilter !== 'All' && r.status !== statusFilter) return false;
      if (ratingFilter !== 'All' && Number(r.rating) !== Number(ratingFilter)) {
        return false;
      }
      if (q) {
        const hay = `${r.customer_name || ''} ${r.customer_email || ''} ${
          r.comment || ''
        }`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [reviews, search, statusFilter, ratingFilter]);

  const handleStatusChange = async (id, status) => {
    await confirm({
      variant: 'save',
      title: `${status === 'Approved' ? 'Approve' : 'Reject'} Review?`,
      message:
        status === 'Approved'
          ? 'This review will become visible on the public Ratings & Reviews page.'
          : 'This review will be marked as Rejected and hidden from the public website.',
      confirmLabel: status === 'Approved' ? 'Yes, Approve' : 'Yes, Reject',
      onConfirm: async () => {
        setBusyId(id);
        const { data, error: err } = await adminUpdateBusinessReview(id, { status });
        setBusyId(null);
        if (err) {
          setError(err);
          showError(err);
          return { error: err };
        }
        if (data) {
          setReviews((prev) => prev.map((r) => (r.id === id ? data : r)));
          showSuccess(`Review marked as ${status}.`);
        }
        return true;
      },
    });
  };

  const handleSaveReply = async (id) => {
    setBusyId(id);
    const { data, error: err } = await adminUpdateBusinessReview(id, {
      admin_reply: replyDraft,
    });
    if (err) {
      setError(err);
      showError(err);
    } else if (data) {
      setReviews((prev) => prev.map((r) => (r.id === id ? data : r)));
      setReplyingId(null);
      setReplyDraft('');
      showSuccess('Admin reply saved successfully.');
    }
    setBusyId(null);
  };

  const handleDelete = async (id) => {
    await confirm({
      variant: 'delete',
      title: 'Delete Customer Review?',
      message: 'This action cannot be undone. Are you sure you want to delete this review?',
      onConfirm: async () => {
        setBusyId(id);
        const { error: err } = await adminDeleteBusinessReview(id);
        setBusyId(null);
        if (err) {
          setError(err);
          showError(err);
          return { error: err };
        }
        setReviews((prev) => prev.filter((r) => r.id !== id));
        showSuccess('Review deleted successfully.');
        return true;
      },
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-navy-900 sm:text-2xl">
            Ratings &amp; Reviews
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Approve, reject, reply to, or delete customer reviews for Cebu
            Plumbing.
          </p>
        </div>
        <button
          type="button"
          onClick={loadReviews}
          className="inline-flex w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-navy-900 shadow-xs transition-colors hover:bg-slate-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5 sm:gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Total Reviews</p>
          <p className="mt-1 text-2xl font-bold text-navy-900">{stats.total}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Avg. Rating</p>
          <p className="mt-1 flex items-center gap-1.5 text-2xl font-bold text-navy-900">
            {stats.avg}
            <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Pending</p>
          <p className="mt-1 text-2xl font-bold text-amber-600">
            {stats.pending}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Approved</p>
          <p className="mt-1 text-2xl font-bold text-emerald-600">
            {stats.approved}
          </p>
        </div>
        <div className="col-span-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:col-span-1">
          <p className="text-xs font-medium text-slate-500">Rejected</p>
          <p className="mt-1 text-2xl font-bold text-rose-600">
            {stats.rejected}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by customer name, email, or message..."
            className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm text-navy-900 outline-none focus:border-sky-500"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-navy-900 outline-none focus:border-sky-500"
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
          <select
            value={ratingFilter}
            onChange={(e) => setRatingFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-navy-900 outline-none focus:border-sky-500"
          >
            <option value="All">All Ratings</option>
            <option value="5">5 Stars</option>
            <option value="4">4 Stars</option>
            <option value="3">3 Stars</option>
            <option value="2">2 Stars</option>
            <option value="1">1 Star</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          {error}
        </div>
      )}

      {/* Reviews List */}
      {loading ? (
        <div className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white py-16 text-sm text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin text-sky-600" />
          Loading reviews...
        </div>
      ) : filteredReviews.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white py-14 text-center text-sm text-slate-500">
          No customer reviews match your filters.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredReviews.map((review) => {
            const isBusy = busyId === review.id;
            const isReplying = replyingId === review.id;

            return (
              <div
                key={review.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-navy-900">
                        {review.customer_name || 'Anonymous Customer'}
                      </span>
                      <span className="text-xs text-slate-500">
                        ({review.customer_email})
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                          STATUS_STYLES[review.status] || STATUS_STYLES.Pending
                        }`}
                      >
                        {review.status}
                      </span>
                    </div>
                    <div className="mt-1.5 flex items-center gap-2">
                      <StarDisplay rating={review.rating} size="sm" />
                      <span className="text-xs text-slate-400">
                        {new Date(review.created_at).toLocaleString('en-PH', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap items-center gap-2">
                    {review.status !== 'Approved' && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleStatusChange(review.id, 'Approved')}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-50"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Approve
                      </button>
                    )}
                    {review.status !== 'Rejected' && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleStatusChange(review.id, 'Rejected')}
                        className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-100 disabled:opacity-50"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Reject
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => {
                        if (isReplying) {
                          setReplyingId(null);
                          setReplyDraft('');
                        } else {
                          setReplyingId(review.id);
                          setReplyDraft(review.admin_reply || '');
                        }
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-navy-900 transition-colors hover:bg-slate-50"
                    >
                      <MessageSquareReply className="h-3.5 w-3.5" />
                      {review.admin_reply ? 'Edit Reply' : 'Reply'}
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleDelete(review.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100 disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </div>

                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                  {review.comment}
                </p>

                {review.admin_reply && !isReplying && (
                  <div className="mt-3 rounded-xl border border-sky-100 bg-sky-50/70 p-3 text-xs text-slate-700">
                    <span className="font-bold text-navy-900">Admin Reply: </span>
                    {review.admin_reply}
                  </div>
                )}

                {isReplying && (
                  <div className="mt-3 space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <textarea
                      rows={3}
                      value={replyDraft}
                      onChange={(e) => setReplyDraft(e.target.value)}
                      placeholder="Write an official response from Cebu Plumbing..."
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-navy-900 outline-none focus:border-sky-500"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleSaveReply(review.id)}
                        className="rounded-lg bg-navy-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-navy-800 disabled:opacity-50"
                      >
                        Save Reply
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setReplyingId(null);
                          setReplyDraft('');
                        }}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
