import { Mail, MessageCircle, Phone, X } from 'lucide-react';
import {
  buildEmailInquiryLink,
  buildMessengerInquiryLink,
} from '../data/salesRep';
import { useSalesRep } from '../context/SalesRepContext';
import InquiryForm from './InquiryForm';

export default function InquiryModal({ product, onClose }) {
  const business = useSalesRep();

  if (!product) return null;

  const messengerLink = buildMessengerInquiryLink(product.name, business);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="inquiry-modal-title"
    >
      <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
          aria-label="Close inquiry modal"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="pr-8">
          <span className="inline-block rounded-full bg-navy-50 px-3 py-1 text-xs font-semibold text-navy-700">
            Product & Service Inquiry
          </span>
          <h2
            id="inquiry-modal-title"
            className="mt-2 text-lg font-bold text-navy-900"
          >
            {product.name}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Contact <span className="font-medium text-slate-700">{business.businessName}</span> directly.
          </p>
        </div>

        {/* Direct Contact Buttons */}
        <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <a
            href={business.phoneHref}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-navy-800 px-3 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-navy-700"
          >
            <Phone className="h-4 w-4" />
            Call Now
          </a>
          <a
            href={buildEmailInquiryLink(product.name, business)}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-navy-800 transition-colors hover:bg-slate-50"
          >
            <Mail className="h-4 w-4" />
            Email Us
          </a>
          {messengerLink ? (
            <a
              href={messengerLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-600 px-3 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-sky-700"
            >
              <MessageCircle className="h-4 w-4" />
              Messenger
            </a>
          ) : (
            <a
              href={business.secondaryPhoneHref || business.phoneHref}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-600 px-3 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-sky-700"
            >
              <Phone className="h-4 w-4" />
              {business.secondaryPhoneDisplay || 'Call Line 2'}
            </a>
          )}
        </div>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-slate-200" />
          <span className="text-xs font-medium text-slate-400">
            or send a quick message
          </span>
          <div className="h-px flex-1 bg-slate-200" />
        </div>

        <InquiryForm product={product} />
      </div>
    </div>
  );
}
