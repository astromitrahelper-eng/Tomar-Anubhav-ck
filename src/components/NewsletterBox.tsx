import React, { useState } from 'react';
import { Mail } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function NewsletterBox() {
  const { subscribeNewsletter, showToast } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }
    setLoading(true);
    try {
      await subscribeNewsletter(cleanEmail, name.trim(), 'homepage');
      setSubscribed(true);
      setName('');
      setEmail('');
      showToast('Thank you for joining the Tomar Anubhav journal.', 'success');
    } catch {
      showToast('Could not save your subscription right now.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="rounded-3xl border border-[#E6DDF0] dark:border-[#2E2140] bg-gradient-to-br from-[#F7F1FA] via-white to-[#FDF2F6] dark:from-[#1E152B] dark:via-[#191124] dark:to-[#281629] p-8 sm:p-12">
      <div className="max-w-3xl mx-auto text-center space-y-5">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#5B2A6E]/10 dark:bg-[#F082A9]/15 text-[#5B2A6E] dark:text-[#F082A9]">
          <Mail className="w-5 h-5" />
        </div>
        <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#241731] dark:text-[#F7F1FA] text-balance">
          সপ্তাহৰ নিৰ্বাচিত অনুভৱ — Weekly Poetry Letter
        </h2>
        <p className="text-sm sm:text-base text-[#58486B] dark:text-[#C5B5D9] max-w-xl mx-auto leading-relaxed">
          Receive newly curated Assamese poetry, Hindi Shayari, and quiet morning reflections
          directly in your inbox. Zero clutter, only words that stay with you.
        </p>

        {subscribed ? (
          <div className="py-4 px-6 rounded-2xl bg-white/80 dark:bg-[#130D1B]/60 border border-[#DFD2EC] dark:border-[#34264A] text-sm font-medium text-[#5B2A6E] dark:text-[#F082A9]">
            You are subscribed. Watch your inbox for our next poetic anthology.
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 max-w-2xl mx-auto"
          >
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name (optional)"
              className="sm:w-44 px-4 py-3 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] bg-white dark:bg-[#130D1B] text-sm text-[#241731] dark:text-[#F7F1FA] focus:outline-none focus:ring-2 focus:ring-[#C84B78]"
            />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="flex-1 px-4 py-3 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] bg-white dark:bg-[#130D1B] text-sm text-[#241731] dark:text-[#F7F1FA] focus:outline-none focus:ring-2 focus:ring-[#C84B78]"
            />
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 rounded-xl bg-[#5B2A6E] hover:bg-[#491F59] dark:bg-[#C84B78] dark:hover:bg-[#B23E68] text-white text-sm font-semibold whitespace-nowrap shrink-0 transition-colors disabled:opacity-60"
            >
              {loading ? 'Subscribing...' : 'Subscribe'}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
