import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Bookmark, Calendar, Home, User } from 'lucide-react';
import { isShayariPubliclyVisible, useApp } from '../context/AppContext';
import { SafeImage } from '../components/SafeImage';
import { ShareBar } from '../components/ShareBar';
import { ShayariCard } from '../components/ShayariCard';
import { SeoHead } from '../components/SeoHead';
import { AdPlacement } from '../components/AdPlacement';

export function ShayariDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { shayaris, bookmarkedIds, toggleBookmark } = useApp();

  const published = useMemo(
    () => shayaris.filter((s) => isShayariPubliclyVisible(s)),
    [shayaris]
  );

  const currentIndex = useMemo(
    () => published.findIndex((s) => s.slug === slug),
    [published, slug]
  );

  const post = currentIndex >= 0 ? published[currentIndex] : undefined;
  const prevPost = currentIndex > 0 ? published[currentIndex - 1] : undefined;
  const nextPost =
    currentIndex >= 0 && currentIndex < published.length - 1
      ? published[currentIndex + 1]
      : undefined;

  const relatedPosts = useMemo(() => {
    if (!post) return [];
    return published
      .filter(
        (s) =>
          s.id !== post.id &&
          (s.categorySlug === post.categorySlug || s.language === post.language)
      )
      .slice(0, 3);
  }, [post, published]);

  if (!post) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-5">
        <SeoHead
          title="Shayari Not Found"
          description="The requested poem or Shayari could not be found."
          canonicalPath={`/shayari/${slug ?? ''}`}
        />
        <h1 className="font-editorial text-4xl font-semibold text-[#241731] dark:text-[#F7F1FA]">
          Verse Not Found
        </h1>
        <p className="text-sm text-[#645378] dark:text-[#B5A3CC]">
          This Shayari may have been moved or unpublished. Explore our latest collection instead.
        </p>
        <div className="flex justify-center gap-3">
          <Link
            to="/"
            className="px-5 py-2.5 rounded-xl bg-[#5B2A6E] text-white text-sm font-semibold"
          >
            Back to Home
          </Link>
          <Link
            to="/shayari"
            className="px-5 py-2.5 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] text-sm font-semibold"
          >
            Browse Shayari
          </Link>
        </div>
      </div>
    );
  }

  const isSaved = bookmarkedIds.includes(post.id);
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const shareUrl = origin ? `${origin}/shayari/${post.slug}` : `/shayari/${post.slug}`;

  return (
    <article className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-12">
      <SeoHead
        title={post.metaTitle || post.title}
        description={post.metaDescription || post.excerpt}
        canonicalPath={`/shayari/${post.slug}`}
        ogImage={post.featuredImage}
        type="article"
        jsonLd={{
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'Article',
              headline: post.title,
              description: post.metaDescription || post.excerpt,
              author: {
                '@type': 'Person',
                name: post.authorName,
              },
              datePublished: post.publishedDate,
              articleSection: post.categoryName,
              inLanguage: post.language,
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                {
                  '@type': 'ListItem',
                  position: 1,
                  name: 'Home',
                  item: `${origin}/`,
                },
                {
                  '@type': 'ListItem',
                  position: 2,
                  name: post.categoryName,
                  item: `${origin}/category/${post.categorySlug}`,
                },
                {
                  '@type': 'ListItem',
                  position: 3,
                  name: post.title,
                  item: shareUrl,
                },
              ],
            },
          ],
        }}
      />

      {/* Top Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#E5DCEF] dark:border-[#34264A] bg-white dark:bg-[#1C1427] text-xs font-semibold text-[#5B2A6E] dark:text-[#F082A9] hover:border-[#C84B78] transition-colors"
        >
          <Home className="w-3.5 h-3.5" />
          <span>Back to Home</span>
        </Link>

        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-[#6E5C82] dark:text-[#B5A3CC]">
          <Link to="/" className="hover:underline">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            to={`/category/${post.categorySlug}`}
            className="text-[#5B2A6E] dark:text-[#F082A9] font-medium hover:underline"
          >
            {post.categoryName}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-[#241731] dark:text-[#F7F1FA] truncate max-w-[200px] sm:max-w-xs">
            {post.title}
          </span>
        </nav>
      </div>

      {/* Main Poetry Reading Card */}
      <div className="rounded-3xl border border-[#E6DDF0] dark:border-[#2C203D] bg-white dark:bg-[#1C1427] overflow-hidden shadow-sm">
        <div className="aspect-[16/9] max-h-[440px] w-full overflow-hidden bg-[#F3ECF8] dark:bg-[#241934]">
          <SafeImage
            src={post.featuredImage}
            alt={post.title}
            fallbackTitle={post.title}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="p-6 sm:p-10 lg:p-12 space-y-8">
          {/* Metadata row */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#EFE8F6] dark:border-[#2A1F3B]">
            <div className="flex flex-wrap items-center gap-3 text-xs text-[#645378] dark:text-[#B9A7CE]">
              <Link
                to={`/category/${post.categorySlug}`}
                className="font-semibold text-[#5B2A6E] dark:text-[#F082A9] hover:underline"
              >
                {post.categoryName}
              </Link>
              <span aria-hidden="true">·</span>
              <span>{post.language}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <User className="w-3.5 h-3.5" />
                {post.authorName}
              </span>
              <span aria-hidden="true">·</span>
              <time dateTime={post.publishedDate} className="inline-flex items-center gap-1 tabular-nums">
                <Calendar className="w-3.5 h-3.5" />
                {post.publishedDate}
              </time>
            </div>

            <button
              type="button"
              onClick={() => void toggleBookmark(post.id)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E6DDF0] dark:border-[#34264A] text-xs font-medium text-[#C84B78] dark:text-[#F082A9] hover:bg-[#FDF0F4] dark:hover:bg-[#321A2B] transition-colors"
            >
              <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
              <span>{isSaved ? 'Saved' : 'Save'}</span>
            </button>
          </div>

          <h1 className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-semibold leading-tight text-[#241731] dark:text-[#F7F1FA] text-balance">
            {post.title}
          </h1>

          {/* Shayari Verse Canvas */}
          <div className="py-8 px-6 sm:px-10 rounded-2xl bg-gradient-to-br from-[#F8F4FB] to-[#FDF4F7] dark:from-[#231834] dark:to-[#281829] border border-[#EDE5F5] dark:border-[#34264A]">
            <p className="font-editorial text-2xl sm:text-[1.75rem] leading-[1.85] text-[#241731] dark:text-[#F7F1FA] whitespace-pre-line text-center">
              {post.content}
            </p>
            <p className="mt-6 text-center text-sm font-medium text-[#6E5C82] dark:text-[#C5B5D9]">
              — {post.authorName}
            </p>
          </div>

          {post.tags && post.tags.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[#6E5C82] dark:text-[#B5A3CC]">
              <span className="uppercase tracking-wider font-medium text-[#8B7BA0] dark:text-[#9D8BB5]">
                Tags:
              </span>
              {post.tags.map((tag, idx) => (
                <span key={tag} className="inline-flex items-center gap-3">
                  {idx > 0 && <span aria-hidden="true">·</span>}
                  <Link
                    to={`/search?q=${encodeURIComponent(tag)}`}
                    className="text-[#5B2A6E] dark:text-[#F082A9] hover:underline"
                  >
                    #{tag}
                  </Link>
                </span>
              ))}
            </div>
          )}

          {/* Share & Copy Actions */}
          <div className="space-y-3 pt-2">
            <p className="text-xs uppercase tracking-widest text-[#7B6B8E] dark:text-[#A998BF] font-medium">
              Copy &amp; Share this feeling
            </p>
            <ShareBar
              title={post.title}
              content={post.content}
              authorName={post.authorName}
              shareUrl={shareUrl}
            />
          </div>
        </div>
      </div>

      <AdPlacement slotId="article-bottom" />

      {/* Previous & Next Navigation */}
      <nav
        aria-label="Previous and Next Shayari"
        className="grid grid-cols-1 sm:grid-cols-2 gap-5"
      >
        {prevPost ? (
          <Link
            to={`/shayari/${prevPost.slug}`}
            className="p-5 rounded-2xl border border-[#E6DDF0] dark:border-[#2C203D] bg-white dark:bg-[#1C1427] hover:border-[#C84B78] transition-colors flex flex-col gap-1.5"
          >
            <span className="inline-flex items-center gap-1.5 text-xs text-[#7B6B8E] dark:text-[#A998BF]">
              <ArrowLeft className="w-3.5 h-3.5" />
              Previous Post
            </span>
            <span className="font-editorial text-xl font-semibold text-[#241731] dark:text-[#F7F1FA] line-clamp-1">
              {prevPost.title}
            </span>
          </Link>
        ) : (
          <div />
        )}

        {nextPost && (
          <Link
            to={`/shayari/${nextPost.slug}`}
            className="p-5 rounded-2xl border border-[#E6DDF0] dark:border-[#2C203D] bg-white dark:bg-[#1C1427] hover:border-[#C84B78] transition-colors flex flex-col items-end text-right gap-1.5"
          >
            <span className="inline-flex items-center gap-1.5 text-xs text-[#7B6B8E] dark:text-[#A998BF]">
              Next Post
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
            <span className="font-editorial text-xl font-semibold text-[#241731] dark:text-[#F7F1FA] line-clamp-1">
              {nextPost.title}
            </span>
          </Link>
        )}
      </nav>

      {/* Related Shayari */}
      {relatedPosts.length > 0 && (
        <section className="space-y-6 pt-4">
          <div className="pb-3 border-b border-[#E6DDF0] dark:border-[#2C203D]">
            <h2 className="font-editorial text-3xl font-semibold text-[#241731] dark:text-[#F7F1FA]">
              Related Shayari
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedPosts.map((item) => (
              <ShayariCard key={item.id} shayari={item} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
