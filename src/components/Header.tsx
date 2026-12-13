import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bookmark,
  ChevronDown,
  Facebook,
  Instagram,
  Menu,
  MessageCircle,
  Moon,
  Search,
  Send,
  Sun,
  Twitter,
  X,
  Youtube,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useApp } from '../context/AppContext';

type DropdownKey = 'shayari' | 'poetry' | 'quotes' | 'categories' | null;

export function Header() {
  const {
    theme,
    toggleTheme,
    categories,
    settings,
    bookmarkedIds,
    searchOpen,
    setSearchOpen,
  } = useApp();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<DropdownKey>(null);
  const [mobileCatOpen, setMobileCatOpen] = useState(false);
  const [queryText, setQueryText] = useState('');

  const navRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMobileOpen(false);
    setOpenDropdown(null);
    setSearchOpen(false);
  }, [location.pathname, setSearchOpen]);

  useEffect(() => {
    if (searchOpen) {
      window.setTimeout(() => searchInputRef.current?.focus(), 60);
    }
  }, [searchOpen]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = queryText.trim();
    setSearchOpen(false);
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search');
  };

  const handleSubscribeClick = () => {
    if (location.pathname === '/') {
      const el = document.getElementById('newsletter');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    navigate('/#newsletter');
  };

  const shayariMenu = [
    { label: 'All Shayari', to: '/shayari' },
    { label: 'Love Shayari', to: '/category/love-shayari' },
    { label: 'Romantic Shayari', to: '/category/romantic-shayari' },
    { label: 'Sad Shayari', to: '/category/sad-shayari' },
    { label: 'Friendship Shayari', to: '/category/friendship-shayari' },
    { label: 'Life Shayari', to: '/category/life-shayari' },
  ];

  const poetryMenu = [
    { label: 'All Poetry', to: '/poetry' },
    { label: 'Assamese Poetry', to: '/category/assamese-shayari' },
    { label: 'Hindi Shayari', to: '/category/hindi-shayari' },
    { label: 'English Poetry', to: '/category/english-poetry' },
  ];

  const quotesMenu = [
    { label: 'All Quotes', to: '/quotes' },
    { label: 'Motivational Quotes', to: '/category/motivational-quotes' },
    { label: 'Birthday Wishes', to: '/category/birthday-wishes' },
    { label: 'Anniversary Wishes', to: '/category/anniversary-wishes' },
  ];

  const topSocials = [
    { label: 'WhatsApp', href: settings.socialLinks.whatsapp, icon: MessageCircle },
    { label: 'Facebook', href: settings.socialLinks.facebook, icon: Facebook },
    { label: 'Instagram', href: settings.socialLinks.instagram, icon: Instagram },
    { label: 'YouTube', href: settings.socialLinks.youtube, icon: Youtube },
    { label: 'Telegram', href: settings.socialLinks.telegram, icon: Send },
    { label: 'X', href: settings.socialLinks.x, icon: Twitter },
  ].filter((s) => s.href && /^https?:\/\//i.test(s.href));

  const navLinkClass = (path: string) => {
    const active = location.pathname === path;
    return `relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
      active
        ? 'text-[#5B2A6E] dark:text-[#F082A9] after:absolute after:left-0 after:right-0 after:-bottom-0.5 after:h-0.5 after:bg-[#C84B78] dark:after:bg-[#F082A9]'
        : 'text-[#3A2350] dark:text-[#E2D6F0] hover:text-[#5B2A6E] dark:hover:text-white'
    }`;
  };

  return (
    <header className="sticky top-0 z-40 shadow-xs">
      {/* Level 1: Top Royal Purple Social & Tagline Bar (desktop & tablet) */}
      <div className="hidden md:block bg-gradient-to-r from-[#36145C] via-[#4C1D7B] to-[#63268F] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-3 min-w-0 truncate">
            <span className="font-medium text-[#FCE6F0] truncate">
              প্ৰতিটো শব্দত লুকাই আছে একোটা অনুভৱ।
            </span>
            <span aria-hidden="true" className="text-white/40">
              ·
            </span>
            <span className="text-[#E6D6F5] italic truncate">
              Every Word Has a Feeling.
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="flex items-center gap-2">
              {topSocials.map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  title={label}
                  className="w-6 h-6 rounded-full bg-white/10 hover:bg-[#C84B78] flex items-center justify-center transition-colors"
                >
                  <Icon className="w-3.5 h-3.5" />
                </a>
              ))}
            </div>
            <button
              type="button"
              onClick={handleSubscribeClick}
              className="px-3 py-1 rounded-full bg-[#C84B78] hover:bg-[#B23E68] text-white text-[11px] font-semibold whitespace-nowrap transition-colors"
            >
              Subscribe
            </button>
          </div>
        </div>
      </div>

      {/* Level 2: Main White / Lavender Navigation Header */}
      <div className="border-b border-[#E6DDF0] dark:border-[#2C203D] bg-white/95 dark:bg-[#130D1B]/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[68px] flex items-center justify-between gap-4">
          {/* Official Brand Logo on Left */}
          <Link
            to="/"
            className="shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C84B78] rounded-lg"
            aria-label="Tomar Anubhav Home"
          >
            <BrandLogo className="w-11 h-11" showWordmark showTagline={false} />
          </Link>

          {/* Desktop Navigation Dropdowns & Links */}
          <nav
            ref={navRef}
            aria-label="Primary Navigation"
            className="hidden xl:flex items-center gap-5"
          >
            <Link to="/" className={navLinkClass('/')}>
              Home
            </Link>

            {/* Shayari Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() =>
                  setOpenDropdown((prev) => (prev === 'shayari' ? null : 'shayari'))
                }
                className="flex items-center gap-1 py-1 text-sm font-medium whitespace-nowrap text-[#3A2350] dark:text-[#E2D6F0] hover:text-[#5B2A6E] dark:hover:text-white"
              >
                <span>Shayari</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${
                    openDropdown === 'shayari' ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {openDropdown === 'shayari' && (
                <div className="absolute left-0 top-full mt-3 w-52 rounded-xl border border-[#E6DDF0] dark:border-[#322446] bg-white dark:bg-[#1C1427] shadow-xl py-1.5 z-50">
                  {shayariMenu.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      className="block px-4 py-2 text-sm text-[#241731] dark:text-[#F7F1FA] hover:bg-[#F6F0FA] dark:hover:bg-[#271C37]"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Poetry Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() =>
                  setOpenDropdown((prev) => (prev === 'poetry' ? null : 'poetry'))
                }
                className="flex items-center gap-1 py-1 text-sm font-medium whitespace-nowrap text-[#3A2350] dark:text-[#E2D6F0] hover:text-[#5B2A6E] dark:hover:text-white"
              >
                <span>Poetry</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${
                    openDropdown === 'poetry' ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {openDropdown === 'poetry' && (
                <div className="absolute left-0 top-full mt-3 w-52 rounded-xl border border-[#E6DDF0] dark:border-[#322446] bg-white dark:bg-[#1C1427] shadow-xl py-1.5 z-50">
                  {poetryMenu.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      className="block px-4 py-2 text-sm text-[#241731] dark:text-[#F7F1FA] hover:bg-[#F6F0FA] dark:hover:bg-[#271C37]"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Quotes Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() =>
                  setOpenDropdown((prev) => (prev === 'quotes' ? null : 'quotes'))
                }
                className="flex items-center gap-1 py-1 text-sm font-medium whitespace-nowrap text-[#3A2350] dark:text-[#E2D6F0] hover:text-[#5B2A6E] dark:hover:text-white"
              >
                <span>Quotes</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${
                    openDropdown === 'quotes' ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {openDropdown === 'quotes' && (
                <div className="absolute left-0 top-full mt-3 w-52 rounded-xl border border-[#E6DDF0] dark:border-[#322446] bg-white dark:bg-[#1C1427] shadow-xl py-1.5 z-50">
                  {quotesMenu.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      className="block px-4 py-2 text-sm text-[#241731] dark:text-[#F7F1FA] hover:bg-[#F6F0FA] dark:hover:bg-[#271C37]"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* All Categories Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() =>
                  setOpenDropdown((prev) => (prev === 'categories' ? null : 'categories'))
                }
                className="flex items-center gap-1 py-1 text-sm font-medium whitespace-nowrap text-[#3A2350] dark:text-[#E2D6F0] hover:text-[#5B2A6E] dark:hover:text-white"
              >
                <span>Categories</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${
                    openDropdown === 'categories' ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {openDropdown === 'categories' && (
                <div className="absolute left-0 top-full mt-3 w-72 rounded-xl border border-[#E6DDF0] dark:border-[#322446] bg-white dark:bg-[#1C1427] shadow-xl py-1.5 z-50 max-h-[70vh] overflow-y-auto divide-y divide-[#F4EFF9] dark:divide-[#281D38]">
                  {categories.map((cat) => (
                    <Link
                      key={cat.id}
                      to={`/category/${cat.slug}`}
                      className="px-4 py-2.5 flex items-center justify-between gap-2 text-sm text-[#241731] dark:text-[#F7F1FA] hover:bg-[#F6F0FA] dark:hover:bg-[#271C37]"
                    >
                      <span className="font-medium truncate">{cat.name}</span>
                      {cat.localName && (
                        <span className="text-xs text-[#7B6B8E] dark:text-[#A998BF] truncate max-w-[110px]">
                          {cat.localName}
                        </span>
                      )}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link to="/about" className={navLinkClass('/about')}>
              About Us
            </Link>
            <Link to="/contact" className={navLinkClass('/contact')}>
              Contact Us
            </Link>
          </nav>

          {/* Right Utilities: Search Bar, Bookmarks, Light/Dark, Hamburger */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <form
              onSubmit={handleSearchSubmit}
              className="hidden md:flex items-center rounded-xl border border-[#E2D6EE] dark:border-[#34264A] bg-[#F8F4FC] dark:bg-[#1D142B] px-3 py-1.5 w-44 lg:w-52 focus-within:ring-2 focus-within:ring-[#C84B78]"
            >
              <input
                type="search"
                value={queryText}
                onChange={(e) => setQueryText(e.target.value)}
                placeholder="Search Shayari..."
                aria-label="Search Shayari"
                className="w-full bg-transparent text-xs text-[#241731] dark:text-[#F7F1FA] placeholder:text-[#86759C] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Submit Search"
                className="text-[#5B2A6E] dark:text-[#F082A9] hover:opacity-80 pl-1"
              >
                <Search className="w-3.5 h-3.5" />
              </button>
            </form>

            <button
              type="button"
              onClick={() => setSearchOpen(!searchOpen)}
              aria-label="Open Search"
              className="md:hidden w-10 h-10 flex items-center justify-center rounded-lg text-[#4B3D5C] dark:text-[#D5C9E3] hover:bg-[#F2EBF8] dark:hover:bg-[#261B36]"
            >
              <Search className="w-[18px] h-[18px]" />
            </button>

            <Link
              to="/saved"
              aria-label={`Saved Shayari (${bookmarkedIds.length})`}
              className="relative w-10 h-10 flex items-center justify-center rounded-lg text-[#4B3D5C] dark:text-[#D5C9E3] hover:bg-[#F2EBF8] dark:hover:bg-[#261B36] transition-colors"
            >
              <Bookmark className="w-[18px] h-[18px]" />
              {bookmarkedIds.length > 0 && (
                <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#C84B78] text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                  {bookmarkedIds.length}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="w-10 h-10 flex items-center justify-center rounded-lg text-[#4B3D5C] dark:text-[#D5C9E3] hover:bg-[#F2EBF8] dark:hover:bg-[#261B36] transition-colors"
            >
              {theme === 'dark' ? (
                <Sun className="w-[18px] h-[18px]" />
              ) : (
                <Moon className="w-[18px] h-[18px]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle Menu"
              aria-expanded={mobileOpen}
              className="xl:hidden w-11 h-11 flex items-center justify-center rounded-lg text-[#241731] dark:text-[#F7F1FA] hover:bg-[#F2EBF8] dark:hover:bg-[#261B36]"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Expandable Search */}
        {searchOpen && (
          <div className="md:hidden border-t border-[#E6DDF0] dark:border-[#2C203D] bg-white dark:bg-[#191124] px-4 py-3">
            <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
              <Search className="w-4 h-4 text-[#7B6B8E] shrink-0" />
              <input
                ref={searchInputRef}
                type="search"
                value={queryText}
                onChange={(e) => setQueryText(e.target.value)}
                placeholder="Search Shayari, poetry, or author..."
                className="flex-1 bg-transparent text-sm text-[#241731] dark:text-[#F7F1FA] focus:outline-none py-1.5"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#5B2A6E] text-white text-xs font-semibold"
              >
                Search
              </button>
            </form>
          </div>
        )}

        {/* Responsive Hamburger Drawer */}
        {mobileOpen && (
          <div className="xl:hidden border-t border-[#E6DDF0] dark:border-[#2C203D] bg-[#FCF9F5] dark:bg-[#130D1B] max-h-[80vh] overflow-y-auto">
            <nav aria-label="Mobile Navigation" className="px-4 py-4 flex flex-col gap-1">
              {[
                { label: 'Home', to: '/' },
                { label: 'All Shayari', to: '/shayari' },
                { label: 'Poetry', to: '/poetry' },
                { label: 'Quotes', to: '/quotes' },
              ].map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="min-h-[44px] flex items-center px-3 rounded-lg text-base font-medium text-[#241731] dark:text-[#F7F1FA] hover:bg-[#F2EBF8] dark:hover:bg-[#231833]"
                >
                  {item.label}
                </Link>
              ))}

              <button
                type="button"
                onClick={() => setMobileCatOpen((prev) => !prev)}
                className="min-h-[44px] flex items-center justify-between px-3 rounded-lg text-base font-medium text-[#241731] dark:text-[#F7F1FA] hover:bg-[#F2EBF8] dark:hover:bg-[#231833]"
              >
                <span>All Categories</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${mobileCatOpen ? 'rotate-180' : ''}`}
                />
              </button>
              {mobileCatOpen && (
                <div className="pl-4 flex flex-col gap-0.5 pb-2">
                  {categories.map((cat) => (
                    <Link
                      key={cat.id}
                      to={`/category/${cat.slug}`}
                      className="min-h-[40px] flex items-center px-3 rounded-lg text-sm text-[#4B3D5C] dark:text-[#D5C9E3] hover:bg-[#F2EBF8] dark:hover:bg-[#231833]"
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>
              )}

              <Link
                to="/about"
                className="min-h-[44px] flex items-center px-3 rounded-lg text-base font-medium text-[#241731] dark:text-[#F7F1FA] hover:bg-[#F2EBF8] dark:hover:bg-[#231833]"
              >
                About Us
              </Link>
              <Link
                to="/contact"
                className="min-h-[44px] flex items-center px-3 rounded-lg text-base font-medium text-[#241731] dark:text-[#F7F1FA] hover:bg-[#F2EBF8] dark:hover:bg-[#231833]"
              >
                Contact Us
              </Link>
              <Link
                to="/saved"
                className="min-h-[44px] flex items-center px-3 rounded-lg text-base font-medium text-[#241731] dark:text-[#F7F1FA] hover:bg-[#F2EBF8] dark:hover:bg-[#231833]"
              >
                Saved Favorites ({bookmarkedIds.length})
              </Link>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
