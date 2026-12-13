import { Link } from 'react-router-dom';
import { BookOpen, Feather, Heart } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ARTWORK_ASSETS } from '../data/seedData';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';
import { NewsletterBox } from '../components/NewsletterBox';

export function AboutPage() {
  const { authors } = useApp();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-16">
      <SeoHead
        title="About Us — Tomar Anubhav (তোমাৰ অনুভৱ)"
        description="Learn about the story, philosophy, and poets behind Tomar Anubhav — a sanctuary for Assamese, Hindi, and English poetry."
        canonicalPath="/about"
      />

      {/* Intro Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
        <div className="lg:col-span-6 space-y-6 flex flex-col justify-center">
          <p className="text-xs uppercase tracking-[0.18em] text-[#C84B78] dark:text-[#F082A9] font-semibold">
            Our Story · আমাৰ কথা
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold leading-tight text-[#241731] dark:text-[#F7F1FA] text-balance">
            প্ৰতিটো শব্দত লুকাই আছে একোটা অনুভৱ।
          </h1>
          <p className="text-base leading-relaxed text-[#524364] dark:text-[#CEC0DF]">
            <strong>Tomar Anubhav (তোমাৰ অনুভৱ)</strong> was born from a simple conviction:
            that quiet feelings deserve a graceful home. Whether written in the lyrical cadence
            of Assamese, the depth of Hindi Shayari, or the stillness of English verse, every
            line published here is crafted to comfort, inspire, and stay with you.
          </p>
          <p className="text-base leading-relaxed text-[#524364] dark:text-[#CEC0DF]">
            We curate original Shayari, romantic and reflective poetry, celebration wishes, and
            everyday affirmations free from noise—honoring both regional literary roots and
            contemporary voices.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <Link
              to="/shayari"
              className="px-6 py-3 rounded-xl bg-[#5B2A6E] hover:bg-[#491F59] dark:bg-[#C84B78] text-white text-sm font-semibold transition-colors"
            >
              Explore the Archive
            </Link>
            <Link
              to="/contact"
              className="px-6 py-3 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] text-sm font-semibold text-[#241731] dark:text-[#F7F1FA] hover:border-[#C84B78] transition-colors"
            >
              Write to Us
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6 rounded-3xl overflow-hidden border border-[#E6DDF0] dark:border-[#2C203D] min-h-[340px]">
          <SafeImage
            src={ARTWORK_ASSETS.life}
            alt="Open poetry book with white feather bookmark on wooden desk"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* Pillars */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            icon: BookOpen,
            title: 'Original Literature',
            body: 'Every Shayari and poem on Tomar Anubhav is written originally or properly attributed, respecting creative integrity across Assamese, Hindi, and English.',
          },
          {
            icon: Feather,
            title: 'Trilingual Resonance',
            body: 'From Brahmaputra twilight reflections in Assamese to classic Hindi couplets and modern English prose, emotions know no single border.',
          },
          {
            icon: Heart,
            title: 'Reader Sanctuary',
            body: 'Designed for calm reading with light and dark modes, instant WhatsApp sharing, and personal bookmarks to save words close to your heart.',
          },
        ].map(({ icon: Icon, title, body }) => (
          <div
            key={title}
            className="rounded-2xl border border-[#E6DDF0] dark:border-[#2C203D] bg-white dark:bg-[#1C1427] p-7 space-y-3"
          >
            <div className="w-10 h-10 rounded-xl bg-[#F3ECF8] dark:bg-[#2A1E3B] text-[#5B2A6E] dark:text-[#F082A9] flex items-center justify-center">
              <Icon className="w-5 h-5" />
            </div>
            <h2 className="font-editorial text-2xl font-semibold text-[#241731] dark:text-[#F7F1FA]">
              {title}
            </h2>
            <p className="text-sm leading-relaxed text-[#58486B] dark:text-[#C5B5D9]">{body}</p>
          </div>
        ))}
      </section>

      {/* Poets & Authors */}
      <section className="space-y-8">
        <div className="pb-4 border-b border-[#E6DDF0] dark:border-[#2C203D]">
          <p className="text-xs uppercase tracking-[0.16em] text-[#8E5B88] dark:text-[#F082A9] font-medium">
            Voices Behind the Ink
          </p>
          <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#241731] dark:text-[#F7F1FA]">
            Our Poets &amp; Contributors
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {authors.map((author) => (
            <div
              key={author.id}
              className="rounded-2xl border border-[#E6DDF0] dark:border-[#2C203D] bg-white dark:bg-[#1C1427] p-6 space-y-4"
            >
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full overflow-hidden border border-[#E6DDF0] dark:border-[#34264A] shrink-0">
                  <SafeImage
                    src={author.avatar || ARTWORK_ASSETS.love}
                    alt={author.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <h3 className="font-editorial text-xl font-semibold text-[#241731] dark:text-[#F7F1FA]">
                    {author.name}
                  </h3>
                  {author.penName && (
                    <p className="text-xs text-[#6E5C82] dark:text-[#B5A3CC]">
                      Pen name: {author.penName}
                    </p>
                  )}
                </div>
              </div>
              <p className="text-sm leading-relaxed text-[#58486B] dark:text-[#C5B5D9]">
                {author.bio}
              </p>
            </div>
          ))}
        </div>
      </section>

      <NewsletterBox />
    </div>
  );
}
