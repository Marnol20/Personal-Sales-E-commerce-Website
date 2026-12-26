import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useSalesRep } from '../context/SalesRepContext';
import InquiryForm from '../components/InquiryForm';

export default function ContactPage() {
  const business = useSalesRep();

  return (
    <div>
      <section className="bg-navy-900 py-14 text-white sm:py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-semibold uppercase tracking-widest text-sky-300">
            Contact Us
          </span>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            Get in Touch
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Reach out to {business.businessName} for product quotations,
            equipment availability, and installation or repair services.
          </p>
        </div>
      </section>

      <section className="bg-slate-50/70 py-14 sm:py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Contact Info & Map */}
            <div className="space-y-6 lg:col-span-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-7">
                <h2 className="text-lg font-bold text-navy-900">
                  Business Information
                </h2>
                <dl className="mt-5 space-y-4 text-sm">
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-navy-700" />
                    <div>
                      <dt className="text-xs text-slate-500">Address</dt>
                      <dd className="font-medium text-navy-900">
                        {business.location}
                      </dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-navy-700" />
                    <div>
                      <dt className="text-xs text-slate-500">Contact Numbers</dt>
                      <dd className="space-y-0.5 font-medium text-navy-900">
                        <a href={business.phoneHref} className="block hover:underline">
                          {business.phoneDisplay}
                        </a>
                        {business.secondaryPhoneDisplay && (
                          <a
                            href={business.secondaryPhoneHref}
                            className="block hover:underline"
                          >
                            {business.secondaryPhoneDisplay}
                          </a>
                        )}
                      </dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-navy-700" />
                    <div>
                      <dt className="text-xs text-slate-500">Email</dt>
                      <dd className="break-all font-medium text-navy-900">
                        <a href={business.emailHref} className="hover:underline">
                          {business.email}
                        </a>
                      </dd>
                    </div>
                  </div>
                </dl>

                {business.messengerUrl && (
                  <div className="mt-6">
                    <a
                      href={business.messengerUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sky-700"
                    >
                      <MessageCircle className="h-4 w-4" />
                      Contact via Messenger
                    </a>
                  </div>
                )}
              </div>

              {/* Google Maps Location */}
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
                <iframe
                  title="Cebu Plumbing Services and Supplies Location"
                  src={business.mapEmbedUrl}
                  className="h-72 w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>

            {/* Inquiry Form */}
            <div className="lg:col-span-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
                <h2 className="text-lg font-bold text-navy-900">
                  Send an Inquiry
                </h2>
                <p className="mt-1.5 text-sm text-slate-500">
                  Fill out the form below and we will get back to you with
                  pricing, availability, or service scheduling.
                </p>
                <div className="mt-6">
                  <InquiryForm />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
