import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUp,
  Facebook,
  Heart,
  Instagram,
  MessageCircle,
  Send,
  ShieldCheck,
  Twitter,
  Youtube,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useApp } from '../context/AppContext';

export function Footer() {
  const { settings } = useApp();
  const [showTopBtn, setShowTopBtn] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setShowTopBtn(window.scrollY > 360);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentShareUrl =
    typeof window !== 'undefined' ? window.location.href : 'https://tomaranubhav.com';
  const currentTitle =
    typeof document !== 'undefined' ? document.title : 'Tomar Anubhav';
  const whatsappShareHref = `https://wa.me/?text=${encodeURIComponent(
    `${currentTitle} — ${currentShareUrl}`
  )}`;

  const socialItems = [
    {
      label: 'WhatsApp',
      href: settings.socialLinks.whatsapp || whatsappShareHref,
      icon: MessageCircle,
    },
    { label: 'Facebook', href: settings.socialLinks.facebook, icon: Facebook },
    { label: 'Instagram', href: settings.socialLinks.instagram, icon: Instagram },
    { label: 'YouTube', href: settings.socialLinks.youtube, icon: Youtube },
    { label: 'Telegram', href: settings.socialLinks.telegram, icon: Send },
    { label: 'X', href: settings.socialLinks.x, icon: Twitter },
  ].filter((item) => item.href && /^https?:\/\//i.test(item.href));

  return (
    <>
      <footer className="bg-gradient-to-r from-[#280F48] via-[#3A1762] to-[#4A1C72] text-white border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
          {/* Upper Brand & Quick Columns */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-8 border-b border-white/15 items-start">
            <div className="space-y-3">
              <Link to="/" className="inline-block">
                <BrandLogo className="w-11 h-11" showWordmark showTagline inverted />
              </Link>
              <p className="text-xs leading-relaxed text-[#E3D3F4] max-w-xs">
                প্ৰতিটো শব্দত লুকাই আছে একোটা অনুভৱ। A dedicated home for Assamese poetry,
                Hindi Shayari, and heartfelt English quotes.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-6 text-xs">
              <div className="space-y-2.5">
                <h3 className="font-semibold text-sm text-[#FBCFE0]">Explore</h3>
                <ul className="space-y-2 text-[#E3D3F4]">
                  <li><Link to="/" className="hover:text-white transition-colors">Home</Link></li>
                  <li><Link to="/shayari" className="hover:text-white transition-colors">All Shayari</Link></li>
                  <li><Link to="/poetry" className="hover:text-white transition-colors">Poetry</Link></li>
                  <li><Link to="/quotes" className="hover:text-white transition-colors">Quotes</Link></li>
                  <li><Link to="/about" className="hover:text-white transition-colors">About Us</Link></li>
                  <li><Link to="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
                </ul>
              </div>
              <div className="space-y-2.5">
                <h3 className="font-semibold text-sm text-[#FBCFE0]">Categories</h3>
                <ul className="space-y-2 text-[#E3D3F4]">
                  <li><Link to="/category/love-shayari" className="hover:text-white transition-colors">Love Shayari</Link></li>
                  <li><Link to="/category/sad-shayari" className="hover:text-white transition-colors">Sad Shayari</Link></li>
                  <li><Link to="/category/romantic-shayari" className="hover:text-white transition-colors">Romantic Shayari</Link></li>
                  <li><Link to="/category/assamese-shayari" className="hover:text-white transition-colors">Assamese Poetry</Link></li>
                  <li><Link to="/category/hindi-shayari" className="hover:text-white transition-colors">Hindi Shayari</Link></li>
                  <li><Link to="/category/english-poetry" className="hover:text-white transition-colors">English Poetry</Link></li>
                </ul>
              </div>
            </div>

            {/* Right: Follow Us + Social Icons */}
            <div className="space-y-3 md:text-right">
              <h3 className="font-semibold text-sm text-[#FBCFE0]">Follow Us</h3>
              <div className="flex flex-wrap md:justify-end gap-2">
                {socialItems.map(({ label, href, icon: Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    title={label}
                    className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#C84B78] border border-white/15 flex items-center justify-center transition-colors"
                  >
                    <Icon className="w-4 h-4" />
                  </a>
                ))}
              </div>
              <div className="inline-flex items-center gap-1.5 text-xs text-[#F5C6D8] pt-1">
                <span>Made with</span>
                <Heart className="w-3.5 h-3.5 fill-[#F47AA4] text-[#F47AA4]" />
                <span>for Poetry Lovers</span>
              </div>
            </div>
          </div>

          {/* Exact Reference Bottom Bar: Left Copyright | Center Legal & Sitemap | Right Back to Top & Admin */}
          <div className="flex flex-col lg:flex-row items-center justify-between gap-4 text-xs text-[#E3D3F4]">
            <p className="text-center lg:text-left">
              © 2026 Tomar Anubhav. All Rights Reserved. Powered by Bluemoon CK Publisher.
            </p>

            <nav aria-label="Footer Legal Navigation" className="flex flex-wrap items-center justify-center gap-4 sm:gap-5">
              <Link to="/privacy-policy" className="hover:text-white transition-colors">
                Privacy Policy
              </Link>
              <Link to="/terms-and-conditions" className="hover:text-white transition-colors">
                Terms &amp; Conditions
              </Link>
              <Link to="/disclaimer" className="hover:text-white transition-colors">
                Disclaimer
              </Link>
              <Link to="/copyright-policy" className="hover:text-white transition-colors">
                Copyright Policy
              </Link>
              <Link to="/sitemap" className="hover:text-white transition-colors">
                Sitemap
              </Link>
              <a
                href="/sitemap.xml"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                XML Sitemap
              </a>
            </nav>

            <div className="flex items-center gap-4 shrink-0">
              <Link
                to="/admin"
                className="inline-flex items-center gap-1 hover:text-white transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Admin</span>
              </Link>
              <button
                type="button"
                onClick={scrollToTop}
                className="inline-flex items-center gap-1 font-semibold text-[#FBCFE0] hover:text-white"
              >
                <span>Back to Top</span>
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Share & Back-to-Top Controls */}
      <div className="fixed bottom-5 right-5 z-30 flex flex-col gap-2.5">
        <a
          href={whatsappShareHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Share current page on WhatsApp"
          title="Share on WhatsApp"
          className="w-11 h-11 rounded-full bg-[#25D366] hover:bg-[#1EBE5C] text-white shadow-lg flex items-center justify-center transition-transform hover:scale-105"
        >
          <MessageCircle className="w-5 h-5" />
        </a>
        {showTopBtn && (
          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Back to Top"
            title="Back to Top"
            className="w-11 h-11 rounded-full bg-[#5B2A6E] hover:bg-[#491F59] dark:bg-[#C84B78] dark:hover:bg-[#B23E68] text-white shadow-lg flex items-center justify-center transition-transform hover:scale-105"
          >
            <ArrowUp className="w-5 h-5" />
          </button>
        )}
      </div>
    </>
  );
}
