import { Mail, MapPin, MessageCircle, Phone, Wrench } from 'lucide-react';
import { useSalesRep } from '../context/SalesRepContext';

export default function ContactSection() {
  const business = useSalesRep();

  return (
    <section id="contact" className="bg-slate-50 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-navy-800">
            <Wrench className="h-3.5 w-3.5 text-sky-600" />
            Get in Touch
          </span>
          <h2 className="mt-3 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
            Contact {business.businessName}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            Reach out for product quotations, water refilling station packages,
            installation scheduling, or maintenance and repair inquiries.
          </p>
        </div>

        <div className="mx-auto mt-10 max-w-4xl overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-md shadow-navy-900/5">
          <div className="grid md:grid-cols-5">
            {/* Business Summary Column */}
            <div className="flex flex-col justify-between bg-navy-900 p-7 sm:p-8 text-white md:col-span-2">
              <div>
                {business.profileImage ? (
                  <img
                    src={business.profileImage}
                    alt={business.businessName}
                    className="h-16 w-16 rounded-2xl object-cover ring-2 ring-white/20"
                  />
                ) : (
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-lg font-bold text-sky-300 ring-1 ring-white/15">
                    CP
                  </div>
                )}
                <h3 className="mt-5 text-lg font-bold tracking-tight">
                  {business.businessName}
                </h3>
                <p className="mt-1 text-xs font-medium text-sky-300">
                  {business.businessTagline}
                </p>
                <p className="mt-4 text-sm leading-relaxed text-slate-300">
                  {business.bio}
                </p>
              </div>
            </div>

            {/* Contact Details & Direct CTAs */}
            <div className="p-7 sm:p-8 md:col-span-3">
              <h4 className="text-xs font-semibold uppercase tracking-widest text-slate-400">
                Direct Contact Information
              </h4>

              <dl className="mt-4 space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-navy-600" />
                  <div>
                    <dt className="text-xs text-slate-500">Contact Numbers</dt>
                    <dd className="flex flex-wrap gap-x-3 gap-y-1 font-medium text-navy-900">
                      <a href={business.phoneHref} className="hover:underline">
                        {business.phoneDisplay}
                      </a>
                      {business.secondaryPhoneDisplay && (
                        <a
                          href={business.secondaryPhoneHref}
                          className="hover:underline"
                        >
                          {business.secondaryPhoneDisplay}
                        </a>
                      )}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-navy-600" />
                  <div>
                    <dt className="text-xs text-slate-500">Email Address</dt>
                    <dd className="break-all font-medium text-navy-900">
                      <a href={business.emailHref} className="hover:underline">
                        {business.email}
                      </a>
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-navy-600" />
                  <div>
                    <dt className="text-xs text-slate-500">Business Address</dt>
                    <dd className="font-medium text-navy-900">
                      {business.location}
                    </dd>
                  </div>
                </div>
              </dl>

              <div className="mt-7 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <a
                  href={business.phoneHref}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-navy-800 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-navy-700"
                >
                  <Phone className="h-4 w-4" />
                  Call Now
                </a>
                <a
                  href={business.emailHref}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-navy-800 transition-colors hover:bg-slate-50"
                >
                  <Mail className="h-4 w-4" />
                  Email Us
                </a>
                {business.messengerUrl ? (
                  <a
                    href={business.messengerUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sky-700"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Messenger
                  </a>
                ) : (
                  <a
                    href={business.secondaryPhoneHref || business.phoneHref}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sky-700"
                  >
                    <Phone className="h-4 w-4" />
                    Alt. Line
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
