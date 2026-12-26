import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Mail, MapPin, Phone } from 'lucide-react';
import { useSalesRep } from '../context/SalesRepContext';
import { BRANDS, SERVICES } from '../data/catalog';

export default function AboutPage() {
  const business = useSalesRep();

  return (
    <div>
      <section className="bg-navy-900 py-14 text-white sm:py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-semibold uppercase tracking-widest text-sky-300">
            About Us
          </span>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            {business.businessName}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            {business.bio}
          </p>
        </div>
      </section>

      <section className="bg-white py-14 sm:py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h2 className="text-2xl font-bold tracking-tight text-navy-900">
                Complete Water & Plumbing Solutions
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
                {business.businessName} supplies water refilling station equipment,
                reverse osmosis machines, water softeners, filtration systems,
                water heaters, storage tanks, water pumps, pressure tanks, and
                plumbing supplies.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                In addition to product supply, we provide installation,
                maintenance, and repair services for residential and commercial
                water treatment, pipeline, and sanitary systems.
              </p>

              <h3 className="mt-8 text-base font-semibold text-navy-900">
                Core Services Offered
              </h3>
              <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {SERVICES.map((svc) => (
                  <li
                    key={svc.id}
                    className="flex items-start gap-2 text-sm text-slate-600"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
                    <span>{svc.title}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  to="/products"
                  className="inline-flex items-center gap-2 rounded-xl bg-navy-800 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-navy-700"
                >
                  Explore Products
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-navy-800 transition-colors hover:bg-slate-50"
                >
                  Contact Us
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 sm:p-7">
                <h3 className="text-base font-bold text-navy-900">
                  Business Contact Information
                </h3>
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
                      <dd className="font-medium text-navy-900">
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

                <div className="mt-7 border-t border-slate-200 pt-5">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Featured Brands
                  </h4>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {BRANDS.map((brand) => (
                      <span
                        key={brand.name}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-navy-800"
                      >
                        {brand.name}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
