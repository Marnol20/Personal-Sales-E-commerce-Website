import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, Mail, MapPin, Phone, Send } from 'lucide-react';
import { useSalesRep } from '../context/SalesRepContext';
import { useDialog } from '../context/DialogContext';
import { submitCustomerInquiry } from '../services/inquiryService';

export default function Footer() {
  const SALES_REP = useSalesRep();
  const { showSuccess, showError } = useDialog();
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);
  const currentYear = new Date().getFullYear();

  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();
    const clean = newsletterEmail.trim();
    if (!clean || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      showError('Please enter a valid email address.', 'Invalid Email');
      return;
    }
    setSubscribing(true);
    const res = await submitCustomerInquiry({
      customerName: 'Newsletter Subscriber',
      contact: clean,
      message: `Customer subscribed to the Cebu Plumbing newsletter (${clean}).`,
      productId: null,
      productName: 'Newsletter Subscription',
    });
    setSubscribing(false);
    if (!res.success) {
      showError(res.error || 'Could not subscribe right now. Please try again.');
      return;
    }
    setNewsletterEmail('');
    showSuccess('Thank you for subscribing to Cebu Plumbing updates!', 'Subscribed');
  };

  return (
    <footer className="border-t border-navy-800 bg-navy-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand */}
          <div className="md:col-span-4">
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
          <div className="md:col-span-2">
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

          {/* Customer Service */}
          <div className="md:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-400">
              Customer Service
            </h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <Link to="/faqs" className="transition-colors hover:text-sky-300">
                  FAQs
                </Link>
              </li>
              <li>
                <Link to="/return-and-exchange" className="transition-colors hover:text-sky-300">
                  Return and Exchange
                </Link>
              </li>
              <li>
                <Link to="/terms" className="transition-colors hover:text-sky-300">
                  Terms and Conditions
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

            {/* Newsletter */}
            <div className="mt-6 border-t border-white/10 pt-5">
              <h4 className="text-xs font-semibold uppercase tracking-widest text-slate-400">
                Newsletter
              </h4>
              <p className="mt-1.5 text-xs text-slate-400">
                Get updates on new water treatment equipment, promos, and packages.
              </p>
              <form
                onSubmit={handleNewsletterSubmit}
                className="mt-3 flex gap-2"
              >
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="min-w-0 flex-1 rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-xs text-white placeholder:text-slate-400 focus:border-sky-400 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={subscribing}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-sky-500 px-3.5 py-2 text-xs font-bold text-navy-950 transition-colors hover:bg-sky-400 disabled:opacity-60 cursor-pointer"
                >
                  {subscribing ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Send className="h-3.5 w-3.5" />
                  )}
                  Subscribe
                </button>
              </form>
            </div>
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
