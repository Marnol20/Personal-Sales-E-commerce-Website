import { useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { submitCustomerInquiry } from '../services/inquiryService';
import { useSalesRep } from '../context/SalesRepContext';
import { useDialog } from '../context/DialogContext';

export default function InquiryForm({ product = null, onSuccess }) {
  const business = useSalesRep();
  const { confirm, showSuccess, showError } = useDialog();
  const [customerName, setCustomerName] = useState('');
  const [customerContact, setCustomerContact] = useState('');
  const [message, setMessage] = useState(
    product
      ? `Hello, I would like to inquire about "${product.name}". Please share pricing, availability, and specifications.`
      : 'Hello, I would like to inquire about your plumbing supplies, water treatment equipment, or services.'
  );
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [submittedInquiry, setSubmittedInquiry] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return; // Prevent duplicate submissions while processing

    setErrorMessage('');

    const cleanName = customerName.trim();
    const cleanContact = customerContact.trim();
    const cleanMessage = message.trim();

    if (!cleanName || !cleanContact || !cleanMessage) {
      setErrorMessage('Please complete all required fields before submitting.');
      return;
    }

    const ok = await confirm({
      variant: 'submit',
      title: 'Submit Your Inquiry?',
      message: 'Please confirm that you want to submit this inquiry to Cebu Plumbing.',
      onConfirm: async () => {
        setSubmitting(true);
        const result = await submitCustomerInquiry({
          customerName: cleanName,
          contact: cleanContact,
          message: cleanMessage,
          productId: product?.id || null,
          productName: product?.name || null,
        });
        setSubmitting(false);

        if (!result.success) {
          const msg =
            result.error || 'Failed to submit inquiry. Please try again.';
          setErrorMessage(msg);
          showError(msg);
          return { error: msg };
        }

        setSubmittedInquiry(result.inquiry);
        showSuccess('Your inquiry has been submitted successfully!', 'Inquiry Sent');
        if (onSuccess) onSuccess(result.inquiry);
        return true;
      },
    });
    if (!ok) return;
  };

  if (submittedInquiry) {
    const formattedDate = new Date(submittedInquiry.created_at).toLocaleString(
      'en-PH',
      { dateStyle: 'medium', timeStyle: 'short' }
    );

    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-center">
        <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-600" />
        <h3 className="mt-2 text-sm font-semibold text-emerald-900">
          Inquiry Submitted Successfully
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-emerald-800">
          Thank you for contacting {business.businessName}. Your inquiry has been
          recorded with status <strong>Pending</strong>.
        </p>
        <div className="mt-3 rounded-lg border border-emerald-200 bg-white/80 px-3 py-2 text-left text-[11px] text-slate-600">
          <p>
            <span className="font-semibold text-navy-900">Inquiry ID:</span>{' '}
            <span className="font-mono">{submittedInquiry.id}</span>
          </p>
          <p className="mt-0.5">
            <span className="font-semibold text-navy-900">Submitted:</span>{' '}
            {formattedDate}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setSubmittedInquiry(null);
            setCustomerName('');
            setCustomerContact('');
            setMessage('');
          }}
          className="mt-4 rounded-lg bg-navy-800 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-700 cursor-pointer"
        >
          Send Another Inquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-xs text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div>
        <label className="block text-xs font-medium text-slate-700">
          Customer Name <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          required
          disabled={submitting}
          value={customerName}
          onChange={(e) => setCustomerName(e.target.value)}
          placeholder="Enter your full name"
          className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-800 focus:border-navy-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy-100 disabled:opacity-60"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-700">
          Phone Number or Email <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          required
          disabled={submitting}
          value={customerContact}
          onChange={(e) => setCustomerContact(e.target.value)}
          placeholder="e.g. 09XX-XXX-XXXX or email@example.com"
          className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-800 focus:border-navy-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy-100 disabled:opacity-60"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-700">
          Inquiry Message <span className="text-red-500">*</span>
        </label>
        <textarea
          rows={4}
          required
          disabled={submitting}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-800 focus:border-navy-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy-100 disabled:opacity-60"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-navy-800 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-navy-700 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
      >
        {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
        {submitting ? 'Sending Inquiry...' : 'Send Inquiry'}
      </button>
    </form>
  );
}
