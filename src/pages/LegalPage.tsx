import { Link } from 'react-router-dom';
import { SeoHead } from '../components/SeoHead';

export type LegalDocType = 'privacy' | 'terms' | 'disclaimer' | 'copyright';

const LEGAL_CONTENT: Record<
  LegalDocType,
  {
    title: string;
    subtitle: string;
    canonical: string;
    sections: Array<{ heading: string; body: string }>;
  }
> = {
  privacy: {
    title: 'Privacy Policy',
    subtitle: 'How Tomar Anubhav collects, protects, and respects your personal information.',
    canonical: '/privacy-policy',
    sections: [
      {
        heading: '1. Information We Collect',
        body: 'When you subscribe to our poetry newsletter or submit a message through our Contact page, we collect only the details you voluntarily provide—such as your email address, name, and message content. Reader bookmarks are stored locally in your browser unless you choose to sign in with Google.',
      },
      {
        heading: '2. How We Use Information',
        body: 'Your email address is used solely to deliver curated Shayari updates or reply to your editorial inquiries. We never sell, rent, or trade subscriber lists or personal contact details to third parties.',
      },
      {
        heading: '3. Cookies, Analytics & Advertising',
        body: 'We may use standard browser storage for theme preferences (Light/Dark mode) and saved favorites. If Google Analytics or Google AdSense is enabled by the site administrator, Google may use standard cookies in accordance with their privacy policies.',
      },
      {
        heading: '4. Your Rights & Contact',
        body: 'You may request removal of your newsletter subscription or contact inquiry at any time by writing to us via the Contact Us page.',
      },
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    subtitle: 'Guidelines for reading, sharing, and enjoying content on Tomar Anubhav.',
    canonical: '/terms-and-conditions',
    sections: [
      {
        heading: '1. Acceptance of Terms',
        body: 'By accessing and browsing Tomar Anubhav (তোমাৰ অনুভৱ), you agree to comply with these Terms & Conditions and all applicable laws.',
      },
      {
        heading: '2. Permitted Personal Sharing',
        body: 'Readers are warmly encouraged to copy and share individual Shayari, poetry, and quotes on WhatsApp, Facebook, Telegram, X, or personal statuses with attribution to Tomar Anubhav and the credited author.',
      },
      {
        heading: '3. Prohibited Automated Scraping & Republishing',
        body: 'Bulk automated scraping, mirroring, or commercial redistribution of our entire archive without written permission is strictly prohibited.',
      },
      {
        heading: '4. Content Updates',
        body: 'We reserve the right to edit, publish, or archive literary works and update site policies at any time without prior notice.',
      },
    ],
  },
  disclaimer: {
    title: 'Disclaimer',
    subtitle: 'Editorial and literary nature of content published on Tomar Anubhav.',
    canonical: '/disclaimer',
    sections: [
      {
        heading: '1. Literary & Artistic Expression',
        body: 'All Shayari, poetry, and emotional quotes published on Tomar Anubhav represent creative literary expression intended for inspiration, reflection, and entertainment.',
      },
      {
        heading: '2. External Links',
        body: 'Our website may include links to external social platforms such as WhatsApp, Facebook, Instagram, Telegram, YouTube, and X. We are not responsible for the content or privacy practices of external sites.',
      },
      {
        heading: '3. Accuracy & Good Faith',
        body: 'While we strive to verify authorship and maintain accurate translations across Assamese, Hindi, and English, Tomar Anubhav makes no warranties regarding completeness or suitability for any specific purpose.',
      },
    ],
  },
  copyright: {
    title: 'Copyright Policy',
    subtitle: 'Respecting original poets, translators, and intellectual property.',
    canonical: '/copyright-policy',
    sections: [
      {
        heading: '1. Original Content Ownership',
        body: '© 2026 Tomar Anubhav. All original Assamese, Hindi, and English Shayari, editorial notes, visual designs, and brand assets published on this platform are protected under applicable copyright laws.',
      },
      {
        heading: '2. Attribution & Fair Sharing',
        body: 'You may share quotes and verses for non-commercial personal expression provided the author credit and a link back to Tomar Anubhav remain intact.',
      },
      {
        heading: '3. Takedown & Attribution Requests',
        body: 'If you believe any work on this website requires updated attribution or removal due to copyright ownership, please reach out immediately through our Contact Us page with supporting details so we can review and act promptly.',
      },
    ],
  },
};

export function LegalPage({ type }: { type: LegalDocType }) {
  const docData = LEGAL_CONTENT[type];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
      <SeoHead
        title={`${docData.title} — Tomar Anubhav`}
        description={docData.subtitle}
        canonicalPath={docData.canonical}
      />

      <div className="space-y-3 pb-6 border-b border-[#E6DDF0] dark:border-[#2C203D]">
        <p className="text-xs uppercase tracking-[0.18em] text-[#C84B78] dark:text-[#F082A9] font-semibold">
          Tomar Anubhav Legal
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#241731] dark:text-[#F7F1FA]">
          {docData.title}
        </h1>
        <p className="text-sm sm:text-base text-[#58486B] dark:text-[#C5B5D9]">{docData.subtitle}</p>
        <p className="text-xs text-[#7B6B8E] dark:text-[#A998BF]">Last updated: December 2026</p>
      </div>

      <div className="space-y-8">
        {docData.sections.map((sec) => (
          <section key={sec.heading} className="space-y-2.5">
            <h2 className="font-editorial text-2xl font-semibold text-[#241731] dark:text-[#F7F1FA]">
              {sec.heading}
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-[#4F4062] dark:text-[#CEC0DF]">
              {sec.body}
            </p>
          </section>
        ))}
      </div>

      <div className="pt-6 border-t border-[#E6DDF0] dark:border-[#2C203D] flex flex-wrap gap-4 text-xs font-semibold text-[#5B2A6E] dark:text-[#F082A9]">
        <Link to="/privacy-policy" className="hover:underline">
          Privacy Policy
        </Link>
        <Link to="/terms-and-conditions" className="hover:underline">
          Terms &amp; Conditions
        </Link>
        <Link to="/disclaimer" className="hover:underline">
          Disclaimer
        </Link>
        <Link to="/copyright-policy" className="hover:underline">
          Copyright Policy
        </Link>
        <Link to="/contact" className="hover:underline">
          Contact Us
        </Link>
      </div>
    </div>
  );
}
