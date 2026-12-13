import { Link } from 'react-router-dom';
import { Feather } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';

export function NotFoundPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-24 text-center space-y-6">
      <SeoHead
        title="404 — Page Not Found"
        description="The page you are looking for could not be found on Tomar Anubhav."
        canonicalPath="/404"
      />
      <div className="w-14 h-14 mx-auto rounded-2xl bg-[#F3ECF8] dark:bg-[#2A1E3B] text-[#C84B78] dark:text-[#F082A9] flex items-center justify-center">
        <Feather className="w-6 h-6" />
      </div>
      <p className="text-xs uppercase tracking-[0.2em] text-[#7B6B8E] dark:text-[#A998BF] font-semibold">
        404 · Page Not Found
      </p>
      <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#241731] dark:text-[#F7F1FA]">
        এই পৃষ্ঠাটো বিচাৰি পোৱা নগ’ল
      </h1>
      <p className="text-sm sm:text-base text-[#58486B] dark:text-[#C5B5D9] max-w-md mx-auto leading-relaxed">
        The verse or page you were looking for has wandered off. Let us guide you back to our
        quiet sanctuary of words.
      </p>
      <div className="flex flex-wrap justify-center gap-3 pt-2">
        <Link
          to="/"
          className="px-6 py-3 rounded-xl bg-[#5B2A6E] hover:bg-[#491F59] dark:bg-[#C84B78] text-white text-sm font-semibold transition-colors"
        >
          Back to Home
        </Link>
        <Link
          to="/shayari"
          className="px-6 py-3 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] text-sm font-semibold text-[#241731] dark:text-[#F7F1FA] hover:border-[#C84B78]"
        >
          Explore Shayari
        </Link>
      </div>
    </div>
  );
}
