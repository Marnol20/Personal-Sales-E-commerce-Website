import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Droplets, MessageCircle, ShieldCheck, Wrench } from 'lucide-react';
import { getProducts } from '../services/productService';
import {
  BRANDS,
  BROCHURE_EQUIPMENT,
  SERVICES,
  SINGLE_MEMBRANE_SETUP,
  WATER_SOFTENER_PACKAGES,
} from '../data/catalog';
import Hero from '../components/Hero';
import ProductGrid from '../components/ProductGrid';
import ServiceCard from '../components/ServiceCard';
import ContactSection from '../components/SalesRepContactSection';

export default function HomePage({ onInquire }) {
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);

  useEffect(() => {
    let active = true;
    getProducts().then((prods) => {
      if (!active) return;
      const featured = prods.filter((p) => p.featured);
      setProducts((featured.length > 0 ? featured : prods).slice(0, 6));
      setLoadingProducts(false);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      {/* Hero Banner */}
      <Hero />

      {/* Our Real Products */}
      <section className="bg-slate-50/70 py-18 sm:py-22">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-sky-700">
                Our Catalog
              </span>
              <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
                Our Products
              </h2>
              <p className="mt-2 text-sm text-slate-600 sm:text-base">
                Browse our available plumbing and water treatment equipment.
              </p>
            </div>
            <Link
              to="/products"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-700 hover:text-navy-900"
            >
              See all products
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10">
            <ProductGrid
              products={products}
              onInquire={onInquire}
              loading={loadingProducts}
            />
          </div>
        </div>
      </section>

      {/* Water Refilling Station Setup — Single Membrane & Packages A, B, C */}
      <section className="bg-white py-18 sm:py-22">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-widest text-sky-700">
              Turnkey Water Treatment
            </span>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
              WATER REFILLING STATION SETUP
            </h2>
            <p className="mt-2 text-sm text-slate-600 sm:text-base">
              Complete equipment packages with professional installation support.
            </p>
          </div>

          {/* Single Membrane Water Refilling Station Setup */}
          <div className="mt-10 overflow-hidden rounded-2xl border border-slate-200 bg-navy-900 text-white shadow-md">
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

          {/* Water Softener Set Packages A, B, C */}
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {WATER_SOFTENER_PACKAGES.map((pkg) => (
              <div
                key={pkg.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs transition-all hover:-translate-y-1 hover:border-sky-300 hover:shadow-lg"
              >
                <Link
                  to={`/packages/${pkg.id}`}
                  className="relative flex h-48 items-center justify-center bg-slate-50 p-4"
                >
                  <img
                    src={pkg.image}
                    alt={pkg.title}
                    className="h-full w-full object-contain"
                  />
                  <span className="absolute right-3 top-3 rounded-full bg-sky-600 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                    FREE INSTALLATION
                  </span>
                </Link>

                <div className="flex flex-1 flex-col p-6">
                  <span className="text-xs font-bold uppercase tracking-wider text-sky-700">
                    {pkg.name}
                  </span>
                  <h3 className="mt-1 text-base font-bold text-navy-900">
                    {pkg.subtitle}
                  </h3>
                  <ul className="mt-4 flex-1 space-y-1.5 text-xs text-slate-600">
                    {pkg.specifications.map((spec) => (
                      <li key={spec} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-600" />
                        <span>{spec}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-6 grid grid-cols-1 gap-2 border-t border-slate-100 pt-4 min-[360px]:grid-cols-2">
                    <Link
                      to={`/packages/${pkg.id}`}
                      className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold text-navy-800 hover:bg-slate-50"
                    >
                      View Details
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() =>
                        onInquire({
                          id: pkg.id,
                          name: pkg.title,
                        })
                      }
                      className="inline-flex items-center justify-center gap-1 rounded-xl bg-navy-900 px-3 py-2.5 text-xs font-semibold text-white hover:bg-navy-800 cursor-pointer"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      Inquire {pkg.name}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Brochure Equipment Lineup */}
          <div className="mt-14 border-t border-slate-100 pt-12">
            <h3 className="text-xl font-bold text-navy-900">
              Available Water &amp; Plumbing Equipment
            </h3>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
              {BROCHURE_EQUIPMENT.map((eq) => (
                <div
                  key={eq.id}
                  className="flex flex-col rounded-2xl border border-slate-200 bg-slate-50/70 p-5"
                >
                  <h4 className="text-sm font-bold text-navy-900">{eq.name}</h4>
                  <ul className="mt-3 flex-1 space-y-1.5 text-xs text-slate-600">
                    {eq.specs.map((s) => (
                      <li key={s} className="flex items-start gap-1.5">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-500" />
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    onClick={() =>
                      onInquire({ id: eq.id, name: `Quote Request: ${eq.name}` })
                    }
                    className="mt-4 w-full rounded-lg border border-navy-200 bg-white py-2 text-xs font-semibold text-navy-800 hover:bg-navy-900 hover:text-white transition-colors cursor-pointer"
                  >
                    Request a Quote
                  </button>
                </div>
              ))}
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
                src="https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=1000&q=80"
                alt="Plumbing supplies and water treatment"
                className="aspect-[4/3] h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <ContactSection />
    </div>
  );
}
