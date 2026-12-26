import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Loader2,
  MessageSquare,
  Send,
  ShieldCheck,
  Star,
  User,
} from 'lucide-react';
import {
  getApprovedBusinessReviews,
  submitBusinessReview,
} from '../services/reviewService';
import { useDialog } from '../context/DialogContext';

const PAGE_SIZE = 6;

export function StarDisplay({ rating = 0, size = 'sm' }) {
  const rounded = Math.round(Number(rating) || 0);
  const iconClass =
    size === 'lg' ? 'h-5 w-5' : size === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5';

  return (
    <div
      className="inline-flex items-center gap-0.5"
      aria-label={`${rating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`${iconClass} ${
            star <= rounded
              ? 'fill-amber-400 text-amber-400'
              : 'fill-slate-100 text-slate-300'
          }`}
        />
      ))}
    </div>
  );
}

export default function ReviewsPage() {
  const { confirm, showSuccess, showError } = useDialog();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // Submission form state
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      const { data } = await getApprovedBusinessReviews();
      if (active) {
        setReviews(data || []);
        setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => {
    const count = reviews.length;
    const avg =
      count > 0
        ? (
            reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) / count
          ).toFixed(1)
        : '0.0';
    const breakdown = [5, 4, 3, 2, 1].map((star) => {
      const n = reviews.filter((r) => Number(r.rating) === star).length;
      return {
        star,
        count: n,
        percent: count > 0 ? Math.round((n / count) * 100) : 0,
      };
    });
    return { count, avg, breakdown };
  }, [reviews]);

  const visibleReviews = useMemo(
    () => reviews.slice(0, visibleCount),
    [reviews, visibleCount]
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitted(false);

    await confirm({
      variant: 'submit',
      title: 'Submit Your Review?',
      message: `Please confirm that you want to submit your ${rating}-star review for Cebu Plumbing.`,
      onConfirm: async () => {
        setSubmitting(true);
        const { error: submitError } = await submitBusinessReview({
          customerName,
          customerEmail,
          rating,
          comment,
        });
        setSubmitting(false);

        if (submitError) {
          setError(submitError);
          showError(submitError);
          return { error: submitError };
        }

        setSubmitted(true);
        setCustomerName('');
        setCustomerEmail('');
        setComment('');
        setRating(5);
        showSuccess('Thank you! Your review has been submitted for approval.', 'Review Submitted');
        return true;
      },
    });
  };

  return (
    <div className="bg-slate-50/70">
      {/* Page Header */}
      <section className="border-b border-slate-200 bg-navy-950 py-12 text-white sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-500/15 px-3 py-1 text-xs font-semibold tracking-wide text-sky-300 ring-1 ring-sky-400/30">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              Customer Feedback
            </span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Ratings &amp; Reviews
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
              Read verified feedback from customers across Cebu Plumbing&apos;s
              water treatment supplies, plumbing services, and water refilling
              station setups — or share your own experience with us.
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        {/* Overall Business Rating Summary Card */}
        <div className="mb-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
          <div className="grid gap-8 md:grid-cols-12 md:items-center">
            <div className="flex flex-col items-center justify-center rounded-xl bg-sky-50/70 p-6 text-center md:col-span-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-sky-700">
                Overall Business Rating
              </p>
              <p className="mt-2 text-5xl font-extrabold tracking-tight text-navy-900">
                {stats.avg}
              </p>
              <div className="mt-2">
                <StarDisplay rating={Number(stats.avg)} size="lg" />
              </div>
              <p className="mt-2 text-xs font-medium text-slate-600">
                Based on {stats.count}{' '}
                {stats.count === 1 ? 'approved review' : 'approved reviews'}
              </p>
            </div>

            <div className="space-y-2.5 md:col-span-8">
              <h2 className="text-sm font-bold text-navy-900">
                Rating Breakdown
              </h2>
              {stats.breakdown.map((row) => (
                <div key={row.star} className="flex items-center gap-3 text-xs">
                  <span className="w-12 shrink-0 font-semibold text-navy-900">
                    {row.star} {row.star === 1 ? 'star' : 'stars'}
                  </span>
                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-amber-400 transition-all"
                      style={{ width: `${row.percent}%` }}
                    />
                  </div>
                  <span className="w-10 shrink-0 text-right font-medium text-slate-600">
                    {row.count}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Main 2-Column Layout: Form + Approved Reviews List */}
        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* Write a Review Form */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-sky-600" />
                <h2 className="text-lg font-bold text-navy-900">
                  Leave a Review
                </h2>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Tell us about your experience with our products, installation,
                or water treatment services.
              </p>

              {submitted ? (
                <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                    <div>
                      <p className="font-semibold">
                        Thank you for your review!
                      </p>
                      <p className="mt-1 text-xs text-emerald-700">
                        Your feedback has been submitted and is currently
                        pending admin approval. Once approved, it will appear on
                        this page.
                      </p>
                      <button
                        type="button"
                        onClick={() => setSubmitted(false)}
                        className="mt-3 text-xs font-semibold text-emerald-800 underline hover:text-emerald-950"
                      >
                        Submit another review
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                  {/* Star Rating Picker */}
                  <div>
                    <label className="block text-xs font-semibold text-navy-900">
                      Your Rating <span className="text-rose-500">*</span>
                    </label>
                    <div className="mt-2 flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((star) => {
                        const active = star <= (hoverRating || rating);
                        return (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setRating(star)}
                            onMouseEnter={() => setHoverRating(star)}
                            onMouseLeave={() => setHoverRating(0)}
                            className="rounded-md p-1 transition-transform hover:scale-110 focus:outline-none"
                            aria-label={`Rate ${star} out of 5 stars`}
                          >
                            <Star
                              className={`h-7 w-7 transition-colors ${
                                active
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'fill-slate-100 text-slate-300'
                              }`}
                            />
                          </button>
                        );
                      })}
                      <span className="ml-2 text-xs font-semibold text-navy-900">
                        {rating} / 5
                      </span>
                    </div>
                  </div>

                  {/* Customer Name (Optional) */}
                  <div>
                    <label
                      htmlFor="biz-review-name"
                      className="block text-xs font-semibold text-navy-900"
                    >
                      Your Name{' '}
                      <span className="font-normal text-slate-400">
                        (Optional)
                      </span>
                    </label>
                    <input
                      id="biz-review-name"
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="e.g. Juan Dela Cruz"
                      className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-navy-900 outline-none transition-colors focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
                    />
                  </div>

                  {/* Email (Required) */}
                  <div>
                    <label
                      htmlFor="biz-review-email"
                      className="block text-xs font-semibold text-navy-900"
                    >
                      Email Address <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="biz-review-email"
                      type="email"
                      required
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-navy-900 outline-none transition-colors focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
                    />
                    <p className="mt-1 text-[11px] text-slate-400">
                      Your email is kept private and will not be displayed
                      publicly.
                    </p>
                  </div>

                  {/* Review Message */}
                  <div>
                    <label
                      htmlFor="biz-review-comment"
                      className="block text-xs font-semibold text-navy-900"
                    >
                      Your Review <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      id="biz-review-comment"
                      rows={4}
                      required
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Share your experience with Cebu Plumbing's products, water filtration systems, or service team..."
                      className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-navy-900 outline-none transition-colors focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
                    />
                  </div>

                  {error && (
                    <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-navy-900 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-navy-800 disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Submitting Review...
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        Submit Review
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Approved Reviews List */}
          <div className="lg:col-span-7">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-navy-900">
                Customer Reviews ({stats.count})
              </h2>
            </div>

            {loading ? (
              <div className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white py-16 text-sm text-slate-500">
                <Loader2 className="h-5 w-5 animate-spin text-sky-600" />
                Loading customer reviews...
              </div>
            ) : reviews.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                <MessageSquare className="mx-auto h-10 w-10 text-slate-300" />
                <p className="mt-3 text-sm font-semibold text-navy-900">
                  No approved reviews yet
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Be the first to share your experience with Cebu Plumbing!
                </p>
              </div>
            ) : (
              <>
                <div className="space-y-4">
                  {visibleReviews.map((review) => (
                    <article
                      key={review.id}
                      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sky-50 text-sky-700">
                            <User className="h-5 w-5" />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-navy-900">
                              {review.customer_name || 'Anonymous Customer'}
                            </p>
                            <div className="mt-0.5 flex items-center gap-2">
                              <StarDisplay rating={review.rating} size="sm" />
                              <span className="text-xs font-medium text-slate-500">
                                {review.rating}.0
                              </span>
                            </div>
                          </div>
                        </div>
                        <time className="text-xs text-slate-400">
                          {new Date(review.created_at).toLocaleDateString(
                            'en-PH',
                            {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                            }
                          )}
                        </time>
                      </div>

                      <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                        {review.comment}
                      </p>

                      {review.admin_reply && (
                        <div className="mt-4 rounded-xl border border-sky-100 bg-sky-50/70 p-4">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-navy-900">
                            <ShieldCheck className="h-4 w-4 text-sky-600" />
                            Response from Cebu Plumbing
                          </div>
                          <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-slate-700">
                            {review.admin_reply}
                          </p>
                        </div>
                      )}
                    </article>
                  ))}
                </div>

                {visibleCount < reviews.length && (
                  <div className="mt-6 text-center">
                    <button
                      type="button"
                      onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                      className="inline-flex items-center justify-center rounded-xl border border-navy-900 bg-white px-6 py-2.5 text-sm font-semibold text-navy-900 transition-colors hover:bg-navy-900 hover:text-white"
                    >
                      Load More Reviews ({reviews.length - visibleCount}{' '}
                      remaining)
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
