import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Bookmark, ChevronDown } from 'lucide-react';
import { isShayariPubliclyVisible, useApp } from '../context/AppContext';
import { ContentTypeOption, LanguageOption } from '../types';
import { ShayariCard } from '../components/ShayariCard';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';
import { NewsletterBox } from '../components/NewsletterBox';
import { ARTWORK_ASSETS } from '../data/seedData';

interface CollectionPageProps {
  mode: 'all' | 'poetry' | 'quotes' | 'category' | 'saved';
}

const PAGE_SIZE = 6;

export function CollectionPage({ mode }: CollectionPageProps) {
  const { slug } = useParams<{ slug?: string }>();
  const { shayaris, categories, bookmarkedIds } = useApp();

  const [languageFilter, setLanguageFilter] = useState<'All' | LanguageOption>('All');
  const [sortBy, setSortBy] = useState<'latest' | 'popular'>('latest');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const activeCategory = useMemo(
    () => (mode === 'category' && slug ? categories.find((c) => c.slug === slug) : undefined),
    [categories, mode, slug]
  );

  const pageMeta = useMemo(() => {
    if (mode === 'category' && activeCategory) {
      return {
        title: `${activeCategory.name} — Tomar Anubhav`,
        heading: activeCategory.name,
        localHeading: activeCategory.localName || '',
        description: activeCategory.description,
        coverImage: activeCategory.coverImage,
        canonicalPath: `/category/${activeCategory.slug}`,
      };
    }
    if (mode === 'poetry') {
      return {
        title: 'Poetry Collection — Tomar Anubhav',
        heading: 'Poetry & Verse',
        localHeading: 'কবিতা আৰু অনুভৱ',
        description:
          'Curated Assamese, Hindi, and English poetry reflecting moonlight, memory, and tender human moments.',
        coverImage: ARTWORK_ASSETS.nature,
        canonicalPath: '/poetry',
      };
    }
    if (mode === 'quotes') {
      return {
        title: 'Emotional & Motivational Quotes — Tomar Anubhav',
        heading: 'Emotional Quotes',
        localHeading: 'হৃদয়স্পৰ্শী উক্তি',
        description:
          'Quiet thoughts on resilience, love, gratitude, and calm inner strength.',
        coverImage: ARTWORK_ASSETS.life,
        canonicalPath: '/quotes',
      };
    }
    if (mode === 'saved') {
      return {
        title: 'Saved Favorites — Tomar Anubhav',
        heading: 'Your Saved Collection',
        localHeading: 'সংৰক্ষিত অনুভৱ',
        description: 'Verses and Shayari you bookmarked to revisit anytime.',
        coverImage: ARTWORK_ASSETS.love,
        canonicalPath: '/saved',
      };
    }
    return {
      title: 'All Shayari & Poetry — Tomar Anubhav',
      heading: 'All Shayari & Poetry',
      localHeading: 'সকলো শ্বায়েৰী আৰু কবিতা',
      description:
        'Explore the complete archive of Love, Romantic, Sad, Friendship, Life Shayari, and regional poetry.',
      coverImage: ARTWORK_ASSETS.hero,
      canonicalPath: '/shayari',
    };
  }, [activeCategory, mode]);

  const filteredItems = useMemo(() => {
    const published = shayaris.filter((s) => isShayariPubliclyVisible(s));

    let list = published;
    if (mode === 'category' && slug) {
      list = list.filter((s) => s.categorySlug === slug);
    } else if (mode === 'poetry') {
      list = list.filter((s) => s.contentType === ('Poetry' as ContentTypeOption));
    } else if (mode === 'quotes') {
      list = list.filter((s) => s.contentType === ('Quote' as ContentTypeOption));
    } else if (mode === 'saved') {
      list = list.filter((s) => bookmarkedIds.includes(s.id));
    }

    if (languageFilter !== 'All') {
      list = list.filter((s) => s.language === languageFilter);
    }

    return [...list].sort((a, b) => {
      if (sortBy === 'popular') {
        return b.views + b.likes * 3 - (a.views + a.likes * 3);
      }
      return b.publishedDate.localeCompare(a.publishedDate);
    });
  }, [bookmarkedIds, languageFilter, mode, shayaris, slug, sortBy]);

  const visibleItems = filteredItems.slice(0, visibleCount);
  const hasMore = visibleCount < filteredItems.length;

  return (
    <div>
      <SeoHead
        title={pageMeta.title}
        description={pageMeta.description}
        canonicalPath={pageMeta.canonicalPath}
        ogImage={pageMeta.coverImage}
      />

      {/* Category / Archive Banner */}
      <section className="relative overflow-hidden border-b border-[#E6DDF0] dark:border-[#2C203D]">
        <div className="relative py-16 sm:py-20">
          <div className="absolute inset-0">
            <SafeImage
              src={pageMeta.coverImage}
              alt={pageMeta.heading}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#1A0F26]/90 via-[#241336]/80 to-[#241336]/55" />
          </div>

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
            {pageMeta.localHeading && (
              <p className="text-xs uppercase tracking-[0.18em] text-[#F2BDD0] font-medium">
                {pageMeta.localHeading}
              </p>
            )}
            <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-white">
              {pageMeta.heading}
            </h1>
            <p className="text-sm sm:text-base text-[#E6DAF2] max-w-2xl leading-relaxed">
              {pageMeta.description}
            </p>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        {/* Category Quick Strip */}
        <div className="flex flex-wrap items-center gap-2 pb-4 border-b border-[#E6DDF0] dark:border-[#2C203D]">
          <Link
            to="/shayari"
            onClick={() => setVisibleCount(PAGE_SIZE)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              mode === 'all'
                ? 'bg-[#5B2A6E] text-white dark:bg-[#C84B78]'
                : 'bg-[#F3ECF8] dark:bg-[#221731] text-[#4B3D5C] dark:text-[#D5C9E3] hover:bg-[#E7DBF1] dark:hover:bg-[#2F2143]'
            }`}
          >
            All Shayari
          </Link>
          {categories.map((cat) => {
            const isCurrent = mode === 'category' && slug === cat.slug;
            return (
              <Link
                key={cat.id}
                to={`/category/${cat.slug}`}
                onClick={() => setVisibleCount(PAGE_SIZE)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isCurrent
                    ? 'bg-[#5B2A6E] text-white dark:bg-[#C84B78]'
                    : 'bg-[#F3ECF8] dark:bg-[#221731] text-[#4B3D5C] dark:text-[#D5C9E3] hover:bg-[#E7DBF1] dark:hover:bg-[#2F2143]'
                }`}
              >
                {cat.name}
              </Link>
            );
          })}
        </div>

        {/* Filter & Sort Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F3ECF8] dark:bg-[#1E152B] w-fit">
            {(['All', 'Assamese', 'Hindi', 'English'] as const).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => {
                  setLanguageFilter(lang);
                  setVisibleCount(PAGE_SIZE);
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  languageFilter === lang
                    ? 'bg-white dark:bg-[#2E2142] text-[#241731] dark:text-white shadow-xs'
                    : 'text-[#5E4E72] dark:text-[#B9A7CE] hover:text-[#241731] dark:hover:text-white'
                }`}
              >
                {lang}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4">
            <span className="text-xs text-[#6E5C82] dark:text-[#B5A3CC] tabular-nums">
              Showing {visibleItems.length} of {filteredItems.length} works
            </span>
            <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F3ECF8] dark:bg-[#1E152B]">
              <button
                type="button"
                onClick={() => setSortBy('latest')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  sortBy === 'latest'
                    ? 'bg-white dark:bg-[#2E2142] text-[#241731] dark:text-white shadow-xs'
                    : 'text-[#5E4E72] dark:text-[#B9A7CE]'
                }`}
              >
                Latest
              </button>
              <button
                type="button"
                onClick={() => setSortBy('popular')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  sortBy === 'popular'
                    ? 'bg-white dark:bg-[#2E2142] text-[#241731] dark:text-white shadow-xs'
                    : 'text-[#5E4E72] dark:text-[#B9A7CE]'
                }`}
              >
                Popular
              </button>
            </div>
          </div>
        </div>

        {/* Grid or Empty State */}
        {visibleItems.length === 0 ? (
          <div className="rounded-3xl border border-[#E6DDF0] dark:border-[#2C203D] bg-white dark:bg-[#1C1427] p-12 text-center space-y-4">
            {mode === 'saved' && <Bookmark className="w-8 h-8 mx-auto text-[#C84B78] dark:text-[#F082A9]" />}
            <h2 className="font-editorial text-2xl font-semibold text-[#241731] dark:text-[#F7F1FA]">
              {mode === 'saved'
                ? 'No saved verses yet'
                : 'No Shayari found for this filter'}
            </h2>
            <p className="text-sm text-[#645378] dark:text-[#B5A3CC] max-w-md mx-auto">
              {mode === 'saved'
                ? 'Tap the bookmark icon on any Shayari card to build your personal poetry anthology.'
                : 'Try switching the language filter or exploring all categories.'}
            </p>
            <Link
              to="/shayari"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#5B2A6E] hover:bg-[#491F59] dark:bg-[#C84B78] text-white text-xs font-semibold transition-colors"
            >
              Browse All Shayari
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {visibleItems.map((item) => (
              <ShayariCard key={item.id} shayari={item} />
            ))}
          </div>
        )}

        {/* Load More Pagination */}
        {hasMore && (
          <div className="flex justify-center pt-4">
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] bg-white dark:bg-[#1C1427] text-sm font-semibold text-[#5B2A6E] dark:text-[#F082A9] hover:border-[#C84B78] transition-colors"
            >
              <span>Load More Shayari</span>
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="pt-8">
          <NewsletterBox />
        </div>
      </div>
    </div>
  );
}
