import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Search, ShoppingBag, User, Menu, X, ShieldCheck } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useSiteSettings } from '../context/SiteSettingsContext.jsx';

const NAV_LINKS = [
  { label: 'Shop All', to: '/shop' },
  { label: 'Modest Wear', to: '/shop?category=modest-wear' },
  { label: 'Kaftans', to: '/shop?category=kaftans-rtw' },
  { label: 'Fragrances', to: '/shop?category=fragrances' },
  { label: 'Lifestyle', to: '/shop?category=lifestyle' },
  { label: 'Atelier', to: '/about' },
];

export default function Navbar() {
  const { count, setDrawerOpen } = useCart();
  const { user, isAdmin, openAuthModal } = useAuth();
  const { settings } = useSiteSettings();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setSearchOpen(false);
  }, [location.pathname, location.search]);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
    setSearchOpen(false);
    setQuery('');
  };

  return (
    <header className="sticky top-0 z-40">
      {/* Announcement Bar */}
      <div className="bg-[#171513] text-[#FAF8F4] text-[11px] tracking-[0.14em] uppercase py-2 px-4 text-center">
        <span>{settings.announcement_text}</span>
        {settings.announcement_code && (
          <>
            <span className="hidden sm:inline mx-3 text-[#A07D4F]">•</span>
            <span className="hidden sm:inline">
              Use code <strong className="font-semibold text-[#D6B98E]">{settings.announcement_code}</strong>{' '}
              {settings.announcement_code_label}
            </span>
          </>
        )}
      </div>

      {/* Main Navigation */}
      <div
        className={`transition-all duration-300 border-b ${
          scrolled
            ? 'bg-[#FAF8F4]/95 backdrop-blur-md border-[#E3DBCE] shadow-[0_4px_20px_-10px_rgba(23,21,19,0.08)]'
            : 'bg-[#FAF8F4] border-[#EAE2D5]'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-4">
          {/* Mobile menu button */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-2 -ml-2 text-[#171513] hover:text-[#A07D4F] transition-colors"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          {/* Wordmark */}
          <Link to="/" className="flex items-baseline gap-0.5 shrink-0 group">
            <span className="font-serif text-2xl sm:text-[29px] font-semibold tracking-[0.2em] text-[#171513] leading-none">
              ARAQAH
            </span>
            <span className="text-[11px] font-medium tracking-[0.12em] text-[#A07D4F] uppercase">.ng</span>
          </Link>

          {/* Desktop nav links */}
          <nav className="hidden lg:flex items-center gap-7">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                to={link.to}
                className="text-[12px] font-medium tracking-[0.12em] uppercase text-[#3A342E] hover:text-[#A07D4F] transition-colors relative py-1"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Action icons */}
          <div className="flex items-center gap-1 sm:gap-2">
            {isAdmin && (
              <Link
                to="/admin"
                className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-medium tracking-[0.1em] uppercase px-2.5 py-1.5 border border-[#D8CBB8] text-[#6F5432] hover:bg-[#171513] hover:text-[#FAF8F4] hover:border-[#171513] transition-colors mr-1"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Admin
              </Link>
            )}

            <button
              onClick={() => setSearchOpen(!searchOpen)}
              className="p-2 text-[#171513] hover:text-[#A07D4F] transition-colors"
              aria-label="Search catalog"
            >
              <Search className="w-[18px] h-[18px]" strokeWidth={1.6} />
            </button>

            <button
              onClick={() => (user ? navigate('/account') : openAuthModal('login'))}
              className="p-2 text-[#171513] hover:text-[#A07D4F] transition-colors flex items-center gap-1.5"
              aria-label="Account"
            >
              <User className="w-[18px] h-[18px]" strokeWidth={1.6} />
              {user && (
                <span className="hidden xl:inline text-[11px] font-medium tracking-wider uppercase text-[#6F665B]">
                  {user.name.split(' ')[0]}
                </span>
              )}
            </button>

            <button
              onClick={() => setDrawerOpen(true)}
              className="p-2 text-[#171513] hover:text-[#A07D4F] transition-colors relative"
              aria-label="Open shopping bag"
            >
              <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.6} />
              {count > 0 && (
                <span className="absolute top-1 right-0.5 min-w-[16px] h-[16px] px-1 bg-[#171513] text-[#FAF8F4] text-[10px] font-semibold flex items-center justify-center rounded-full">
                  {count}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Inline search bar */}
        {searchOpen && (
          <div className="border-t border-[#EAE2D5] bg-[#FAF8F4] px-4 py-4 animate-fade-in">
            <form onSubmit={handleSearch} className="max-w-2xl mx-auto flex items-center gap-3 border-b border-[#171513] pb-2">
              <Search className="w-4 h-4 text-[#6F665B]" />
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search abayas, embroidered kaftans, oud extraits, mabkhara..."
                className="flex-1 bg-transparent text-sm outline-none placeholder:text-[#968B7D]"
              />
              <button
                type="submit"
                className="text-[11px] tracking-[0.14em] uppercase font-medium text-[#171513] hover:text-[#A07D4F]"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-1 text-[#6F665B] hover:text-[#171513]"
              >
                <X className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        {/* Mobile navigation drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-[#EAE2D5] bg-[#FAF8F4] px-6 py-6 space-y-4 animate-fade-in">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                to={link.to}
                className="block text-sm tracking-[0.14em] uppercase text-[#171513] py-1.5 border-b border-[#F2EDE4]"
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-2 flex flex-col gap-3">
              <Link to="/account" className="text-xs tracking-[0.14em] uppercase text-[#6F665B]">
                {user ? `Account (${user.name})` : 'Sign In / Create Account'}
              </Link>
              {isAdmin && (
                <Link to="/admin" className="text-xs tracking-[0.14em] uppercase text-[#A07D4F] font-semibold">
                  Open Admin Studio
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
