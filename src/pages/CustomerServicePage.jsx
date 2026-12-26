import { Link } from 'react-router-dom';
import { ArrowLeft, FileText, HelpCircle, Phone, RefreshCw } from 'lucide-react';
import { useSalesRep } from '../context/SalesRepContext';

const TERMS_LIST = [
  'Minimum Order amount of Php4,000.00',
  'No To Rush Order',
  '2-3 days processing',
  'No special packing',
  'Free Delivery',
  'For Pet Bottles, should not be exposed to direct sunlight to avoid deformity.',
  '', // No. 7 intentionally left blank per owner instruction
];

const FAQS_LIST = [
  {
    q: 'Do you offer free delivery?',
    a: 'Yes, we offer FREE DELIVERY within Metro Cebu subject to our minimum order and processing terms.',
  },
  {
    q: 'How long does order processing take?',
    a: 'Standard order processing takes 2–3 days. Please note that we do not accommodate rush orders.',
  },
  {
    q: 'Do you provide installation for water filtration and refilling station packages?',
    a: 'Yes! Our Multi-Media Filtration System Packages (Package A, Package B, and Package C) include FREE INSTALLATION. Contact us for site assessment and scheduling.',
  },
  {
    q: 'How can I request a quote or place an order?',
    a: 'Browse our catalog, add items to your cart or click Inquire Now on any product, package, or service, and submit your details. You may also call or email us directly.',
  },
];

export function TermsPage() {
  const business = useSalesRep();
  return (
    <div className="bg-slate-50/70 py-12 sm:py-16">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:text-navy-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Home
        </Link>

        <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-sky-700">
                Customer Service
              </span>
              <h1 className="text-2xl font-extrabold tracking-tight text-navy-900">
                TERMS AND CONDITIONS
              </h1>
            </div>
          </div>

          <ol className="mt-8 space-y-4 text-sm leading-relaxed text-slate-700 sm:text-base">
            {TERMS_LIST.map((item, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-4 py-3"
              >
                <span className="font-bold text-navy-900">{idx + 1}.</span>
                <span className="flex-1 text-navy-900">{item}</span>
              </li>
            ))}
          </ol>

          <div className="mt-8 border-t border-slate-100 pt-6 text-xs text-slate-500">
            For questions regarding these terms, please contact{' '}
            <a
              href={business.phoneHref}
              className="font-semibold text-navy-900 hover:text-sky-700"
            >
              {business.phoneDisplay}
            </a>{' '}
            or email{' '}
            <a
              href={business.emailHref}
              className="font-semibold text-navy-900 hover:text-sky-700"
            >
              {business.email}
            </a>
            .
          </div>
        </div>
      </div>
    </div>
  );
}

export function FaqsPage() {
  return (
    <div className="bg-slate-50/70 py-12 sm:py-16">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:text-navy-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Home
        </Link>

        <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
              <HelpCircle className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-sky-700">
                Customer Service
              </span>
              <h1 className="text-2xl font-extrabold tracking-tight text-navy-900">
                Frequently Asked Questions (FAQs)
              </h1>
            </div>
          </div>

          <div className="mt-8 space-y-4">
            {FAQS_LIST.map((faq) => (
              <div
                key={faq.q}
                className="rounded-xl border border-slate-100 bg-slate-50/70 p-5"
              >
                <h2 className="text-sm font-bold text-navy-900 sm:text-base">
                  {faq.q}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {faq.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function ReturnExchangePage() {
  const business = useSalesRep();
  return (
    <div className="bg-slate-50/70 py-12 sm:py-16">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:text-navy-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Home
        </Link>

        <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
              <RefreshCw className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-sky-700">
                Customer Service
              </span>
              <h1 className="text-2xl font-extrabold tracking-tight text-navy-900">
                Return and Exchange Policy
              </h1>
            </div>
          </div>

          <div className="mt-6 space-y-4 text-sm leading-relaxed text-slate-700">
            <p>
              At <strong>{business.businessName}</strong>, we inspect all water
              treatment equipment, pumps, pressure tanks, and plumbing supplies
              before delivery.
            </p>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                Please inspect your items upon delivery or pickup and report any
                factory defect or incorrect item immediately.
              </li>
              <li>
                Items requested for return or exchange must be unused, in their
                original condition, and accompanied by proof of purchase.
              </li>
              <li>
                Damage caused by improper handling, improper installation by
                third parties, or direct sunlight exposure (such as PET bottle
                deformity) is not eligible for return or exchange.
              </li>
            </ul>

            <div className="mt-6 rounded-xl border border-sky-200 bg-sky-50/70 p-4 text-xs text-navy-900">
              <p className="flex items-center gap-1.5 font-bold">
                <Phone className="h-3.5 w-3.5 text-sky-700" />
                Need assistance with a return or exchange?
              </p>
              <p className="mt-1 text-slate-700">
                Contact us at {business.phoneDisplay}
                {business.secondaryPhoneDisplay
                  ? ` / ${business.secondaryPhoneDisplay}`
                  : ''}{' '}
                or email {business.email}.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
