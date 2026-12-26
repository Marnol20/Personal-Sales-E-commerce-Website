import { Link } from 'react-router-dom';
import { Droplets, Mail, MapPin, Phone } from 'lucide-react';
import { useSalesRep } from '../context/SalesRepContext';

export default function Footer() {
  const SALES_REP = useSalesRep();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-navy-800 bg-navy-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand */}
          <div className="md:col-span-5">
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 rounded-xl bg-[#EFEFEF] px-3 py-2 shadow-xs"
            >
              <img
                src="/logo.png"
                alt="CEBU PLUMBING WATER TREATMENT SUPPLY AND SERVICES"
                className="h-10 w-auto object-contain"
              />
              <div className="leading-tight">
                <span className="block text-sm font-extrabold tracking-tight text-navy-900">
                  CEBU PLUMBING
                </span>
                <span className="block text-[10px] font-bold tracking-wide text-sky-700">
                  WATER TREATMENT SUPPLY &amp; SERVICES
                </span>
              </div>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
              {SALES_REP.bio}
            </p>
          </div>

          {/* Navigation */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-400">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <Link to="/" className="transition-colors hover:text-sky-300">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/products" className="transition-colors hover:text-sky-300">
                  Product Catalog
                </Link>
              </li>
              <li>
                <Link to="/services" className="transition-colors hover:text-sky-300">
                  Services
                </Link>
              </li>
              <li>
                <Link to="/reviews" className="transition-colors hover:text-sky-300">
                  Ratings &amp; Reviews
                </Link>
              </li>
              <li>
                <Link to="/about" className="transition-colors hover:text-sky-300">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="transition-colors hover:text-sky-300">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="md:col-span-4">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-400">
              Contact Information
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-sky-400" />
                <div className="flex flex-wrap gap-x-2">
                  <a href={SALES_REP.phoneHref} className="transition-colors hover:text-white">
                    {SALES_REP.phoneDisplay}
                  </a>
                  {SALES_REP.secondaryPhoneDisplay && (
                    <>
                      <span>/</span>
                      <a href={SALES_REP.secondaryPhoneHref} className="transition-colors hover:text-white">
                        {SALES_REP.secondaryPhoneDisplay}
                      </a>
                    </>
                  )}
                </div>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-sky-400" />
                <a href={SALES_REP.emailHref} className="break-all transition-colors hover:text-white">
                  {SALES_REP.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
                <span>{SALES_REP.location}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-white/10 pt-6 text-center text-xs text-slate-400 sm:flex sm:items-center sm:justify-between sm:text-left">
          <p>
            &copy; {currentYear} {SALES_REP.businessName}. All rights reserved.
          </p>
          <p className="mt-2 sm:mt-0 text-slate-500">
            Catarman, Lilo-an, Cebu
          </p>
        </div>
      </div>
    </footer>
  );
}
