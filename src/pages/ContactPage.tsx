import React, { useState } from 'react';
import { Mail, MapPin, MessageCircle, Send } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SeoHead } from '../components/SeoHead';

export function ContactPage() {
  const { submitContactMessage, settings, showToast } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !subject.trim() || !message.trim()) {
      showToast('Please complete all required fields.', 'error');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      await submitContactMessage({ name, email, subject, message });
      setSent(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
      showToast('Your message has been delivered to our editorial desk.', 'success');
    } catch {
      showToast('Could not submit your message. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
      <SeoHead
        title="Contact Us — Tomar Anubhav"
        description="Reach out to the Tomar Anubhav editorial team for poetry submissions, collaborations, permissions, or reader feedback."
        canonicalPath="/contact"
      />

      <div className="max-w-2xl space-y-3">
        <p className="text-xs uppercase tracking-[0.18em] text-[#C84B78] dark:text-[#F082A9] font-semibold">
          Get in Touch · যোগাযোগ কৰক
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#241731] dark:text-[#F7F1FA]">
          Contact Us
        </h1>
        <p className="text-sm sm:text-base text-[#58486B] dark:text-[#C5B5D9] leading-relaxed">
          Have a poem to share, feedback on a verse, or a copyright question? Send us a note
          and our editorial desk will respond thoughtfully.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Form */}
        <div className="lg:col-span-7 rounded-3xl border border-[#E6DDF0] dark:border-[#2C203D] bg-white dark:bg-[#1C1427] p-6 sm:p-10">
          {sent ? (
            <div className="py-10 text-center space-y-4">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-[#F3ECF8] dark:bg-[#2A1E3B] text-[#5B2A6E] dark:text-[#F082A9] flex items-center justify-center">
                <Send className="w-5 h-5" />
              </div>
              <h2 className="font-editorial text-3xl font-semibold text-[#241731] dark:text-[#F7F1FA]">
                Thank You for Writing
              </h2>
              <p className="text-sm text-[#58486B] dark:text-[#C5B5D9] max-w-md mx-auto">
                We have safely received your message in our database and will get back to you soon.
              </p>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="px-5 py-2.5 rounded-xl bg-[#5B2A6E] text-white text-xs font-semibold"
              >
                Send Another Note
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label htmlFor="contact-name" className="block text-xs font-semibold text-[#4B3D5C] dark:text-[#D5C9E3]">
                    Your Name *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    maxLength={120}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Mayuri Saikia"
                    className="w-full px-4 py-3 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] bg-[#FCF9F5] dark:bg-[#130D1B] text-sm text-[#241731] dark:text-[#F7F1FA] focus:outline-none focus:ring-2 focus:ring-[#C84B78]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="contact-email" className="block text-xs font-semibold text-[#4B3D5C] dark:text-[#D5C9E3]">
                    Email Address *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    maxLength={180}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-4 py-3 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] bg-[#FCF9F5] dark:bg-[#130D1B] text-sm text-[#241731] dark:text-[#F7F1FA] focus:outline-none focus:ring-2 focus:ring-[#C84B78]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-subject" className="block text-xs font-semibold text-[#4B3D5C] dark:text-[#D5C9E3]">
                  Subject *
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  maxLength={180}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Poetry submission, feedback, or general inquiry"
                  className="w-full px-4 py-3 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] bg-[#FCF9F5] dark:bg-[#130D1B] text-sm text-[#241731] dark:text-[#F7F1FA] focus:outline-none focus:ring-2 focus:ring-[#C84B78]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-message" className="block text-xs font-semibold text-[#4B3D5C] dark:text-[#D5C9E3]">
                  Message *
                </label>
                <textarea
                  id="contact-message"
                  required
                  rows={5}
                  maxLength={2500}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your thoughts or poetry here..."
                  className="w-full px-4 py-3 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] bg-[#FCF9F5] dark:bg-[#130D1B] text-sm text-[#241731] dark:text-[#F7F1FA] focus:outline-none focus:ring-2 focus:ring-[#C84B78]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="px-7 py-3.5 rounded-xl bg-[#5B2A6E] hover:bg-[#491F59] dark:bg-[#C84B78] dark:hover:bg-[#B23E68] text-white text-sm font-semibold transition-colors disabled:opacity-60"
              >
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          )}
        </div>

        {/* Info Column */}
        <aside className="lg:col-span-5 space-y-6">
          <div className="rounded-3xl border border-[#E6DDF0] dark:border-[#2C203D] bg-[#F6F1FA] dark:bg-[#1C1427] p-7 space-y-5">
            <h2 className="font-editorial text-2xl font-semibold text-[#241731] dark:text-[#F7F1FA]">
              Editorial Desk
            </h2>
            <div className="space-y-4 text-sm text-[#58486B] dark:text-[#C5B5D9]">
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#C84B78] dark:text-[#F082A9] mt-1 shrink-0" />
                <div>
                  <div className="font-semibold text-[#241731] dark:text-[#F7F1FA]">Email</div>
                  <p>chandanmsipb@gmail.com</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#C84B78] dark:text-[#F082A9] mt-1 shrink-0" />
                <div>
                  <div className="font-semibold text-[#241731] dark:text-[#F7F1FA]">Origin</div>
                  <p>Guwahati, Assam, India</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MessageCircle className="w-4 h-4 text-[#C84B78] dark:text-[#F082A9] mt-1 shrink-0" />
                <div>
                  <div className="font-semibold text-[#241731] dark:text-[#F7F1FA]">Community Channels</div>
                  <p>Connect via WhatsApp, Instagram, Telegram, Facebook, YouTube, or X.</p>
                </div>
              </div>
            </div>

            {settings.socialLinks.instagram && (
              <div className="pt-2 flex flex-wrap gap-2">
                {Object.entries(settings.socialLinks)
                  .filter(([, url]) => url && /^https?:\/\//i.test(url))
                  .map(([name, url]) => (
                    <a
                      key={name}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-2 rounded-lg border border-[#DFD2EC] dark:border-[#34264A] bg-white dark:bg-[#130D1B] text-xs font-medium capitalize text-[#5B2A6E] dark:text-[#F082A9] hover:border-[#C84B78]"
                    >
                      {name}
                    </a>
                  ))}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
