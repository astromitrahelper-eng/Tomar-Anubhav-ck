import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bookmark, Check, Copy } from 'lucide-react';
import { Shayari } from '../types';
import { SafeImage } from './SafeImage';
import { useApp } from '../context/AppContext';

interface ShayariCardProps {
  shayari: Shayari;
}

export function ShayariCard({ shayari }: ShayariCardProps) {
  const { bookmarkedIds, toggleBookmark, showToast } = useApp();
  const [copied, setCopied] = useState(false);
  const isSaved = bookmarkedIds.includes(shayari.id);

  const handleCopy = async () => {
    const shareText = `${shayari.title}\n\n${shayari.content}\n\n— ${shayari.authorName} (Tomar Anubhav)`;
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      showToast('Shayari copied to clipboard.', 'success');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('Copy failed. Please copy text manually.', 'error');
    }
  };

  return (
    <article className="group flex flex-col rounded-2xl border border-[#E7DFF0] dark:border-[#2C203D] bg-white dark:bg-[#1C1427] overflow-hidden shadow-xs hover:shadow-md transition-shadow">
      <Link
        to={`/shayari/${shayari.slug}`}
        className="relative aspect-[4/3] overflow-hidden bg-[#F3ECF8] dark:bg-[#241934]"
      >
        <SafeImage
          src={shayari.thumbnailImage || shayari.featuredImage}
          alt={shayari.title}
          fallbackTitle={shayari.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      </Link>

      <div className="flex-1 p-5 sm:p-6 flex flex-col justify-between gap-4">
        <div className="space-y-2.5">
          {/* Clean unboxed typographic metadata (Zero-Pill discipline) */}
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#6E5C82] dark:text-[#B5A3CC]">
            <Link
              to={`/category/${shayari.categorySlug}`}
              className="font-medium text-[#5B2A6E] dark:text-[#F082A9] hover:underline"
            >
              {shayari.categoryName}
            </Link>
            <span aria-hidden="true">·</span>
            <span>{shayari.language}</span>
            <span aria-hidden="true">·</span>
            <time dateTime={shayari.publishedDate} className="tabular-nums">
              {shayari.publishedDate}
            </time>
          </div>

          <h3 className="font-editorial text-2xl font-semibold leading-snug text-[#241731] dark:text-[#F7F1FA]">
            <Link
              to={`/shayari/${shayari.slug}`}
              className="hover:text-[#C84B78] dark:hover:text-[#F082A9] transition-colors"
            >
              {shayari.title}
            </Link>
          </h3>

          <p className="text-sm leading-relaxed text-[#524364] dark:text-[#CEC0DF] line-clamp-3 whitespace-pre-line">
            {shayari.excerpt}
          </p>
        </div>

        <div className="pt-4 border-t border-[#F1EAF7] dark:border-[#291E39] flex items-center justify-between gap-3">
          <span className="text-xs font-medium text-[#645378] dark:text-[#B5A3CC] truncate">
            By {shayari.authorName}
          </span>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleCopy}
              aria-label={`Copy ${shayari.title}`}
              title="Copy Shayari"
              className="w-9 h-9 rounded-lg flex items-center justify-center text-[#5B2A6E] dark:text-[#D9B8F0] hover:bg-[#F3ECF8] dark:hover:bg-[#2A1F3B] transition-colors"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => void toggleBookmark(shayari.id)}
              aria-label={isSaved ? 'Remove bookmark' : 'Bookmark Shayari'}
              title={isSaved ? 'Saved' : 'Save to Favorites'}
              className="w-9 h-9 rounded-lg flex items-center justify-center text-[#C84B78] dark:text-[#F082A9] hover:bg-[#FDF0F4] dark:hover:bg-[#321A2B] transition-colors"
            >
              <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
            </button>

            <Link
              to={`/shayari/${shayari.slug}`}
              className="inline-flex items-center gap-1 pl-2 text-xs font-semibold text-[#5B2A6E] dark:text-[#F082A9] hover:underline whitespace-nowrap"
            >
              <span>Read More</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
