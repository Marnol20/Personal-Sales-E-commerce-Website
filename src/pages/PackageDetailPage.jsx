import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, MessageCircle, ShieldCheck, Wrench } from 'lucide-react';
import {
  SINGLE_MEMBRANE_SETUP,
  WATER_SOFTENER_PACKAGES,
} from '../data/catalog';

export default function PackageDetailPage({ onInquire }) {
  const { packageId } = useParams();

  const allPackages = [SINGLE_MEMBRANE_SETUP, ...WATER_SOFTENER_PACKAGES];
  const pkg = allPackages.find((p) => p.id === packageId);

  if (!pkg) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-navy-900">Package Not Found</h1>
        <Link
          to="/"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Homepage
        </Link>
      </div>
    );
  }

  const otherPackages = WATER_SOFTENER_PACKAGES.filter((p) => p.id !== pkg.id);

  return (
    <div className="bg-slate-50/70 py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <nav className="flex items-center gap-2 text-xs text-slate-500">
          <Link to="/" className="hover:text-navy-900">
            Home
          </Link>
          <span>/</span>
          <span className="font-medium text-navy-900">
            {pkg.title || pkg.name}
          </span>
        </nav>

        <div className="mt-6 grid gap-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:grid-cols-12">
          {/* Large Package Image */}
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <img
                src={pkg.image}
                alt={pkg.title || pkg.name}
                className="mx-auto max-h-[380px] w-full object-contain"
              />
            </div>

            {pkg.freeInstallation && (
              <div className="mt-4 flex items-center gap-3 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm font-bold text-navy-900">
                <Wrench className="h-5 w-5 shrink-0 text-sky-600" />
                FREE INSTALLATION INCLUDED
              </div>
            )}
            {pkg.badge && (
              <div className="mt-4 flex items-center gap-3 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm font-bold text-navy-900">
                <ShieldCheck className="h-5 w-5 shrink-0 text-sky-600" />
                {pkg.badge}
              </div>
            )}
          </div>

          {/* Package Details & Specifications */}
          <div className="flex flex-col lg:col-span-7">
            <span className="inline-block w-fit rounded-full bg-navy-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-navy-800">
              Water Refilling Station &amp; Treatment Setup
            </span>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
              {pkg.title || pkg.name}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              {pkg.description}
            </p>

            {/* Specifications */}
            <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50/70 p-5">
              <h2 className="text-sm font-bold uppercase tracking-wider text-navy-900">
                Included Equipment &amp; Specifications
              </h2>
              <ul className="mt-3.5 space-y-2.5 text-sm text-slate-700">
                {pkg.specifications.map((spec) => (
                  <li key={spec} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
                    <span>{spec}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Benefits */}
            {pkg.benefits && pkg.benefits.length > 0 && (
              <div className="mt-5">
                <h2 className="text-sm font-bold text-navy-900">Key Benefits</h2>
                <ul className="mt-2.5 space-y-2 text-sm text-slate-600">
                  {pkg.benefits.map((b) => (
                    <li key={b} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-500" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-slate-200 pt-6">
              <button
                type="button"
                onClick={() =>
                  onInquire({
                    id: pkg.id,
                    name: pkg.title || pkg.name,
                  })
                }
                className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-navy-800 cursor-pointer"
              >
                <MessageCircle className="h-4 w-4" />
                Inquire About {pkg.name}
              </button>
              <span className="text-xs font-semibold text-slate-500">
                Price: Request a Quote
              </span>
            </div>
          </div>
        </div>

        {/* Compare Other Packages */}
        <section className="mt-12">
          <h2 className="text-lg font-bold text-navy-900">
            Other Water Softener Packages
          </h2>
          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {otherPackages.map((other) => (
              <Link
                key={other.id}
                to={`/packages/${other.id}`}
                className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition-all hover:border-sky-300 hover:shadow-md"
              >
                <img
                  src={other.image}
                  alt={other.name}
                  className="h-16 w-16 shrink-0 rounded-xl bg-slate-50 object-contain p-1"
                />
                <div>
                  <p className="text-sm font-bold text-navy-900 group-hover:text-sky-700">
                    {other.name}
                  </p>
                  <p className="text-xs text-slate-500">{other.subtitle}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
