export type LanguageOption = 'Assamese' | 'Hindi' | 'English';
export type ContentTypeOption = 'Shayari' | 'Poetry' | 'Quote' | 'Wishes';
export type PostStatus = 'draft' | 'published' | 'scheduled';

export interface Shayari {
  id: string;
  slug: string;
  title: string;
  content: string;
  excerpt: string;
  language: LanguageOption;
  contentType: ContentTypeOption;
  categorySlug: string;
  categoryName: string;
  authorId: string;
  authorName: string;
  featuredImage: string;
  thumbnailImage?: string;
  tags?: string[];
  metaTitle?: string;
  metaDescription?: string;
  featured: boolean;
  dailyFeatured: boolean;
  views: number;
  likes: number;
  status?: PostStatus;
  published: boolean;
  publishedDate: string;
  scheduledAt?: unknown;
  createdBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ScheduledPost {
  id: string;
  shayariId: string;
  title: string;
  scheduledFor: unknown;
  status: 'pending' | 'published' | 'cancelled';
  createdBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  localName?: string;
  description: string;
  coverImage: string;
  sortOrder: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Author {
  id: string;
  name: string;
  penName?: string;
  bio: string;
  avatar?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SocialLinks {
  whatsapp: string;
  facebook: string;
  instagram: string;
  telegram: string;
  youtube: string;
  x: string;
}

export interface SeoSettings {
  defaultTitle: string;
  defaultDescription: string;
  ogImage: string;
  googleAnalyticsId: string;
  googleSearchConsoleToken: string;
  adsenseClientId: string;
}

export interface SiteSettings {
  siteName: string;
  tagline: string;
  dailyQuoteText: string;
  dailyQuoteAuthor: string;
  socialLinks: SocialLinks;
  seo: SeoSettings;
  updatedBy: string;
  updatedAt?: unknown;
}

export interface Subscriber {
  id?: string;
  email: string;
  name?: string;
  source: string;
  createdAt?: unknown;
}

export interface ContactMessage {
  id?: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'new' | 'read' | 'replied';
  createdAt?: unknown;
}
