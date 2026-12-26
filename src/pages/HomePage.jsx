import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Droplets,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Star,
  User,
  Wrench,
} from 'lucide-react';
import { getProducts } from '../services/productService';
import { getApprovedBusinessReviews } from '../services/reviewService';
import { useSalesRep } from '../context/SalesRepContext';
import { StarDisplay } from './ReviewsPage';
import {
  BRANDS,
  HOMEPAGE_CATEGORIES,
  SERVICES,
  SINGLE_MEMBRANE_SETUP,
} from '../data/catalog';
import Hero from '../components/Hero';
import ServiceCard from '../components/ServiceCard';
import ContactSection from '../components/SalesRepContactSection';

export default function HomePage({ onInquire }) {
  const business = useSalesRep();
  const [productCounts, setProductCounts] = useState({});
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    let active = true;
    Promise.all([getProducts(), getApprovedBusinessReviews()]).then(
      ([prods, revRes]) => {
        if (!active) return;
        const counts = {};
        HOMEPAGE_CATEGORIES.forEach((cat) => {
          const allowed = (cat.supabaseCategoryNames || []).map((n) =>
            n.toLowerCase()
          );
          counts[cat.slug] = (prods || []).filter((p) =>
            allowed.includes(String(p.categoryName || '').toLowerCase())
          ).length;
        });
        setProductCounts(counts);
        setReviews(revRes?.data || []);
      }
    );
    return () => {
      active = false;
    };
  }, []);

  const averageRating =
    reviews.length > 0
      ? (
          reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) /
          reviews.length
        ).toFixed(1)
      : '5.0';

  const featuredCategory = HOMEPAGE_CATEGORIES[0];
  const otherCategories = HOMEPAGE_CATEGORIES.slice(1);

  return (
    <div>
      {/* Hero Banner */}
      <Hero />

      {/* EXPLORE OUR PRODUCTS — Category-First Homepage Layout */}
      <section className="bg-slate-50/70 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-sky-700">
                Product Categories
              </span>
              <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
                EXPLORE OUR PRODUCTS
              </h2>
              <p className="mt-2 text-sm text-slate-600 sm:text-base">
                Select a category below to view all available packages, models, and capacities.
              </p>
            </div>
            <Link
              to="/products"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-700 hover:text-navy-900"
            >
              Browse full catalog
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* 01. Featured First: MULTI-MEDIA FILTRATION SYSTEM */}
          <div className="mt-8 overflow-hidden rounded-2xl border border-sky-200 bg-white shadow-sm transition-all hover:border-sky-400 hover:shadow-md">
            <div className="grid items-center lg:grid-cols-12">
              <Link
                to={`/category/${featuredCategory.slug}`}
                className="relative flex h-64 items-center justify-center bg-slate-50 p-4 sm:h-72 lg:col-span-5"
              >
                <img
                  src={featuredCategory.image}
                  alt={featuredCategory.name}
                  className="h-full w-full object-contain"
                />
                <span className="absolute left-4 top-4 rounded-full bg-emerald-600 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                  {featuredCategory.order} · {featuredCategory.badge}
                </span>
              </Link>
              <div className="p-6 sm:p-8 lg:col-span-7">
                <span className="text-xs font-bold uppercase tracking-wider text-sky-700">
                  {featuredCategory.optionsSummary}
                </span>
                <h3 className="mt-1.5 text-xl font-extrabold text-navy-900 sm:text-2xl">
                  {featuredCategory.name}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                  {featuredCategory.shortDescription}
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Link
                    to={`/category/${featuredCategory.slug}`}
                    className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-navy-800"
                  >
                    View Packages (A, B &amp; C)
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() =>
                      onInquire({
                        id: featuredCategory.slug,
                        name: featuredCategory.name,
                      })
                    }
                    className="inline-flex items-center gap-2 rounded-xl border border-navy-200 bg-white px-4 py-3 text-sm font-semibold text-navy-900 hover:bg-slate-50 cursor-pointer"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Inquire Now
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* 02 – 09 Main Product Category Cards */}
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {otherCategories.map((cat) => {
              const dbCount = productCounts[cat.slug] || 0;
              return (
                <div
                  key={cat.slug}
                  className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition-all hover:-translate-y-1 hover:border-sky-300 hover:shadow-lg"
                >
                  <Link
                    to={`/category/${cat.slug}`}
                    className="relative flex h-44 items-center justify-center bg-white p-4 border-b border-slate-100"
                  >
                    <img
                      src={cat.image}
                      alt={cat.name}
                      loading="lazy"
                      className="h-full w-full object-contain"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-navy-900/90 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-sky-300">
                      {cat.order}
                    </span>
                  </Link>
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="text-sm font-bold leading-snug text-navy-900">
                      {cat.name}
                    </h3>
                    <p className="mt-1.5 flex-1 text-xs leading-relaxed text-slate-600 line-clamp-2">
                      {cat.shortDescription}
                    </p>
                    <p className="mt-2 text-[11px] font-semibold text-sky-700">
                      {dbCount > 0
                        ? `${dbCount} product${dbCount === 1 ? '' : 's'} · ${cat.optionsSummary}`
                        : cat.optionsSummary}
                    </p>
                    <div className="mt-4 border-t border-slate-100 pt-3.5">
                      <Link
                        to={`/category/${cat.slug}`}
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-navy-900 px-3 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-navy-800"
                      >
                        View Products
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Water Refilling Station Setup — Single Membrane */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-widest text-sky-700">
              Turnkey Water Business
            </span>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
              WATER REFILLING STATION SETUP
            </h2>
            <p className="mt-2 text-sm text-slate-600 sm:text-base">
              Complete single-membrane water refilling station package ready for installation.
            </p>
          </div>

          {/* Single Membrane Water Refilling Station Setup */}
          <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-navy-900 text-white shadow-md">
            <div className="grid items-center lg:grid-cols-12">
              <div className="p-7 sm:p-10 lg:col-span-7">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-400/15 px-3 py-1 text-xs font-bold tracking-wide text-sky-300">
                  <Droplets className="h-3.5 w-3.5" />
                  {SINGLE_MEMBRANE_SETUP.badge}
                </span>
                <h3 className="mt-3 text-xl font-bold sm:text-2xl">
                  SINGLE MEMBRANE WATER REFILLING STATION SETUP
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {SINGLE_MEMBRANE_SETUP.description}
                </p>

                <ul className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {SINGLE_MEMBRANE_SETUP.specifications.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-sm text-slate-200"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      onInquire({
                        id: SINGLE_MEMBRANE_SETUP.id,
                        name: SINGLE_MEMBRANE_SETUP.name,
                      })
                    }
                    className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-5 py-3 text-sm font-semibold text-navy-950 transition-colors hover:bg-sky-400 cursor-pointer"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Inquire About Single Membrane Setup
                  </button>
                  <Link
                    to={`/packages/${SINGLE_MEMBRANE_SETUP.id}`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-semibold text-white hover:bg-white/20"
                  >
                    View Details
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              <div className="flex h-full items-center justify-center bg-white/95 p-6 lg:col-span-5">
                <img
                  src={SINGLE_MEMBRANE_SETUP.image}
                  alt={SINGLE_MEMBRANE_SETUP.name}
                  className="max-h-80 w-full object-contain"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="border-t border-slate-100 bg-slate-50/70 py-18 sm:py-22">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-sky-700">
                What We Do
              </span>
              <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
                Our Plumbing & Water Treatment Services
              </h2>
              <p className="mt-2 text-sm text-slate-600 sm:text-base">
                Professional installation, maintenance, and repair for residential and commercial clients.
              </p>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-700 hover:text-navy-900"
            >
              View all 10 services
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.slice(0, 6).map((service) => (
              <ServiceCard
                key={service.id}
                service={service}
                onInquire={onInquire}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Our Trusted Brands — Official Logos */}
      <section className="border-t border-slate-100 bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="text-xs font-semibold uppercase tracking-widest text-sky-700">
              Quality Equipment
            </span>
            <h2 className="mt-1.5 text-xl font-bold tracking-tight text-navy-900 sm:text-2xl">
              OUR TRUSTED BRANDS
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {BRANDS.map((brand) => (
              <div
                key={brand.name}
                className="flex h-20 items-center justify-center rounded-xl border border-slate-200/80 bg-white p-3 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md"
                title={brand.name}
              >
                <img
                  src={brand.logo}
                  alt={brand.name}
                  loading="lazy"
                  className="max-h-12 w-auto max-w-full object-contain"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Business Introduction */}
      <section className="border-t border-slate-100 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <span className="inline-block rounded-full bg-navy-50 px-3 py-1 text-xs font-semibold text-navy-700">
                About Cebu Plumbing Services and Supplies
              </span>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
                Reliable Plumbing & Water Treatment Supply Partner in Cebu
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
                Cebu Plumbing Services and Supplies offers water refilling station
                equipment, water filtration systems, plumbing products,
                installation, maintenance, and repair services from our location in
                Catarman, Lilo-an, Cebu.
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
                  <ShieldCheck className="h-5 w-5 text-navy-700" />
                  <h3 className="mt-2 text-sm font-semibold text-navy-900">
                    Equipment & Supplies
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    RO machines, softeners, pumps, tanks, heaters, and plumbing parts.
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
                  <Wrench className="h-5 w-5 text-navy-700" />
                  <h3 className="mt-2 text-sm font-semibold text-navy-900">
                    Installation & Servicing
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Pipeline, sanitary, pressurized systems, maintenance, and repair.
                  </p>
                </div>
              </div>

              <div className="mt-6">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-700 hover:text-navy-900"
                >
                  Learn more about us
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm">
              <img
                src="/products/fiber-tank-diaphragm.jpg"
                alt="Cebu Plumbing installation and water treatment equipment"
                loading="lazy"
                className="aspect-[4/3] h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Customer Reviews Preview */}
      <section className="border-t border-slate-100 bg-slate-50/70 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-sky-700">
                Customer Feedback
              </span>
              <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
                Customer Ratings &amp; Reviews
              </h2>
              <div className="mt-2.5 flex flex-wrap items-center gap-2.5 text-sm text-slate-600">
                <span className="text-lg font-extrabold text-navy-900">
                  {reviews.length > 0 ? averageRating : '—'}
                </span>
                <StarDisplay
                  rating={reviews.length > 0 ? Number(averageRating) : 5}
                  size="md"
                />
                <span className="text-xs font-medium text-slate-500">
                  ({reviews.length}{' '}
                  {reviews.length === 1 ? 'approved review' : 'approved reviews'})
                </span>
              </div>
            </div>
            <Link
              to="/reviews"
              className="inline-flex items-center gap-1.5 rounded-xl border border-navy-200 bg-white px-4 py-2.5 text-xs font-semibold text-navy-900 transition-colors hover:bg-navy-900 hover:text-white"
            >
              View All Reviews
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {reviews.length > 0 ? (
            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {reviews.slice(0, 3).map((rev) => (
                <article
                  key={rev.id}
                  className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sky-50 text-sky-700">
                        <User className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-navy-900">
                          {rev.customer_name || 'Anonymous Customer'}
                        </p>
                        <StarDisplay rating={rev.rating} size="sm" />
                      </div>
                    </div>
                    <time className="text-[11px] text-slate-400">
                      {new Date(rev.created_at).toLocaleDateString('en-PH', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </time>
                  </div>
                  <p className="mt-3.5 flex-1 text-xs leading-relaxed text-slate-600 line-clamp-4">
                    {rev.comment}
                  </p>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
              <Star className="mx-auto h-7 w-7 text-amber-400" />
              <p className="mt-2 text-sm font-semibold text-navy-900">
                Share your experience with Cebu Plumbing
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Be the first to leave a verified customer review.
              </p>
              <Link
                to="/reviews"
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-navy-900 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-800"
              >
                Write a Review
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Final Call-to-Action Banner */}
      <section className="bg-navy-900 py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                Looking for Reliable Water Treatment and Plumbing Solutions?
              </h2>
              <p className="mt-2 text-sm text-slate-300 sm:text-base">
                Contact Cebu Plumbing Services and Supplies today.
              </p>
              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-sky-300">
                <a
                  href={business.phoneHref}
                  className="inline-flex items-center gap-1.5 hover:text-white"
                >
                  <Phone className="h-3.5 w-3.5" />
                  {business.phoneDisplay}
                </a>
                {business.secondaryPhoneDisplay && (
                  <a
                    href={business.secondaryPhoneHref}
                    className="inline-flex items-center gap-1.5 hover:text-white"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    {business.secondaryPhoneDisplay}
                  </a>
                )}
                <a
                  href={business.emailHref}
                  className="inline-flex items-center gap-1.5 hover:text-white"
                >
                  <Mail className="h-3.5 w-3.5" />
                  {business.email}
                </a>
                <span className="inline-flex items-center gap-1.5 text-slate-300">
                  <MapPin className="h-3.5 w-3.5 text-sky-400" />
                  {business.location}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/20"
              >
                Contact Us
              </Link>
              <button
                type="button"
                onClick={() =>
                  onInquire({
                    id: 'homepage-cta-inquiry',
                    name: 'General Water Treatment & Plumbing Inquiry',
                  })
                }
                className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-5 py-3 text-sm font-bold text-navy-950 transition-colors hover:bg-sky-400 cursor-pointer"
              >
                <MessageCircle className="h-4 w-4" />
                Inquire Now
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <ContactSection />
    </div>
  );
}
