import { Link } from 'react-router-dom';
import { ArrowRight, Droplets } from 'lucide-react';
import { useSalesRep } from '../context/SalesRepContext';

export default function Hero() {
  const business = useSalesRep();

  return (
    <section className="relative overflow-hidden bg-navy-900 text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(56,189,248,0.16),transparent_50%)]" />

      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-sky-400/25 bg-sky-400/10 px-3.5 py-1 text-xs font-semibold tracking-wide text-sky-300">
              <Droplets className="h-3.5 w-3.5" />
              CEBU PLUMBING WATER TREATMENT SUPPLY AND SERVICES
            </span>
            <h1 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
              ENTRUST YOUR WATER SYSTEM ON OUR HANDS
            </h1>
            <p className="mt-2.5 text-sm font-bold uppercase tracking-wider text-sky-300 sm:text-base">
              WE OFFER GOOD QUALITY PRODUCTS AND SERVICES
            </p>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
              {business.bio}
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5">
              <Link
                to="/products"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sky-500 px-6 py-3.5 text-sm font-semibold text-navy-950 shadow-sm transition-all hover:bg-sky-400 sm:w-auto"
              >
                Explore Products
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-xs transition-colors hover:bg-white/15 sm:w-auto"
              >
                Contact Us
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-3 gap-4 border-t border-white/10 pt-6 sm:max-w-lg">
              <div>
                <p className="text-sm font-semibold text-white">10 Categories</p>
                <p className="mt-0.5 text-xs text-slate-400">Plumbing & water treatment</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-white">Installation</p>
                <p className="mt-0.5 text-xs text-slate-400">Setup, maintenance & repair</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-sky-300">Free Delivery</p>
                <p className="mt-0.5 text-xs text-slate-400">Within Metro Cebu</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-white/15 bg-navy-800/60 p-2 shadow-2xl">
              <div className="overflow-hidden rounded-xl">
                <img
                  src="/hero-water-station.jpg"
                  alt="Cebu Plumbing technicians installing water refilling station equipment"
                  className="aspect-[4/3] h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
