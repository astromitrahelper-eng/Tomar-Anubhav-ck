import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { isShayariPubliclyVisible, useApp } from '../context/AppContext';
import { ShayariCard } from '../components/ShayariCard';
import { SeoHead } from '../components/SeoHead';

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') ?? '';
  const { shayaris, categories } = useApp();

  const [queryText, setQueryText] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState<'latest' | 'popular'>('latest');

  useEffect(() => {
    setQueryText(searchParams.get('q') ?? '');
  }, [searchParams]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = queryText.trim();
    setSearchParams(trimmed ? { q: trimmed } : {});
  };

  const results = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return shayaris
      .filter((s) => isShayariPubliclyVisible(s))
      .filter((s) => (selectedCategory === 'all' ? true : s.categorySlug === selectedCategory))
      .filter((s) => {
        if (!q) return true;
        return (
          s.title.toLowerCase().includes(q) ||
          s.content.toLowerCase().includes(q) ||
          s.excerpt.toLowerCase().includes(q) ||
          s.categoryName.toLowerCase().includes(q) ||
          s.authorName.toLowerCase().includes(q) ||
          s.language.toLowerCase().includes(q)
        );
      })
      .sort((a, b) =>
        sortBy === 'popular'
          ? b.views + b.likes * 3 - (a.views + a.likes * 3)
          : b.publishedDate.localeCompare(a.publishedDate)
      );
  }, [queryText, selectedCategory, shayaris, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <SeoHead
        title={queryText ? `Search: ${queryText}` : 'Search Shayari & Poetry'}
        description="Search Assamese poetry, Hindi Shayari, English quotes, and authors on Tomar Anubhav."
        canonicalPath="/search"
      />

      <div className="max-w-3xl space-y-4">
        <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#241731] dark:text-[#F7F1FA]">
          Search Verses &amp; Feelings
        </h1>
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#7B6B8E] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={queryText}
              onChange={(e) => setQueryText(e.target.value)}
              placeholder="Search by title, emotion, word, language, or poet..."
              className="w-full pl-11 pr-4 py-3 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] bg-white dark:bg-[#1C1427] text-sm text-[#241731] dark:text-[#F7F1FA] focus:outline-none focus:ring-2 focus:ring-[#C84B78]"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-3 rounded-xl bg-[#5B2A6E] hover:bg-[#491F59] dark:bg-[#C84B78] text-white text-sm font-semibold whitespace-nowrap shrink-0 transition-colors"
          >
            Search
          </button>
        </form>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E6DDF0] dark:border-[#2C203D]">
        <div className="flex items-center gap-3">
          <label htmlFor="search-category" className="text-xs font-medium text-[#645378] dark:text-[#B5A3CC]">
            Category:
          </label>
          <select
            id="search-category"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 rounded-lg border border-[#DFD2EC] dark:border-[#34264A] bg-white dark:bg-[#1C1427] text-xs font-medium text-[#241731] dark:text-[#F7F1FA]"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-xs text-[#6E5C82] dark:text-[#B5A3CC] tabular-nums">
            {results.length} matching {results.length === 1 ? 'result' : 'results'}
          </span>
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F3ECF8] dark:bg-[#1E152B]">
            <button
              type="button"
              onClick={() => setSortBy('latest')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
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
              className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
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

      {results.length === 0 ? (
        <div className="rounded-3xl border border-[#E6DDF0] dark:border-[#2C203D] bg-white dark:bg-[#1C1427] p-12 text-center space-y-4">
          <h2 className="font-editorial text-2xl font-semibold text-[#241731] dark:text-[#F7F1FA]">
            No verses matched “{queryText}”
          </h2>
          <p className="text-sm text-[#645378] dark:text-[#B5A3CC]">
            Try searching for keywords like love, rain, moonlight, friendship, or browse all categories.
          </p>
          <Link
            to="/shayari"
            className="inline-block px-5 py-2.5 rounded-xl bg-[#5B2A6E] text-white text-xs font-semibold"
          >
            Explore All Shayari
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {results.map((item) => (
            <ShayariCard key={item.id} shayari={item} />
          ))}
        </div>
      )}
    </div>
  );
}
