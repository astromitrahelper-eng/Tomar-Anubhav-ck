import React, { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { CollectionPage } from './pages/CollectionPage';
import { ShayariDetailPage } from './pages/ShayariDetailPage';
import { SearchPage } from './pages/SearchPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { LegalPage } from './pages/LegalPage';
import { SitemapPage } from './pages/SitemapPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { AdminPage } from './pages/AdminPage';

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-[#FCF9F5] dark:bg-[#130D1B] text-[#241731] dark:text-[#F7F1FA]">
          <div className="max-w-md text-center space-y-4">
            <h1 className="font-editorial text-3xl font-semibold">Something went wrong</h1>
            <p className="text-sm text-[#645378] dark:text-[#B5A3CC]">
              Please refresh the page to continue reading Tomar Anubhav.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-xl bg-[#5B2A6E] text-white text-xs font-semibold"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const targetId = hash.slice(1);
      const timer = window.setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 80);
      return () => window.clearTimeout(timer);
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

export default function App() {
  return (
    <AppErrorBoundary>
      <AppProvider>
        <BrowserRouter>
          <ScrollToTop />
          <div className="min-h-screen flex flex-col bg-[#FCF9F5] text-[#241731] dark:bg-[#130D1B] dark:text-[#F7F1FA]">
            <Header />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/shayari" element={<CollectionPage mode="all" />} />
                <Route path="/poetry" element={<CollectionPage mode="poetry" />} />
                <Route path="/quotes" element={<CollectionPage mode="quotes" />} />
                <Route path="/saved" element={<CollectionPage mode="saved" />} />
                <Route path="/category/:slug" element={<CollectionPage mode="category" />} />
                <Route path="/shayari/:slug" element={<ShayariDetailPage />} />
                <Route path="/search" element={<SearchPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/privacy-policy" element={<LegalPage type="privacy" />} />
                <Route path="/terms-and-conditions" element={<LegalPage type="terms" />} />
                <Route path="/disclaimer" element={<LegalPage type="disclaimer" />} />
                <Route path="/copyright-policy" element={<LegalPage type="copyright" />} />
                <Route path="/sitemap" element={<SitemapPage />} />
                <Route path="/admin" element={<AdminPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </BrowserRouter>
      </AppProvider>
    </AppErrorBoundary>
  );
}
