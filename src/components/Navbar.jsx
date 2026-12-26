import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Droplets, Menu, Phone, Search, ShoppingCart, Truck, X } from 'lucide-react';
import { useSalesRep } from '../context/SalesRepContext';
import { useCart } from '../context/CartContext';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Products', to: '/products' },
  { label: 'Services', to: '/services' },
  { label: 'Reviews', to: '/reviews' },
  { label: 'About Us', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

export default function Navbar() {
  const SALES_REP = useSalesRep();
  const { totalItems, openCart } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const location = useLocation();
  const navigate = useNavigate();

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    navigate(trimmed ? `/products?q=${encodeURIComponent(trimmed)}` : '/products');
    setSearchOpen(false);
    setMobileMenuOpen(false);
  };

  const handleNavClick = (to) => {
    setMobileMenuOpen(false);
    if (to.startsWith('/#')) {
      const id = to.slice(2);
      if (location.pathname === '/') {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      } else {
        navigate('/');
        setTimeout(() => {
          const el = document.getElementById(id);
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }, 120);
      }
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-[#EFEFEF]/95 backdrop-blur-md">
      {/* Subtle Top Business Contact Bar */}
      <div className="bg-navy-950 text-slate-300">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-1.5 text-xs sm:px-6 lg:px-8">
          <p className="inline-flex items-center gap-1.5 truncate font-semibold text-sky-300">
            <Truck className="h-3.5 w-3.5 shrink-0" />
            FREE DELIVERY WITHIN METRO CEBU
          </p>
          <div className="hidden items-center gap-4 sm:flex">
            <a
              href={SALES_REP.phoneHref}
              className="inline-flex items-center gap-1.5 font-medium text-sky-300 transition-colors hover:text-white"
            >
              <Phone className="h-3 w-3" />
              {SALES_REP.phoneDisplay}
            </a>
            {SALES_REP.secondaryPhoneDisplay && (
              <a
                href={SALES_REP.secondaryPhoneHref}
                className="inline-flex items-center gap-1.5 font-medium text-sky-300 transition-colors hover:text-white"
              >
                <Phone className="h-3 w-3" />
                {SALES_REP.secondaryPhoneDisplay}
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-3 sm:px-6 sm:py-3.5 lg:px-8">
        {/* Logo */}
        <Link to="/" className="flex min-w-0 items-center gap-2 sm:gap-2.5 group">
          <img
            src="/logo.png"
            alt="CEBU PLUMBING WATER TREATMENT SUPPLY AND SERVICES"
            className="h-8 w-auto shrink-0 object-contain sm:h-11"
          />
          <div className="min-w-0 leading-tight">
            <span className="block truncate text-xs font-extrabold tracking-tight text-navy-900 sm:text-base">
              CEBU PLUMBING
            </span>
            <span className="block truncate text-[9px] font-bold tracking-wide text-sky-700 sm:text-[10px]">
              WATER TREATMENT SUPPLY &amp; SERVICES
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-8 md:flex" aria-label="Main navigation">
          {NAV_LINKS.map((link) => {
            const isActive =
              link.to === '/'
                ? location.pathname === '/' && !location.hash
                : location.pathname === link.to;

            return link.to.startsWith('/#') ? (
              <button
                key={link.label}
                type="button"
                onClick={() => handleNavClick(link.to)}
                className="text-sm font-medium text-slate-600 transition-colors hover:text-navy-800 cursor-pointer"
              >
                {link.label}
              </button>
            ) : (
              <Link
                key={link.label}
                to={link.to}
                className={`text-sm font-medium transition-colors ${
                  isActive
                    ? 'text-navy-800 font-semibold'
                    : 'text-slate-600 hover:text-navy-800'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-transparent text-slate-600 transition-colors hover:border-slate-200 hover:bg-white hover:text-navy-800 cursor-pointer"
            aria-label="Search products"
          >
            {searchOpen ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
          </button>

          <button
            type="button"
            onClick={openCart}
            className="relative flex h-10 w-10 items-center justify-center rounded-lg border border-transparent text-slate-600 transition-colors hover:border-slate-200 hover:bg-white hover:text-navy-800 cursor-pointer"
            aria-label={`Open shopping cart (${totalItems} items)`}
          >
            <ShoppingCart className="h-5 w-5" />
            {totalItems > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-navy-900 px-1 text-[10px] font-bold text-white shadow-xs">
                {totalItems}
              </span>
            )}
          </button>

          <Link
            to="/contact"
            className="hidden rounded-lg bg-navy-800 px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-navy-700 md:inline-flex"
          >
            Contact Us
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-50 hover:text-navy-800 md:hidden cursor-pointer"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-slate-100 bg-slate-50/90 px-4 py-3 sm:px-6 lg:px-8">
          <form
            onSubmit={handleSearchSubmit}
            className="mx-auto flex max-w-2xl items-center gap-2"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search water bottles, filters, dispensers, caps..."
                autoFocus
                className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-800 placeholder:text-slate-400 focus:border-navy-600 focus:outline-none focus:ring-2 focus:ring-navy-100"
              />
            </div>
            <button
              type="submit"
              className="rounded-lg bg-navy-800 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-navy-700 cursor-pointer"
            >
              Search
            </button>
          </form>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-slate-100 bg-white px-4 pb-4 pt-2 md:hidden">
          <nav className="flex flex-col space-y-1" aria-label="Mobile navigation">
            {NAV_LINKS.map((link) =>
              link.to.startsWith('/#') ? (
                <button
                  key={link.label}
                  type="button"
                  onClick={() => handleNavClick(link.to)}
                  className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-navy-50 hover:text-navy-800"
                >
                  {link.label}
                </button>
              ) : (
                <Link
                  key={link.label}
                  to={link.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-navy-50 hover:text-navy-800"
                >
                  {link.label}
                </Link>
              )
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
