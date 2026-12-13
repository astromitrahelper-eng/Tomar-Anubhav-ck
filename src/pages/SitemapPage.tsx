import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { SeoHead } from '../components/SeoHead';

export function SitemapPage() {
  const { categories, shayaris } = useApp();
  const published = shayaris.filter((s) => s.published);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
      <SeoHead
        title="Sitemap — Tomar Anubhav"
        description="Complete directory of all poetry collections, categories, legal pages, and Shayari posts on Tomar Anubhav."
        canonicalPath="/sitemap"
      />

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E6DDF0] dark:border-[#2C203D]">
        <div className="space-y-2">
          <p className="text-xs uppercase tracking-[0.18em] text-[#C84B78] dark:text-[#F082A9] font-semibold">
            Directory
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#241731] dark:text-[#F7F1FA]">
            Website Sitemap
          </h1>
        </div>
        <a
          href="/sitemap.xml"
          target="_blank"
          rel="noopener noreferrer"
          className="px-4 py-2 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] bg-white dark:bg-[#1C1427] text-xs font-semibold text-[#5B2A6E] dark:text-[#F082A9] hover:border-[#C84B78] whitespace-nowrap shrink-0"
        >
          View XML Sitemap
        </a>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
        <section className="space-y-4">
          <h2 className="font-editorial text-2xl font-semibold text-[#241731] dark:text-[#F7F1FA]">
            Main Sections
          </h2>
          <ul className="space-y-2.5 text-sm text-[#58486B] dark:text-[#C5B5D9]">
            <li><Link to="/" className="hover:text-[#C84B78] hover:underline">Home</Link></li>
            <li><Link to="/shayari" className="hover:text-[#C84B78] hover:underline">All Shayari</Link></li>
            <li><Link to="/poetry" className="hover:text-[#C84B78] hover:underline">Poetry</Link></li>
            <li><Link to="/quotes" className="hover:text-[#C84B78] hover:underline">Emotional Quotes</Link></li>
            <li><Link to="/saved" className="hover:text-[#C84B78] hover:underline">Saved Verses</Link></li>
            <li><Link to="/search" className="hover:text-[#C84B78] hover:underline">Search</Link></li>
            <li><Link to="/about" className="hover:text-[#C84B78] hover:underline">About Us</Link></li>
            <li><Link to="/contact" className="hover:text-[#C84B78] hover:underline">Contact Us</Link></li>
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className="font-editorial text-2xl font-semibold text-[#241731] dark:text-[#F7F1FA]">
            Categories
          </h2>
          <ul className="space-y-2.5 text-sm text-[#58486B] dark:text-[#C5B5D9]">
            {categories.map((cat) => (
              <li key={cat.id}>
                <Link to={`/category/${cat.slug}`} className="hover:text-[#C84B78] hover:underline">
                  {cat.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className="font-editorial text-2xl font-semibold text-[#241731] dark:text-[#F7F1FA]">
            Legal &amp; Governance
          </h2>
          <ul className="space-y-2.5 text-sm text-[#58486B] dark:text-[#C5B5D9]">
            <li><Link to="/privacy-policy" className="hover:text-[#C84B78] hover:underline">Privacy Policy</Link></li>
            <li><Link to="/terms-and-conditions" className="hover:text-[#C84B78] hover:underline">Terms &amp; Conditions</Link></li>
            <li><Link to="/disclaimer" className="hover:text-[#C84B78] hover:underline">Disclaimer</Link></li>
            <li><Link to="/copyright-policy" className="hover:text-[#C84B78] hover:underline">Copyright Policy</Link></li>
          </ul>
        </section>
      </div>

      <section className="space-y-4 pt-4 border-t border-[#E6DDF0] dark:border-[#2C203D]">
        <h2 className="font-editorial text-2xl font-semibold text-[#241731] dark:text-[#F7F1FA]">
          Published Shayari &amp; Poetry ({published.length})
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
          {published.map((item) => (
            <Link
              key={item.id}
              to={`/shayari/${item.slug}`}
              className="p-3 rounded-xl border border-[#EAE2F2] dark:border-[#2C203D] bg-white dark:bg-[#1C1427] hover:border-[#C84B78] transition-colors truncate text-[#241731] dark:text-[#F7F1FA]"
            >
              {item.title}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
