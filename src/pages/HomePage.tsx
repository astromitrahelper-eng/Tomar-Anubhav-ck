import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  Copy,
  Flame,
  Heart,
  Mail,
  MessageCircle,
} from 'lucide-react';
import { isShayariPubliclyVisible, useApp } from '../context/AppContext';
import { ARTWORK_ASSETS } from '../data/seedData';
import { SafeImage } from '../components/SafeImage';
import { ShayariCard } from '../components/ShayariCard';
import { CategoryIcon } from '../components/CategoryIcon';
import { SeoHead } from '../components/SeoHead';
import { AdPlacement } from '../components/AdPlacement';

export function HomePage() {
  const { shayaris, categories, settings, subscribeNewsletter, showToast } = useApp();
  const [quoteCopied, setQuoteCopied] = useState(false);
  const [featuredCopied, setFeaturedCopied] = useState(false);

  // Newsletter state
  const [subEmail, setSubEmail] = useState('');
  const [subLoading, setSubLoading] = useState(false);
  const [subSuccess, setSubSuccess] = useState(false);
  const [subError, setSubError] = useState('');

  const publishedShayaris = useMemo(
    () => shayaris.filter((s) => isShayariPubliclyVisible(s)),
    [shayaris]
  );

  const latestList = useMemo(
    () =>
      [...publishedShayaris]
        .sort((a, b) => b.publishedDate.localeCompare(a.publishedDate))
        .slice(0, 4),
    [publishedShayaris]
  );

  const featuredHeroPost = useMemo(() => {
    const picked = publishedShayaris.filter((s) => s.featured);
    return picked[0] || publishedShayaris[0];
  }, [publishedShayaris]);

  const popularList = useMemo(
    () =>
      [...publishedShayaris]
        .sort((a, b) => b.views + b.likes * 3 - (a.views + a.likes * 3))
        .slice(0, 3),
    [publishedShayaris]
  );

  const handleCopyDailyQuote = async () => {
    const text = `"${settings.dailyQuoteText}"\n— ${settings.dailyQuoteAuthor} (Tomar Anubhav)`;
    try {
      await navigator.clipboard.writeText(text);
      setQuoteCopied(true);
      showToast('Daily quote copied to clipboard.', 'success');
      window.setTimeout(() => setQuoteCopied(false), 2000);
    } catch {
      showToast('Unable to copy text.', 'error');
    }
  };

  const handleCopyFeatured = async () => {
    if (!featuredHeroPost) return;
    const text = `${featuredHeroPost.title}\n\n${featuredHeroPost.content}\n\n— ${featuredHeroPost.authorName} (Tomar Anubhav)`;
    try {
      await navigator.clipboard.writeText(text);
      setFeaturedCopied(true);
      showToast('Featured Shayari copied.', 'success');
      window.setTimeout(() => setFeaturedCopied(false), 2000);
    } catch {
      showToast('Unable to copy text.', 'error');
    }
  };

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubError('');
    const clean = subEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      setSubError('Please enter a valid email address.');
      return;
    }
    setSubLoading(true);
    try {
      await subscribeNewsletter(clean, '', 'homepage-right-panel');
      setSubSuccess(true);
      setSubEmail('');
      showToast('Subscribed to Tomar Anubhav!', 'success');
    } catch {
      setSubError('Subscription failed. Please try again.');
    } finally {
      setSubLoading(false);
    }
  };

  const dailyWhatsAppUrl = `https://wa.me/?text=${encodeURIComponent(
    `"${settings.dailyQuoteText}"\n— ${settings.dailyQuoteAuthor}\n\n${
      typeof window !== 'undefined' ? window.location.origin : ''
    }`
  )}`;

  return (
    <div>
      <SeoHead
        title={settings.seo.defaultTitle}
        description={settings.seo.defaultDescription}
        canonicalPath="/"
        ogImage={settings.seo.ogImage}
      />

      {/* 1. HERO BANNER */}
      <section className="relative overflow-hidden border-b border-[#E6DDF0] dark:border-[#2C203D]">
        <div className="relative min-h-[470px] lg:min-h-[540px] flex items-center">
          <div className="absolute inset-0">
            <SafeImage
              src={ARTWORK_ASSETS.hero}
              alt="Romantic purple sunset over a moonlit lake with a couple sitting on a wooden pier surrounded by pink roses and a glowing lantern"
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#210C3A]/85 via-[#2C1149]/55 to-[#210C3A]/35" />
          </div>

          <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-16 lg:py-24 flex flex-col lg:flex-row lg:items-center justify-between gap-10">
            {/* Left Heading, Subtitle & CTAs */}
            <div className="max-w-xl space-y-5">
              <p className="text-xs sm:text-sm tracking-[0.16em] uppercase text-[#FAD4E4] font-semibold">
                TOMAR ANUBHAV · তোমাৰ অনুভৱ
              </p>

              <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[3.5rem] font-bold text-white leading-[1.12] text-balance drop-shadow-sm">
                অনুভৱৰ পৃথিৱীলৈ স্বাগতম
              </h1>

              <p className="text-lg sm:text-xl text-[#F7EAF9] leading-relaxed font-medium">
                ইয়াত বিচাৰি পাবা তোমাৰ মনৰ কথাবোৰ।
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/shayari"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#C84B78] to-[#9E356B] hover:from-[#B53F6A] hover:to-[#8A2B5C] text-white text-sm font-semibold shadow-lg transition-all whitespace-nowrap shrink-0"
                >
                  <span>Explore Shayari</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-white/45 bg-white/15 hover:bg-white/25 backdrop-blur-sm text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Read More</span>
                </Link>
              </div>
            </div>

            {/* Right-Side Decorative Text */}
            <div className="lg:text-right select-none">
              <p className="font-editorial italic text-2xl sm:text-3xl lg:text-4xl leading-snug text-white/95 drop-shadow-md">
                Dream Big...
                <br />
                Feel Deep...
                <br />
                Live Happy...
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. POPULAR CATEGORIES HORIZONTAL PANEL */}
      <section
        aria-labelledby="categories-heading"
        className="border-b border-[#E6DDF0] dark:border-[#2C203D] bg-gradient-to-r from-[#F9F4FC] via-white to-[#FDF3F7] dark:from-[#1A1127] dark:via-[#150E20] dark:to-[#221329]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h2
              id="categories-heading"
              className="font-editorial text-2xl font-semibold text-[#3C1459] dark:text-[#F7F1FA]"
            >
              Popular Categories
            </h2>
            <Link
              to="/shayari"
              className="text-xs font-semibold text-[#6E348E] dark:text-[#F082A9] hover:underline whitespace-nowrap"
            >
              View All →
            </Link>
          </div>

          <div className="flex items-stretch gap-3 overflow-x-auto pb-2 lg:grid lg:grid-cols-6 xl:grid-cols-11 lg:overflow-visible">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/category/${cat.slug}`}
                className="group min-w-[116px] lg:min-w-0 flex flex-col items-center justify-center text-center p-3 rounded-2xl border border-[#E7DCF2] dark:border-[#2E2142] bg-white dark:bg-[#1E152C] hover:border-[#C84B78] dark:hover:border-[#F082A9] hover:shadow-sm transition-all shrink-0"
              >
                <div className="w-10 h-10 rounded-full bg-[#F6EFFB] dark:bg-[#2A1E3D] flex items-center justify-center mb-2 group-hover:scale-105 transition-transform">
                  <CategoryIcon slug={cat.slug} className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-semibold leading-tight text-[#2D1A40] dark:text-[#F7F1FA] group-hover:text-[#C84B78] dark:group-hover:text-[#F082A9] line-clamp-2">
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. CORE 3-COLUMN HOMEPAGE CONTENT SECTIONS */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-16">
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
          {/* LEFT SECTION: LATEST POSTS */}
          <div className="lg:col-span-4 flex flex-col rounded-3xl border border-[#E6DDF0] dark:border-[#2C203D] bg-white dark:bg-[#1C1427] p-6 shadow-xs">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#EFE8F6] dark:border-[#2C203D]">
              <h2 className="font-editorial text-2xl font-bold text-[#3C1459] dark:text-[#F7F1FA]">
                Latest Posts
              </h2>
              <Link
                to="/shayari"
                className="text-xs font-semibold text-[#C84B78] dark:text-[#F082A9] hover:underline"
              >
                See All
              </Link>
            </div>

            <div className="flex-1 divide-y divide-[#F2EAF8] dark:divide-[#2A1F3B]">
              {latestList.map((post) => (
                <article key={post.id} className="py-4 first:pt-0 last:pb-0 flex gap-3.5 items-start">
                  <Link
                    to={`/shayari/${post.slug}`}
                    className="w-20 h-20 rounded-xl overflow-hidden shrink-0 bg-[#F3ECF8] dark:bg-[#241934]"
                  >
                    <SafeImage
                      src={post.thumbnailImage || post.featuredImage}
                      alt={post.title}
                      fallbackTitle={post.title}
                      className="w-full h-full object-cover"
                    />
                  </Link>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-1.5 text-[11px] text-[#7B6B8E] dark:text-[#B5A3CC]">
                      <Link
                        to={`/category/${post.categorySlug}`}
                        className="font-semibold text-[#6E348E] dark:text-[#F082A9] hover:underline truncate"
                      >
                        {post.categoryName}
                      </Link>
                      <span aria-hidden="true">·</span>
                      <time dateTime={post.publishedDate} className="tabular-nums shrink-0">
                        {post.publishedDate}
                      </time>
                    </div>
                    <h3 className="font-editorial text-lg font-semibold leading-snug text-[#241731] dark:text-[#F7F1FA] line-clamp-2">
                      <Link
                        to={`/shayari/${post.slug}`}
                        className="hover:text-[#C84B78] dark:hover:text-[#F082A9]"
                      >
                        {post.title}
                      </Link>
                    </h3>
                    <Link
                      to={`/shayari/${post.slug}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#5B2A6E] dark:text-[#F082A9] hover:underline pt-0.5"
                    >
                      <span>Read More</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* CENTER SECTION: FEATURED SHAYARI */}
          <div className="lg:col-span-4 flex flex-col rounded-3xl border border-[#E6DDF0] dark:border-[#2C203D] bg-white dark:bg-[#1C1427] overflow-hidden shadow-xs">
            <div className="px-6 pt-6 pb-4 flex items-center justify-between border-b border-[#EFE8F6] dark:border-[#2C203D]">
              <h2 className="font-editorial text-2xl font-bold text-[#3C1459] dark:text-[#F7F1FA]">
                Featured Shayari
              </h2>
              <span className="text-[11px] uppercase tracking-widest text-[#C84B78] dark:text-[#F082A9] font-semibold">
                Editor’s Pick
              </span>
            </div>

            {featuredHeroPost && (
              <div className="relative flex-1 min-h-[380px] flex flex-col justify-between">
                <div className="absolute inset-0">
                  <SafeImage
                    src={featuredHeroPost.featuredImage}
                    alt={featuredHeroPost.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1E0B33]/95 via-[#2C1248]/78 to-[#2C1248]/50" />
                </div>

                <div className="relative z-10 p-6 flex-1 flex flex-col justify-between text-white">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#F5C6D8]">
                    <span>{featuredHeroPost.categoryName}</span>
                    <span>{featuredHeroPost.language}</span>
                  </div>

                  <div className="my-6 space-y-4 text-center">
                    <h3 className="font-editorial text-2xl sm:text-3xl font-semibold text-white">
                      {featuredHeroPost.title}
                    </h3>
                    <p className="font-editorial italic text-lg sm:text-xl leading-relaxed text-[#F8EEF9] whitespace-pre-line">
                      {featuredHeroPost.content}
                    </p>
                    <p className="text-xs font-medium tracking-wide text-[#F3C2D6]">
                      — {featuredHeroPost.authorName} · তোমাৰ অনুভৱ
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-4 border-t border-white/15">
                    <button
                      type="button"
                      onClick={handleCopyFeatured}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold transition-colors"
                    >
                      {featuredCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{featuredCopied ? 'Copied' : 'Copy'}</span>
                    </button>

                    <Link
                      to={`/shayari/${featuredHeroPost.slug}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#C84B78] hover:bg-[#B23E68] text-white text-xs font-semibold transition-colors"
                    >
                      <span>Open Full Post</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* RIGHT SECTION: DAILY FEELING + NEWSLETTER SUBSCRIBE */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            {/* Daily Feeling Card with Lotus Illustration */}
            <div className="rounded-3xl border border-[#E6DDF0] dark:border-[#2C203D] bg-gradient-to-br from-[#F7F0FB] via-white to-[#FDF1F6] dark:from-[#211530] dark:via-[#1C1427] dark:to-[#2B172A] overflow-hidden shadow-xs flex-1 flex flex-col">
              <div className="px-6 pt-5 pb-3 flex items-center justify-between border-b border-[#ECE2F5] dark:border-[#312244]">
                <h2 className="font-editorial text-2xl font-bold text-[#3C1459] dark:text-[#F7F1FA]">
                  Daily Feeling
                </h2>
                <span className="text-xs font-medium text-[#8C4D87] dark:text-[#F082A9]">
                  আজিৰ অনুভৱ
                </span>
              </div>

              <div className="h-36 overflow-hidden">
                <SafeImage
                  src={ARTWORK_ASSETS.lotus}
                  alt="Blooming lotus flower floating on twilight water"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between space-y-4 text-center">
                <blockquote className="font-editorial italic text-xl leading-relaxed text-[#241731] dark:text-[#F7F1FA]">
                  “{settings.dailyQuoteText}”
                </blockquote>
                <p className="text-xs font-medium text-[#645378] dark:text-[#C5B5D9]">
                  — {settings.dailyQuoteAuthor}
                </p>

                <div className="flex items-center justify-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={handleCopyDailyQuote}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#5B2A6E] hover:bg-[#481F58] dark:bg-[#C84B78] text-white text-xs font-semibold transition-colors"
                  >
                    {quoteCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{quoteCopied ? 'Copied' : 'Copy'}</span>
                  </button>
                  <a
                    href={dailyWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] bg-white dark:bg-[#130D1B] text-xs font-semibold text-[#241731] dark:text-[#F7F1FA]"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Newsletter Subscribe Box */}
            <div
              id="newsletter"
              className="rounded-3xl border border-[#E6DDF0] dark:border-[#2C203D] bg-gradient-to-br from-[#3C1560] to-[#5B2378] text-white p-6 shadow-xs space-y-3"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4 text-[#FBCFE0]" />
                </div>
                <div>
                  <h2 className="font-editorial text-xl font-bold leading-tight">
                    Newsletter Subscribe
                  </h2>
                  <p className="text-[11px] text-[#E6D6F5]">
                    Fresh Shayari &amp; Poetry straight to your inbox
                  </p>
                </div>
              </div>

              {subSuccess ? (
                <div className="p-3 rounded-xl bg-white/15 text-xs font-medium text-[#FCE6F0]">
                  Thank you for subscribing! Welcome to Tomar Anubhav.
                </div>
              ) : (
                <form onSubmit={handleNewsletterSubmit} className="space-y-2.5 pt-1">
                  <input
                    type="email"
                    required
                    value={subEmail}
                    onChange={(e) => setSubEmail(e.target.value)}
                    placeholder="Enter your email address"
                    aria-label="Newsletter email address"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white text-[#241731] placeholder:text-[#7B6B8E] text-xs focus:outline-none focus:ring-2 focus:ring-[#F47AA4]"
                  />
                  {subError && <p className="text-xs text-[#FFD0E0]">{subError}</p>}
                  <button
                    type="submit"
                    disabled={subLoading}
                    className="w-full py-2.5 rounded-xl bg-[#C84B78] hover:bg-[#B23E68] text-white text-xs font-semibold transition-colors disabled:opacity-60"
                  >
                    {subLoading ? 'Subscribing...' : 'Subscribe Now'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>

        <AdPlacement slotId="homepage-mid" />

        {/* Most Popular Collection Strip */}
        <section aria-labelledby="popular-heading" className="space-y-7">
          <div className="flex items-end justify-between gap-4 pb-4 border-b border-[#E6DDF0] dark:border-[#2C203D]">
            <div className="space-y-1">
              <p className="text-xs uppercase tracking-[0.16em] text-[#C84B78] dark:text-[#F082A9] font-semibold flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5" />
                <span>Trending Verses</span>
              </p>
              <h2
                id="popular-heading"
                className="font-editorial text-3xl sm:text-4xl font-semibold text-[#241731] dark:text-[#F7F1FA]"
              >
                Most Popular Shayari
              </h2>
            </div>
            <Link
              to="/shayari"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#5B2A6E] dark:text-[#F082A9] hover:underline"
            >
              <span>Explore All</span>
              <Heart className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {popularList.map((item) => (
              <ShayariCard key={item.id} shayari={item} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
