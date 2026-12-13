import { useEffect } from 'react';
import { useApp } from '../context/AppContext';

interface SeoHeadProps {
  title: string;
  description: string;
  canonicalPath?: string;
  ogImage?: string;
  type?: 'website' | 'article';
  jsonLd?: Record<string, unknown>;
}

export function SeoHead({
  title,
  description,
  canonicalPath,
  ogImage,
  type = 'website',
  jsonLd,
}: SeoHeadProps) {
  const { settings } = useApp();

  useEffect(() => {
    const fullTitle = title.includes('Tomar Anubhav')
      ? title
      : `${title} — Tomar Anubhav (তোমাৰ অনুভৱ)`;
    document.title = fullTitle;

    const desc = description || settings.seo.defaultDescription;
    const origin = window.location.origin;
    const currentPath = canonicalPath || window.location.pathname;
    const canonicalUrl = `${origin}${currentPath}`;
    const resolvedOgImage = ogImage || settings.seo.ogImage;

    const setMeta = (selector: string, attrName: 'name' | 'property', key: string, content: string) => {
      let el = document.querySelector<HTMLMetaElement>(selector);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attrName, key);
        document.head.appendChild(el);
      }
      el.content = content;
    };

    setMeta('meta[name="description"]', 'name', 'description', desc);
    setMeta('meta[property="og:type"]', 'property', 'og:type', type);
    setMeta('meta[property="og:title"]', 'property', 'og:title', fullTitle);
    setMeta('meta[property="og:description"]', 'property', 'og:description', desc);
    setMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    if (resolvedOgImage) {
      setMeta('meta[property="og:image"]', 'property', 'og:image', resolvedOgImage);
    }
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', fullTitle);
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', desc);

    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;

    const scriptId = 'tomar-anubhav-page-jsonld';
    const prevScript = document.getElementById(scriptId);
    if (prevScript) prevScript.remove();
    if (jsonLd) {
      const s = document.createElement('script');
      s.id = scriptId;
      s.type = 'application/ld+json';
      s.textContent = JSON.stringify(jsonLd);
      document.head.appendChild(s);
    }
  }, [canonicalPath, description, jsonLd, ogImage, settings.seo.defaultDescription, settings.seo.ogImage, title, type]);

  return null;
}
