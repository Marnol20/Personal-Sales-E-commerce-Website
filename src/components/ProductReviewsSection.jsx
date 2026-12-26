import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2, MessageSquare, Star } from 'lucide-react';
import {
  getApprovedReviewsForProduct,
  submitProductReview,
} from '../services/reviewService';

export function StarDisplay({ rating = 0, size = 'sm' }) {
  const cls = size === 'md' ? 'h-5 w-5' : 'h-4 w-4';
  return (
    <div className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={`${cls} ${
            n <= Math.round(rating)
              ? 'fill-amber-400 text-amber-400'
              : 'fill-slate-100 text-slate-300'
          }`}
        />
      ))}
    </div>
  );
}

export default function ProductReviewsSection({ productId, productName }) {
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  const [loading, setLoading] = useState(true);

  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const loadReviews = useCallback(async () => {
    setLoading(true);
    const res = await getApprovedReviewsForProduct(productId);
    setReviews(res.reviews);
    setAverageRating(res.averageRating);
    setTotalReviews(res.totalReviews);
    setLoading(false);
  }, [productId]);

  useEffect(() => {
    loadReviews();
    setSubmitted(false);
    setError('');
  }, [loadReviews]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError('');
    setSubmitting(true);

    const res = await submitProductReview({
      productId,
      customerName,
      customerEmail,
      rating,
      comment,
    });
    setSubmitting(false);

    if (!res.success) {
      setError(res.error);
      return;
    }

    setSubmitted(true);
    setCustomerName('');
    setCustomerEmail('');
    setComment('');
    setRating(5);
  };

  return (
    <section className="mt-16 border-t border-slate-200 pt-12">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-sky-700">
            Customer Feedback
          </span>
          <h2 className="mt-1 text-xl font-bold text-navy-900 sm:text-2xl">
            Ratings &amp; Reviews
          </h2>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5">
          <span className="text-2xl font-extrabold text-navy-900">
            {totalReviews > 0 ? averageRating.toFixed(1) : '0.0'}
          </span>
          <div>
            <StarDisplay rating={averageRating} />
            <p className="text-xs text-slate-500">
              {totalReviews} {totalReviews === 1 ? 'review' : 'reviews'}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Write a Review Form */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 lg:col-span-5">
          <h3 className="text-base font-bold text-navy-900">Write a Review</h3>
          <p className="mt-1 text-xs text-slate-500">
            Share your experience with {productName}. Reviews are published after admin approval.
          </p>

          {submitted ? (
            <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-center">
              <CheckCircle2 className="mx-auto h-7 w-7 text-emerald-600" />
              <p className="mt-2 text-sm font-semibold text-emerald-900">
                Thank you for your review!
              </p>
              <p className="mt-1 text-xs text-emerald-800">
                Your review has been submitted and is pending administrator approval.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {error && (
                <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Your Rating *
                </label>
                <div className="mt-1.5 flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      onClick={() => setRating(star)}
                      className="p-0.5 cursor-pointer"
                      aria-label={`Rate ${star} stars`}
                    >
                      <Star
                        className={`h-6 w-6 transition-colors ${
                          star <= (hoverRating || rating)
                            ? 'fill-amber-400 text-amber-400'
                            : 'fill-white text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="ml-2 text-xs font-semibold text-navy-800">
                    {rating} / 5
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Your Name (Optional)
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Juan Dela Cruz"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-navy-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Email Address * (One review per product)
                </label>
                <input
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-navy-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Your Review *
                </label>
                <textarea
                  rows={3}
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Tell others about the product quality, performance, or delivery..."
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-navy-600 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-navy-900 py-2.5 text-sm font-semibold text-white hover:bg-navy-800 disabled:opacity-60 cursor-pointer"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {submitting ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          )}
        </div>

        {/* Approved Customer Reviews List */}
        <div className="lg:col-span-7">
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading reviews...
            </div>
          ) : reviews.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-10 text-center">
              <MessageSquare className="h-8 w-8 text-slate-300" />
              <p className="mt-2 text-sm font-semibold text-navy-900">
                No reviews yet
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Be the first customer to review {productName}.
              </p>
            </div>
          ) : (
            <ul className="space-y-4">
              {reviews.map((rev) => (
                <li
                  key={rev.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-navy-900">
                        {rev.customer_name}
                      </p>
                      <StarDisplay rating={rev.rating} />
                    </div>
                    <span className="text-xs text-slate-400">
                      {new Date(rev.created_at).toLocaleDateString('en-PH', {
                        dateStyle: 'medium',
                      })}
                    </span>
                  </div>
                  <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-600">
                    {rev.comment}
                  </p>
                  {rev.admin_reply && (
                    <div className="mt-4 rounded-xl border border-sky-200 bg-sky-50/70 p-3.5 text-xs">
                      <p className="font-bold text-navy-900">
                        Reply from Cebu Plumbing
                      </p>
                      <p className="mt-1 text-slate-700">{rev.admin_reply}</p>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
