import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CalendarClock,
  Check,
  Copy,
  Database,
  Edit3,
  Eye,
  Globe,
  Image,
  ImagePlus,
  LayoutDashboard,
  LogIn,
  LogOut,
  Mail,
  MessageSquare,
  Plus,
  Send,
  ShieldAlert,
  Sparkles,
  Star,
  Tag,
  Trash2,
  Users,
} from 'lucide-react';
import { Timestamp } from 'firebase/firestore';
import { isShayariPubliclyVisible, useApp } from '../context/AppContext';
import { ARTWORK_ASSETS } from '../data/seedData';
import {
  Author,
  Category,
  ContactMessage,
  ContentTypeOption,
  LanguageOption,
  PostStatus,
  Shayari,
  SiteSettings,
  Subscriber,
} from '../types';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';

type AdminTab =
  | 'overview'
  | 'ai'
  | 'posts'
  | 'categories'
  | 'authors'
  | 'media'
  | 'settings'
  | 'subscribers'
  | 'messages';

interface GeneratedShayariResult {
  title: string;
  content: string;
  excerpt: string;
  tags: string[];
  metaTitle: string;
  metaDescription: string;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 120);
}

function getLocalDatetimeInput(val: unknown): string {
  if (!val) {
    const d = new Date(Date.now() + 3600 * 1000);
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  }
  const ms =
    val instanceof Timestamp
      ? val.toMillis()
      : typeof (val as { toMillis?: () => number }).toMillis === 'function'
        ? (val as { toMillis: () => number }).toMillis()
        : typeof val === 'string'
          ? Date.parse(val)
          : Date.now() + 3600 * 1000;
  const d = new Date(Number.isNaN(ms) ? Date.now() + 3600 * 1000 : ms);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

export function AdminPage() {
  const {
    user,
    authReady,
    isAdmin,
    signInWithGoogle,
    signInWithEmail,
    resetAdminPassword,
    signOutUser,
    shayaris,
    categories,
    authors,
    settings,
    usingFallbackData,
    seedInitialDatabase,
    saveShayari,
    deleteShayari,
    saveCategory,
    deleteCategory,
    saveAuthor,
    deleteAuthor,
    saveSiteSettings,
    fetchAdminSubscribers,
    fetchAdminMessages,
    updateMessageStatus,
    showToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [seeding, setSeeding] = useState(false);

  // Email/password login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  // Subscribers, Messages, Media state
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [uploadedMedia, setUploadedMedia] = useState<string[]>([]);
  const [loadingInbox, setLoadingInbox] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState('');

  // Post Editor state
  const [postFilter, setPostFilter] = useState<'all' | PostStatus>('all');
  const [editingPost, setEditingPost] = useState<Shayari | null>(null);
  const [postTagsText, setPostTagsText] = useState('');
  const [scheduledDatetimeLocal, setScheduledDatetimeLocal] = useState('');
  const [previewMode, setPreviewMode] = useState(false);
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // AI Shayari Generator state
  const [aiLanguage, setAiLanguage] = useState<LanguageOption>('Assamese');
  const [aiCategorySlug, setAiCategorySlug] = useState<string>('love-shayari');
  const [aiContentType, setAiContentType] = useState<ContentTypeOption>('Shayari');
  const [aiMood, setAiMood] = useState<
    'Romantic' | 'Emotional' | 'Heartbreak' | 'Peaceful' | 'Inspirational' | 'Festive'
  >('Romantic');
  const [aiLineCount, setAiLineCount] = useState<'2-4 lines' | '4-6 lines' | '6-8 lines'>('4-6 lines');
  const [aiTopic, setAiTopic] = useState('');
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiResult, setAiResult] = useState<GeneratedShayariResult | null>(null);
  const [modalAiTopic, setModalAiTopic] = useState('');
  const [modalAiGenerating, setModalAiGenerating] = useState(false);

  // Category & Author Editor state
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [editingAuthor, setEditingAuthor] = useState<Author | null>(null);

  // Settings Form state
  const [settingsDraft, setSettingsDraft] = useState<Omit<SiteSettings, 'updatedBy' | 'updatedAt'>>({
    siteName: settings.siteName,
    tagline: settings.tagline,
    dailyQuoteText: settings.dailyQuoteText,
    dailyQuoteAuthor: settings.dailyQuoteAuthor,
    socialLinks: { ...settings.socialLinks },
    seo: { ...settings.seo },
  });

  useEffect(() => {
    setSettingsDraft({
      siteName: settings.siteName,
      tagline: settings.tagline,
      dailyQuoteText: settings.dailyQuoteText,
      dailyQuoteAuthor: settings.dailyQuoteAuthor,
      socialLinks: { ...settings.socialLinks },
      seo: { ...settings.seo },
    });
  }, [settings]);

  const loadMediaLibrary = async () => {
    if (!user) return;
    try {
      const idToken = await user.getIdToken();
      const res = await fetch('/api/media', {
        headers: { Authorization: `Bearer ${idToken}` },
      });
      if (res.ok) {
        const data = (await res.json()) as { uploads?: string[] };
        setUploadedMedia(data.uploads ?? []);
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    if (!isAdmin) return;
    if (
      activeTab === 'subscribers' ||
      activeTab === 'messages' ||
      activeTab === 'overview'
    ) {
      setLoadingInbox(true);
      Promise.all([fetchAdminSubscribers(), fetchAdminMessages()])
        .then(([subs, msgs]) => {
          setSubscribers(subs);
          setMessages(msgs);
        })
        .catch(() => {})
        .finally(() => setLoadingInbox(false));
    }
    if (activeTab === 'media') {
      void loadMediaLibrary();
    }
  }, [activeTab, fetchAdminMessages, fetchAdminSubscribers, isAdmin]);

  const metrics = useMemo(() => {
    const publishedCount = shayaris.filter((s) => isShayariPubliclyVisible(s)).length;
    const draftCount = shayaris.filter((s) => s.status === 'draft' || (!s.published && s.status !== 'scheduled')).length;
    const scheduledCount = shayaris.filter(
      (s) => s.status === 'scheduled' && !isShayariPubliclyVisible(s)
    ).length;
    return {
      total: shayaris.length,
      published: publishedCount,
      drafts: draftCount,
      scheduled: scheduledCount,
      categories: categories.length,
      subscribers: subscribers.length,
    };
  }, [categories.length, shayaris, subscribers.length]);

  const filteredPosts = useMemo(() => {
    if (postFilter === 'all') return shayaris;
    return shayaris.filter((p) => {
      const effectiveStatus: PostStatus =
        p.status ?? (p.published ? 'published' : 'draft');
      return effectiveStatus === postFilter;
    });
  }, [postFilter, shayaris]);

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);
    try {
      await signInWithEmail(loginEmail, loginPassword);
    } catch (err) {
      setLoginError(
        err instanceof Error
          ? err.message
          : 'Sign-in failed. Check your email/password or use Google Sign-In.'
      );
    } finally {
      setLoginLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    if (!loginEmail.trim()) {
      setLoginError('Enter your email address above to receive a password reset link.');
      return;
    }
    try {
      await resetAdminPassword(loginEmail);
      showToast('Password reset email sent.', 'success');
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Unable to send reset email.');
    }
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await seedInitialDatabase();
    } catch {
      showToast('Failed to seed Firestore database.', 'error');
    } finally {
      setSeeding(false);
    }
  };

  const handleImageFileUpload = async (
    file: File,
    onSuccess: (url: string) => void
  ) => {
    if (!user) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      showToast('Please select a JPEG, PNG, or WebP image.', 'error');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      showToast('Image must be 2 MB or smaller.', 'error');
      return;
    }
    setUploadingImage(true);
    try {
      const idToken = await user.getIdToken();
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('File read failed'));
        reader.readAsDataURL(file);
      });

      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          fileName: file.name,
          mimeType: file.type,
          dataBase64: base64,
        }),
      });
      const json = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !json.url) {
        throw new Error(json.error || 'Upload failed');
      }
      onSuccess(json.url);
      void loadMediaLibrary();
      showToast('Image uploaded successfully.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Upload failed.', 'error');
    } finally {
      setUploadingImage(false);
    }
  };

  const openNewPostModal = () => {
    const defaultCat = categories[0];
    const defaultAuthor = authors[0];
    const uniqueId = `shayari-${Date.now()}`;
    setEditingPost({
      id: uniqueId,
      slug: '',
      title: '',
      content: '',
      excerpt: '',
      language: 'Assamese',
      contentType: 'Shayari',
      categorySlug: defaultCat?.slug ?? 'love-shayari',
      categoryName: defaultCat?.name ?? 'Love Shayari',
      authorId: defaultAuthor?.id ?? 'author-anirban',
      authorName: defaultAuthor?.name ?? 'Anirban Boruah',
      featuredImage: ARTWORK_ASSETS.love,
      thumbnailImage: ARTWORK_ASSETS.love,
      tags: [],
      metaTitle: '',
      metaDescription: '',
      featured: false,
      dailyFeatured: false,
      views: 0,
      likes: 0,
      status: 'published',
      published: true,
      publishedDate: new Date().toISOString().slice(0, 10),
      createdBy: user?.uid ?? '',
    });
    setPostTagsText('');
    setScheduledDatetimeLocal(getLocalDatetimeInput(null));
    setPreviewMode(false);
    setIsPostModalOpen(true);
  };

  const openEditPostModal = (post: Shayari) => {
    setEditingPost({
      ...post,
      status: post.status ?? (post.published ? 'published' : 'draft'),
      thumbnailImage: post.thumbnailImage || post.featuredImage,
    });
    setPostTagsText((post.tags ?? []).join(', '));
    setScheduledDatetimeLocal(getLocalDatetimeInput(post.scheduledAt));
    setPreviewMode(false);
    setIsPostModalOpen(true);
  };

  const handleSavePostWithStatus = async (targetStatus: PostStatus) => {
    if (!editingPost) return;
    if (!editingPost.title.trim() || !editingPost.content.trim()) {
      showToast('Title and Shayari content are required.', 'error');
      return;
    }

    let scheduledAtIso: string | undefined;
    if (targetStatus === 'scheduled') {
      const ms = Date.parse(scheduledDatetimeLocal);
      if (Number.isNaN(ms) || ms <= Date.now()) {
        showToast('Please select a future date & time for scheduled publishing.', 'error');
        return;
      }
      scheduledAtIso = new Date(ms).toISOString();
    }

    const cat = categories.find((c) => c.slug === editingPost.categorySlug);
    const author = authors.find((a) => a.id === editingPost.authorId);
    const resolvedSlug =
      editingPost.slug.trim() || slugify(editingPost.title) || editingPost.id.toLowerCase();
    const resolvedExcerpt =
      editingPost.excerpt.trim() ||
      editingPost.content.trim().split('\n').slice(0, 2).join(' ').slice(0, 220);

    const parsedTags = postTagsText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 10);

    await saveShayari({
      ...editingPost,
      slug: resolvedSlug,
      excerpt: resolvedExcerpt,
      categoryName: cat?.name ?? editingPost.categoryName,
      authorName: author?.name ?? editingPost.authorName,
      tags: parsedTags,
      status: targetStatus,
      published: targetStatus === 'published',
      publishedDate:
        targetStatus === 'scheduled' && scheduledAtIso
          ? scheduledAtIso.slice(0, 10)
          : editingPost.publishedDate,
      scheduledAtIso,
    });
    setIsPostModalOpen(false);
    setEditingPost(null);
  };

  const handleToggleFeatured = async (post: Shayari) => {
    await saveShayari({ ...post, featured: !post.featured });
  };

  const callAiShayariEndpoint = async (params: {
    language: LanguageOption;
    categoryName: string;
    contentType: ContentTypeOption;
    mood: string;
    lineCount: string;
    topic: string;
  }): Promise<GeneratedShayariResult> => {
    if (!user) {
      throw new Error('Please sign in as Admin first.');
    }
    const idToken = await user.getIdToken();
    const res = await fetch('/api/ai/generate-shayari', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify(params),
    });
    const json = (await res.json()) as {
      generated?: GeneratedShayariResult;
      error?: string;
    };
    if (!res.ok || !json.generated) {
      throw new Error(json.error || 'AI generation failed. Please try again.');
    }
    return json.generated;
  };

  const handleGenerateAiShayari = async (e: React.FormEvent) => {
    e.preventDefault();
    setAiError('');
    setAiGenerating(true);
    try {
      const cat = categories.find((c) => c.slug === aiCategorySlug);
      const result = await callAiShayariEndpoint({
        language: aiLanguage,
        categoryName: cat?.name ?? 'Love Shayari',
        contentType: aiContentType,
        mood: aiMood,
        lineCount: aiLineCount,
        topic: aiTopic,
      });
      setAiResult(result);
      showToast('Original Shayari composed by AI.', 'success');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to generate Shayari.';
      setAiError(message);
      showToast(message, 'error');
    } finally {
      setAiGenerating(false);
    }
  };

  const buildPostFromAiResult = (result: GeneratedShayariResult, targetStatus: PostStatus): Shayari => {
    const cat = categories.find((c) => c.slug === aiCategorySlug) ?? categories[0];
    const defaultAuthor = authors[0];
    const uniqueId = `shayari-${Date.now()}`;
    const coverImg = cat?.coverImage || ARTWORK_ASSETS.love;
    return {
      id: uniqueId,
      slug: slugify(result.title) || uniqueId,
      title: result.title,
      content: result.content,
      excerpt: result.excerpt,
      language: aiLanguage,
      contentType: aiContentType,
      categorySlug: cat?.slug ?? 'love-shayari',
      categoryName: cat?.name ?? 'Love Shayari',
      authorId: defaultAuthor?.id ?? 'author-anirban',
      authorName: defaultAuthor?.name ?? 'Anirban Boruah',
      featuredImage: coverImg,
      thumbnailImage: coverImg,
      tags: result.tags,
      metaTitle: result.metaTitle,
      metaDescription: result.metaDescription,
      featured: false,
      dailyFeatured: false,
      views: 0,
      likes: 0,
      status: targetStatus,
      published: targetStatus === 'published',
      publishedDate: new Date().toISOString().slice(0, 10),
      createdBy: user?.uid ?? '',
    };
  };

  const openAiResultInEditor = () => {
    if (!aiResult) return;
    const draftPost = buildPostFromAiResult(aiResult, 'published');
    setEditingPost(draftPost);
    setPostTagsText(aiResult.tags.join(', '));
    setScheduledDatetimeLocal(getLocalDatetimeInput(null));
    setPreviewMode(false);
    setIsPostModalOpen(true);
  };

  const saveAiResultDirectly = async (targetStatus: 'published' | 'draft') => {
    if (!aiResult) return;
    const postToSave = buildPostFromAiResult(aiResult, targetStatus);
    await saveShayari(postToSave);
    setActiveTab('posts');
  };

  const handleQuickModalAiGenerate = async () => {
    if (!editingPost) return;
    setModalAiGenerating(true);
    try {
      const cat = categories.find((c) => c.slug === editingPost.categorySlug);
      const result = await callAiShayariEndpoint({
        language: editingPost.language,
        categoryName: cat?.name ?? editingPost.categoryName,
        contentType: editingPost.contentType,
        mood: 'Emotional',
        lineCount: '4-6 lines',
        topic: modalAiTopic || editingPost.title || cat?.name || 'Heartfelt reflection',
      });
      setEditingPost((curr) =>
        curr
          ? {
              ...curr,
              title: result.title,
              slug: curr.slug || slugify(result.title) || curr.id,
              content: result.content,
              excerpt: result.excerpt,
              tags: result.tags,
              metaTitle: result.metaTitle,
              metaDescription: result.metaDescription,
            }
          : null
      );
      setPostTagsText(result.tags.join(', '));
      showToast('AI draft populated in editor.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'AI generation failed.', 'error');
    } finally {
      setModalAiGenerating(false);
    }
  };

  const handleExportSubscribersCsv = () => {
    const rows = [
      ['Email', 'Name', 'Source'],
      ...subscribers.map((s) => [s.email, s.name || '', s.source]),
    ];
    const csv = rows.map((r) => r.map((v) => `"${v.replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tomar-anubhav-subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!authReady) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center text-sm text-[#6E5C82] dark:text-[#B5A3CC]">
        Verifying authentication session...
      </div>
    );
  }

  // Unauthenticated Login Screen (Email/Password + Reset + Google)
  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <SeoHead
          title="Admin Login — Tomar Anubhav"
          description="Secure administrator portal for Tomar Anubhav."
          canonicalPath="/admin"
        />
        <div className="rounded-3xl border border-[#E6DDF0] dark:border-[#2C203D] bg-white dark:bg-[#1C1427] p-8 sm:p-10 space-y-6 shadow-sm">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[#F3ECF8] dark:bg-[#2A1E3B] text-[#5B2A6E] dark:text-[#F082A9] flex items-center justify-center">
              <LayoutDashboard className="w-6 h-6" />
            </div>
            <h1 className="font-editorial text-3xl font-semibold text-[#241731] dark:text-[#F7F1FA]">
              Admin CMS Login
            </h1>
            <p className="text-xs text-[#58486B] dark:text-[#C5B5D9]">
              Protected editorial console for Tomar Anubhav (তোমাৰ অনুভৱ).
            </p>
          </div>

          <form onSubmit={handleEmailLogin} className="space-y-3.5">
            <div className="space-y-1">
              <label htmlFor="admin-email" className="text-xs font-semibold">
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="admin@tomaranubhav.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] bg-[#FCF9F5] dark:bg-[#130D1B] text-sm"
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label htmlFor="admin-password" className="text-xs font-semibold">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => void handlePasswordReset()}
                  className="text-[11px] font-medium text-[#C84B78] hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <input
                id="admin-password"
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] bg-[#FCF9F5] dark:bg-[#130D1B] text-sm"
              />
            </div>

            {loginError && (
              <p className="text-xs text-rose-600 dark:text-rose-400">{loginError}</p>
            )}

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full py-3 rounded-xl bg-[#5B2A6E] hover:bg-[#491F59] text-white text-sm font-semibold transition-colors disabled:opacity-60"
            >
              {loginLoading ? 'Signing in...' : 'Sign In with Email'}
            </button>
          </form>

          <div className="relative flex items-center justify-center">
            <div className="border-t border-[#E6DDF0] dark:border-[#2C203D] w-full" />
            <span className="bg-white dark:bg-[#1C1427] px-3 text-[11px] text-[#7B6B8E] uppercase">
              or
            </span>
            <div className="border-t border-[#E6DDF0] dark:border-[#2C203D] w-full" />
          </div>

          <button
            type="button"
            onClick={() => void signInWithGoogle()}
            className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] bg-[#F8F4FC] dark:bg-[#231834] hover:border-[#C84B78] text-sm font-semibold text-[#241731] dark:text-[#F7F1FA] transition-colors"
          >
            <LogIn className="w-4 h-4 text-[#C84B78]" />
            <span>Sign in with Google</span>
          </button>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20">
        <SeoHead
          title="Access Restricted — Tomar Anubhav"
          description="Admin authorization required."
          canonicalPath="/admin"
        />
        <div className="rounded-3xl border border-[#E6DDF0] dark:border-[#2C203D] bg-white dark:bg-[#1C1427] p-8 text-center space-y-5">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-300 flex items-center justify-center">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h1 className="font-editorial text-3xl font-semibold text-[#241731] dark:text-[#F7F1FA]">
            Admin Access Required
          </h1>
          <p className="text-sm text-[#58486B] dark:text-[#C5B5D9]">
            Signed in as <strong>{user.email}</strong>. This account does not have administrator
            permissions in Firestore security rules.
          </p>
          <button
            type="button"
            onClick={() => void signOutUser()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] text-sm font-semibold"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    );
  }

  const tabs: Array<{
    id: AdminTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'ai', label: 'AI Shayari Studio', icon: Sparkles },
    { id: 'posts', label: 'Posts & Schedule', icon: BookOpen },
    { id: 'categories', label: 'Categories', icon: Tag },
    { id: 'authors', label: 'Authors', icon: Users },
    { id: 'media', label: 'Media Library', icon: Image },
    { id: 'settings', label: 'Social & SEO', icon: Globe },
    { id: 'subscribers', label: 'Subscribers', icon: Mail },
    { id: 'messages', label: 'Messages', icon: MessageSquare },
  ];

  const allMediaUrls = Array.from(
    new Set([...Object.values(ARTWORK_ASSETS), ...uploadedMedia])
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <SeoHead
        title="Admin CMS Dashboard — Tomar Anubhav"
        description="Content, scheduling, SEO, and community management for Tomar Anubhav."
        canonicalPath="/admin"
      />

      {/* Top Admin Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E6DDF0] dark:border-[#2C203D]">
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-[#C84B78] dark:text-[#F082A9] font-semibold">
            CMS Control Room
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#241731] dark:text-[#F7F1FA]">
            Tomar Anubhav Admin
          </h1>
          <p className="text-xs text-[#6E5C82] dark:text-[#B5A3CC] mt-1">
            Signed in as {user.email}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {usingFallbackData && (
            <button
              type="button"
              disabled={seeding}
              onClick={handleSeed}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#C84B78] hover:bg-[#B23E68] text-white text-xs font-semibold transition-colors disabled:opacity-60"
            >
              <Database className="w-4 h-4" />
              <span>{seeding ? 'Initializing...' : 'Initialize Cloud Library'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setActiveTab('ai')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FDF0F4] dark:bg-[#321A2B] border border-[#E7C2D2] dark:border-[#532B45] text-[#C84B78] dark:text-[#F082A9] text-xs font-semibold transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            <span>AI Shayari Generator</span>
          </button>
          <button
            type="button"
            onClick={openNewPostModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#5B2A6E] hover:bg-[#491F59] text-white text-xs font-semibold transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Shayari</span>
          </button>
          <button
            type="button"
            onClick={() => void signOutUser()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] bg-white dark:bg-[#1C1427] text-xs font-semibold"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1.5 rounded-2xl bg-[#F3ECF8] dark:bg-[#1C1427] border border-[#E6DDF0] dark:border-[#2C203D]">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id)}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
              activeTab === id
                ? 'bg-white dark:bg-[#2C1F3E] text-[#5B2A6E] dark:text-[#F082A9] shadow-xs'
                : 'text-[#5E4E72] dark:text-[#B9A7CE] hover:text-[#241731] dark:hover:text-white'
            }`}
          >
            <Icon className="w-4 h-4" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* TAB: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          {usingFallbackData && (
            <div className="rounded-2xl border border-[#E6C7D6] dark:border-[#4B2739] bg-[#FDF2F6] dark:bg-[#271521] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h2 className="font-editorial text-xl font-semibold text-[#241731] dark:text-[#F7F1FA]">
                  Cloud Database Ready for Initial Content
                </h2>
                <p className="text-xs text-[#5E4E72] dark:text-[#D5C9E3]">
                  Click “Initialize Cloud Library” to publish the starter Shayari, 11 categories,
                  authors, and site settings into Firestore.
                </p>
              </div>
              <button
                type="button"
                disabled={seeding}
                onClick={handleSeed}
                className="px-5 py-2.5 rounded-xl bg-[#5B2A6E] text-white text-xs font-semibold whitespace-nowrap shrink-0"
              >
                {seeding ? 'Seeding...' : 'Initialize Cloud Library'}
              </button>
            </div>
          )}

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { label: 'Total Posts', value: metrics.total },
              { label: 'Published Posts', value: metrics.published },
              { label: 'Draft Posts', value: metrics.drafts },
              { label: 'Scheduled Posts', value: metrics.scheduled },
              { label: 'Total Categories', value: metrics.categories },
              { label: 'Total Subscribers', value: metrics.subscribers },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-[#E6DDF0] dark:border-[#2C203D] bg-white dark:bg-[#1C1427] p-5 space-y-1"
              >
                <div className="text-xs text-[#6E5C82] dark:text-[#B5A3CC]">{stat.label}</div>
                <div className="font-editorial text-3xl font-semibold text-[#241731] dark:text-[#F7F1FA] tabular-nums">
                  {stat.value}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: AI SHAYARI STUDIO */}
      {activeTab === 'ai' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleGenerateAiShayari}
            className="lg:col-span-5 rounded-2xl border border-[#E6DDF0] dark:border-[#2C203D] bg-white dark:bg-[#1C1427] p-6 space-y-4"
          >
            <div className="flex items-center gap-2 pb-2 border-b border-[#EFE8F6] dark:border-[#2C203D]">
              <Sparkles className="w-5 h-5 text-[#C84B78]" />
              <div>
                <h2 className="font-editorial text-2xl font-semibold text-[#241731] dark:text-[#F7F1FA]">
                  AI Shayari Studio
                </h2>
                <p className="text-xs text-[#6E5C82] dark:text-[#B5A3CC]">
                  Generate original Assamese, Hindi, or English verses with SEO tags.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold">Language</label>
                <select
                  value={aiLanguage}
                  onChange={(e) => setAiLanguage(e.target.value as LanguageOption)}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] bg-[#FCF9F5] dark:bg-[#130D1B] text-xs"
                >
                  <option value="Assamese">Assamese (অসমীয়া)</option>
                  <option value="Hindi">Hindi (हिंदी)</option>
                  <option value="English">English</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold">Category</label>
                <select
                  value={aiCategorySlug}
                  onChange={(e) => setAiCategorySlug(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] bg-[#FCF9F5] dark:bg-[#130D1B] text-xs"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.slug}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold">Format</label>
                <select
                  value={aiContentType}
                  onChange={(e) => setAiContentType(e.target.value as ContentTypeOption)}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] bg-[#FCF9F5] dark:bg-[#130D1B] text-xs"
                >
                  <option value="Shayari">Shayari</option>
                  <option value="Poetry">Poetry</option>
                  <option value="Quote">Quote</option>
                  <option value="Wishes">Wishes</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold">Mood / Feeling</label>
                <select
                  value={aiMood}
                  onChange={(e) =>
                    setAiMood(
                      e.target.value as
                        | 'Romantic'
                        | 'Emotional'
                        | 'Heartbreak'
                        | 'Peaceful'
                        | 'Inspirational'
                        | 'Festive'
                    )
                  }
                  className="w-full px-3 py-2.5 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] bg-[#FCF9F5] dark:bg-[#130D1B] text-xs"
                >
                  <option value="Romantic">Romantic</option>
                  <option value="Emotional">Emotional</option>
                  <option value="Heartbreak">Heartbreak / Sad</option>
                  <option value="Peaceful">Peaceful / Calm</option>
                  <option value="Inspirational">Inspirational</option>
                  <option value="Festive">Festive / Wishes</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold">Verse Length</label>
              <select
                value={aiLineCount}
                onChange={(e) =>
                  setAiLineCount(e.target.value as '2-4 lines' | '4-6 lines' | '6-8 lines')
                }
                className="w-full px-3 py-2.5 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] bg-[#FCF9F5] dark:bg-[#130D1B] text-xs"
              >
                <option value="2-4 lines">Short (2–4 lines)</option>
                <option value="4-6 lines">Medium (4–6 lines)</option>
                <option value="6-8 lines">Poem (6–8 lines)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold">Topic or Idea (Optional)</label>
              <textarea
                rows={3}
                value={aiTopic}
                onChange={(e) => setAiTopic(e.target.value)}
                placeholder="e.g., Monsoon evening by the Brahmaputra, unspoken love, midnight memories..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] bg-[#FCF9F5] dark:bg-[#130D1B] text-sm"
              />
              <div className="flex flex-wrap gap-1.5 pt-1">
                {[
                  'জোনাক নিশাৰ প্ৰেম',
                  'বৰষুণ আৰু তোমাৰ স্মৃতি',
                  'जिंदगी और उम्मीद',
                  'Quiet moonlight healing',
                ].map((idea) => (
                  <button
                    key={idea}
                    type="button"
                    onClick={() => setAiTopic(idea)}
                    className="px-2.5 py-1 rounded-lg border border-[#DFD2EC] dark:border-[#34264A] bg-[#FAF6FD] dark:bg-[#231834] text-[11px] text-[#5B2A6E] dark:text-[#D9B8F0] hover:border-[#C84B78]"
                  >
                    {idea}
                  </button>
                ))}
              </div>
            </div>

            {aiError && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300">
                {aiError}
              </div>
            )}

            <button
              type="submit"
              disabled={aiGenerating}
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-[#5B2A6E] to-[#C84B78] hover:opacity-95 text-white text-sm font-semibold transition-opacity disabled:opacity-60"
            >
              <Sparkles className="w-4 h-4" />
              <span>{aiGenerating ? 'Composing Shayari...' : 'Generate Original Shayari'}</span>
            </button>
          </form>

          <div className="lg:col-span-7 rounded-2xl border border-[#E6DDF0] dark:border-[#2C203D] bg-white dark:bg-[#1C1427] p-6 flex flex-col justify-between space-y-5">
            {aiResult ? (
              <>
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#EFE8F6] dark:border-[#2C203D]">
                    <div className="text-xs text-[#6E5C82] dark:text-[#B5A3CC]">
                      {aiLanguage} · {aiContentType} · {aiMood}
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await navigator.clipboard.writeText(
                          `${aiResult.title}\n\n${aiResult.content}\n\n— Tomar Anubhav`
                        );
                        setCopiedUrl('ai-verse');
                        showToast('Generated Shayari copied.', 'success');
                        setTimeout(() => setCopiedUrl(''), 1800);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#DFD2EC] dark:border-[#34264A] text-xs font-semibold text-[#5B2A6E] dark:text-[#F082A9]"
                    >
                      {copiedUrl === 'ai-verse' ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedUrl === 'ai-verse' ? 'Copied' : 'Copy Verse'}</span>
                    </button>
                  </div>

                  <h3 className="font-editorial text-3xl font-semibold text-[#241731] dark:text-[#F7F1FA]">
                    {aiResult.title}
                  </h3>

                  <div className="p-6 rounded-2xl bg-gradient-to-br from-[#F8F4FB] to-[#FDF4F7] dark:from-[#231834] dark:to-[#281829] border border-[#EDE5F5] dark:border-[#34264A]">
                    <p className="font-editorial text-2xl leading-[1.85] text-[#241731] dark:text-[#F7F1FA] whitespace-pre-line text-center">
                      {aiResult.content}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-[#FAF7FD] dark:bg-[#171022] p-4 rounded-xl border border-[#EFE8F6] dark:border-[#2C203D]">
                    <div>
                      <span className="font-semibold text-[#5B2A6E] dark:text-[#F082A9]">
                        Excerpt:
                      </span>{' '}
                      <span className="text-[#58486B] dark:text-[#C5B5D9]">{aiResult.excerpt}</span>
                    </div>
                    <div>
                      <span className="font-semibold text-[#5B2A6E] dark:text-[#F082A9]">
                        Tags:
                      </span>{' '}
                      <span className="text-[#58486B] dark:text-[#C5B5D9]">
                        {aiResult.tags.map((t) => `#${t}`).join(' · ')}
                      </span>
                    </div>
                    <div className="sm:col-span-2">
                      <span className="font-semibold text-[#5B2A6E] dark:text-[#F082A9]">
                        SEO Description:
                      </span>{' '}
                      <span className="text-[#58486B] dark:text-[#C5B5D9]">
                        {aiResult.metaDescription}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#EFE8F6] dark:border-[#2C203D] flex flex-wrap items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => void saveAiResultDirectly('draft')}
                    className="px-4 py-2.5 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] bg-[#F8F4FC] dark:bg-[#231834] text-xs font-semibold text-[#5B2A6E] dark:text-[#D9B8F0]"
                  >
                    Save as Draft
                  </button>
                  <button
                    type="button"
                    onClick={openAiResultInEditor}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#5B2A6E] hover:bg-[#491F59] text-white text-xs font-semibold"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit / Schedule / Add Image</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void saveAiResultDirectly('published')}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#C84B78] hover:bg-[#B23E68] text-white text-xs font-semibold"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Publish Directly</span>
                  </button>
                </div>
              </>
            ) : (
              <div className="my-auto py-16 text-center space-y-3">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-[#F3ECF8] dark:bg-[#2A1E3B] text-[#C84B78] flex items-center justify-center">
                  <Sparkles className="w-6 h-6" />
                </div>
                <h3 className="font-editorial text-2xl font-semibold text-[#241731] dark:text-[#F7F1FA]">
                  Ready to Compose
                </h3>
                <p className="text-xs text-[#6E5C82] dark:text-[#B5A3CC] max-w-md mx-auto leading-relaxed">
                  Select a language, category, and mood on the left, then click “Generate Original
                  Shayari”. You can edit, attach custom artwork, schedule, or publish straight to
                  Tomar Anubhav.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB: SHAYARI POSTS & SCHEDULE */}
      {activeTab === 'posts' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F3ECF8] dark:bg-[#1E152B]">
              {(['all', 'published', 'draft', 'scheduled'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setPostFilter(st)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors ${
                    postFilter === st
                      ? 'bg-white dark:bg-[#2E2142] text-[#241731] dark:text-white shadow-xs'
                      : 'text-[#5E4E72] dark:text-[#B9A7CE]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={openNewPostModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#5B2A6E] text-white text-xs font-semibold"
            >
              <Plus className="w-4 h-4" />
              <span>Create New Shayari</span>
            </button>
          </div>

          <div className="rounded-2xl border border-[#E6DDF0] dark:border-[#2C203D] bg-white dark:bg-[#1C1427] overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#EFE8F6] dark:border-[#2C203D] text-xs uppercase text-[#6E5C82] dark:text-[#B5A3CC]">
                <tr>
                  <th className="py-3.5 px-4">Post</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-4">Featured</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3ECF8] dark:divide-[#271C37]">
                {filteredPosts.map((post) => {
                  const isDue = isShayariPubliclyVisible(post);
                  const statusLabel =
                    post.status === 'scheduled' && !isDue
                      ? 'Scheduled'
                      : post.status === 'draft' || (!post.published && post.status !== 'scheduled')
                        ? 'Draft'
                        : 'Published';

                  return (
                    <tr key={post.id} className="hover:bg-[#FAF7FD] dark:hover:bg-[#221731]">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-9 rounded-lg overflow-hidden shrink-0">
                            <SafeImage
                              src={post.thumbnailImage || post.featuredImage}
                              alt={post.title}
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="font-semibold text-[#241731] dark:text-[#F7F1FA] truncate max-w-[230px]">
                              {post.title}
                            </div>
                            <div className="text-xs text-[#7B6B8E] dark:text-[#A998BF]">
                              {post.language} · {post.authorName}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-xs font-medium">
                        {statusLabel === 'Published' && (
                          <span className="text-emerald-700 dark:text-emerald-400">Published</span>
                        )}
                        {statusLabel === 'Draft' && (
                          <span className="text-amber-700 dark:text-amber-400">Draft</span>
                        )}
                        {statusLabel === 'Scheduled' && (
                          <span className="inline-flex items-center gap-1 text-[#5B2A6E] dark:text-[#F082A9]">
                            <CalendarClock className="w-3.5 h-3.5" />
                            Scheduled
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-xs">{post.categoryName}</td>
                      <td className="py-3 px-4 text-xs tabular-nums">{post.publishedDate}</td>
                      <td className="py-3 px-4">
                        <button
                          type="button"
                          onClick={() => void handleToggleFeatured(post)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium ${
                            post.featured
                              ? 'bg-[#FDF0F4] dark:bg-[#381C2B] text-[#C84B78] dark:text-[#F082A9]'
                              : 'bg-[#F3ECF8] dark:bg-[#261B36] text-[#6E5C82] dark:text-[#B5A3CC]'
                          }`}
                        >
                          <Star className={`w-3.5 h-3.5 ${post.featured ? 'fill-current' : ''}`} />
                          <span>{post.featured ? 'Featured' : 'Standard'}</span>
                        </button>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEditPostModal(post)}
                            aria-label={`Edit ${post.title}`}
                            className="p-2 rounded-lg hover:bg-[#F3ECF8] dark:hover:bg-[#2C1F3E] text-[#5B2A6E] dark:text-[#D9B8F0]"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          {confirmDeleteId === post.id ? (
                            <button
                              type="button"
                              onClick={async () => {
                                await deleteShayari(post.id);
                                setConfirmDeleteId(null);
                              }}
                              className="px-2.5 py-1 rounded-lg bg-rose-600 text-white text-xs font-semibold"
                            >
                              Confirm
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(post.id)}
                              aria-label={`Delete ${post.title}`}
                              className="p-2 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600 dark:text-rose-400"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: CATEGORIES */}
      {activeTab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-3">
            <h2 className="font-editorial text-2xl font-semibold">Categories ({categories.length})</h2>
            <div className="divide-y divide-[#EFE8F6] dark:divide-[#2C203D] rounded-2xl border border-[#E6DDF0] dark:border-[#2C203D] bg-white dark:bg-[#1C1427]">
              {categories.map((cat) => (
                <div key={cat.id} className="p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-10 rounded-lg overflow-hidden shrink-0">
                      <SafeImage src={cat.coverImage} alt={cat.name} />
                    </div>
                    <div className="min-w-0">
                      <div className="font-semibold text-sm truncate">{cat.name}</div>
                      <div className="text-xs text-[#6E5C82] dark:text-[#B5A3CC] truncate">
                        /{cat.slug} · {cat.localName}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => setEditingCategory(cat)}
                      className="p-2 rounded-lg hover:bg-[#F3ECF8] dark:hover:bg-[#2C1F3E]"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void deleteCategory(cat.id)}
                      className="p-2 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!editingCategory) return;
                await saveCategory(editingCategory);
                setEditingCategory(null);
              }}
              className="rounded-2xl border border-[#E6DDF0] dark:border-[#2C203D] bg-white dark:bg-[#1C1427] p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-editorial text-xl font-semibold">
                  {editingCategory ? 'Edit Category' : 'Add Category'}
                </h3>
                {!editingCategory && (
                  <button
                    type="button"
                    onClick={() =>
                      setEditingCategory({
                        id: '',
                        slug: '',
                        name: '',
                        localName: '',
                        description: '',
                        coverImage: ARTWORK_ASSETS.love,
                        sortOrder: categories.length + 1,
                      })
                    }
                    className="text-xs font-semibold text-[#C84B78]"
                  >
                    + Start New
                  </button>
                )}
              </div>

              {editingCategory ? (
                <>
                  <input
                    type="text"
                    required
                    placeholder="Category Name"
                    value={editingCategory.name}
                    onChange={(e) => {
                      const name = e.target.value;
                      setEditingCategory({
                        ...editingCategory,
                        name,
                        slug: editingCategory.slug || slugify(name),
                        id: editingCategory.id || slugify(name),
                      });
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] bg-[#FCF9F5] dark:bg-[#130D1B] text-sm"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Slug"
                    value={editingCategory.slug}
                    onChange={(e) =>
                      setEditingCategory({
                        ...editingCategory,
                        slug: slugify(e.target.value),
                        id: slugify(e.target.value),
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] bg-[#FCF9F5] dark:bg-[#130D1B] text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Local Subtitle"
                    value={editingCategory.localName ?? ''}
                    onChange={(e) =>
                      setEditingCategory({ ...editingCategory, localName: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] bg-[#FCF9F5] dark:bg-[#130D1B] text-sm"
                  />
                  <textarea
                    rows={3}
                    required
                    placeholder="Description"
                    value={editingCategory.description}
                    onChange={(e) =>
                      setEditingCategory({ ...editingCategory, description: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] bg-[#FCF9F5] dark:bg-[#130D1B] text-sm"
                  />
                  <div className="flex gap-2">
                    <input
                      type="text"
                      required
                      placeholder="Cover Image URL"
                      value={editingCategory.coverImage}
                      onChange={(e) =>
                        setEditingCategory({ ...editingCategory, coverImage: e.target.value })
                      }
                      className="flex-1 px-3.5 py-2.5 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] bg-[#FCF9F5] dark:bg-[#130D1B] text-sm"
                    />
                    <label className="px-3 py-2.5 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] text-xs font-semibold cursor-pointer flex items-center gap-1">
                      <ImagePlus className="w-4 h-4" />
                      <span>Upload</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            void handleImageFileUpload(f, (url) =>
                              setEditingCategory((curr) =>
                                curr ? { ...curr, coverImage: url } : null
                              )
                            );
                          }
                        }}
                      />
                    </label>
                  </div>
                  <div className="flex gap-2 pt-2">
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-xl bg-[#5B2A6E] text-white text-xs font-semibold"
                    >
                      Save Category
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingCategory(null)}
                      className="px-4 py-2.5 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] text-xs"
                    >
                      Cancel
                    </button>
                  </div>
                </>
              ) : (
                <p className="text-xs text-[#6E5C82] dark:text-[#B5A3CC]">
                  Select a category on the left to edit or click “+ Start New”.
                </p>
              )}
            </form>
          </div>
        </div>
      )}

      {/* TAB: AUTHORS */}
      {activeTab === 'authors' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-3">
            <h2 className="font-editorial text-2xl font-semibold">Authors ({authors.length})</h2>
            <div className="divide-y divide-[#EFE8F6] dark:divide-[#2C203D] rounded-2xl border border-[#E6DDF0] dark:border-[#2C203D] bg-white dark:bg-[#1C1427]">
              {authors.map((a) => (
                <div key={a.id} className="p-4 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="font-semibold text-sm">{a.name}</div>
                    <div className="text-xs text-[#6E5C82] dark:text-[#B5A3CC] line-clamp-1">
                      {a.penName ? `${a.penName} · ` : ''}
                      {a.bio}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => setEditingAuthor(a)}
                      className="p-2 rounded-lg hover:bg-[#F3ECF8] dark:hover:bg-[#2C1F3E]"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void deleteAuthor(a.id)}
                      className="p-2 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!editingAuthor) return;
                await saveAuthor(editingAuthor);
                setEditingAuthor(null);
              }}
              className="rounded-2xl border border-[#E6DDF0] dark:border-[#2C203D] bg-white dark:bg-[#1C1427] p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-editorial text-xl font-semibold">
                  {editingAuthor ? 'Edit Author' : 'Add Author'}
                </h3>
                {!editingAuthor && (
                  <button
                    type="button"
                    onClick={() =>
                      setEditingAuthor({
                        id: `author-${Date.now()}`,
                        name: '',
                        penName: '',
                        bio: '',
                        avatar: ARTWORK_ASSETS.life,
                      })
                    }
                    className="text-xs font-semibold text-[#C84B78]"
                  >
                    + New Author
                  </button>
                )}
              </div>

              {editingAuthor ? (
                <>
                  <input
                    type="text"
                    required
                    placeholder="Author Full Name"
                    value={editingAuthor.name}
                    onChange={(e) => setEditingAuthor({ ...editingAuthor, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] bg-[#FCF9F5] dark:bg-[#130D1B] text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Pen Name (optional)"
                    value={editingAuthor.penName ?? ''}
                    onChange={(e) => setEditingAuthor({ ...editingAuthor, penName: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] bg-[#FCF9F5] dark:bg-[#130D1B] text-sm"
                  />
                  <textarea
                    rows={3}
                    required
                    placeholder="Poet Biography"
                    value={editingAuthor.bio}
                    onChange={(e) => setEditingAuthor({ ...editingAuthor, bio: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] bg-[#FCF9F5] dark:bg-[#130D1B] text-sm"
                  />
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-xl bg-[#5B2A6E] text-white text-xs font-semibold"
                    >
                      Save Author
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingAuthor(null)}
                      className="px-4 py-2.5 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] text-xs"
                    >
                      Cancel
                    </button>
                  </div>
                </>
              ) : (
                <p className="text-xs text-[#6E5C82] dark:text-[#B5A3CC]">
                  Select an author to edit or click “+ New Author”.
                </p>
              )}
            </form>
          </div>
        </div>
      )}

      {/* TAB: MEDIA LIBRARY */}
      {activeTab === 'media' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-editorial text-2xl font-semibold">Media Library</h2>
              <p className="text-xs text-[#6E5C82] dark:text-[#B5A3CC]">
                Upload featured images or copy curated artwork URLs for posts and categories.
              </p>
            </div>
            <label className="px-4 py-2.5 rounded-xl bg-[#5B2A6E] hover:bg-[#491F59] text-white text-xs font-semibold cursor-pointer inline-flex items-center gap-2">
              <ImagePlus className="w-4 h-4" />
              <span>{uploadingImage ? 'Uploading...' : 'Upload New Image'}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void handleImageFileUpload(f, () => {});
                }}
              />
            </label>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {allMediaUrls.map((url) => (
              <div
                key={url}
                className="rounded-2xl border border-[#E6DDF0] dark:border-[#2C203D] bg-white dark:bg-[#1C1427] overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/3] overflow-hidden">
                  <SafeImage src={url} alt="Media asset" />
                </div>
                <div className="p-3 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-[#6E5C82] dark:text-[#B5A3CC] truncate">
                    {url.split('/').pop()}
                  </span>
                  <button
                    type="button"
                    onClick={async () => {
                      await navigator.clipboard.writeText(url);
                      setCopiedUrl(url);
                      showToast('Asset URL copied.', 'success');
                      window.setTimeout(() => setCopiedUrl(''), 1800);
                    }}
                    className="p-1.5 rounded-lg bg-[#F3ECF8] dark:bg-[#2A1E3B] text-[#5B2A6E] dark:text-[#F082A9]"
                    title="Copy URL"
                  >
                    {copiedUrl === url ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: SOCIAL, DAILY QUOTE & SEO */}
      {activeTab === 'settings' && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await saveSiteSettings(settingsDraft);
          }}
          className="space-y-8"
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="rounded-2xl border border-[#E6DDF0] dark:border-[#2C203D] bg-white dark:bg-[#1C1427] p-6 space-y-4">
              <h2 className="font-editorial text-2xl font-semibold">Daily Feeling &amp; Brand</h2>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Website Name</label>
                <input
                  type="text"
                  required
                  value={settingsDraft.siteName}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, siteName: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] bg-[#FCF9F5] dark:bg-[#130D1B] text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Daily Feeling Quote</label>
                <textarea
                  rows={3}
                  required
                  value={settingsDraft.dailyQuoteText}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, dailyQuoteText: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] bg-[#FCF9F5] dark:bg-[#130D1B] text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Daily Quote Attribution</label>
                <input
                  type="text"
                  required
                  value={settingsDraft.dailyQuoteAuthor}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, dailyQuoteAuthor: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] bg-[#FCF9F5] dark:bg-[#130D1B] text-sm"
                />
              </div>
            </div>

            <div className="rounded-2xl border border-[#E6DDF0] dark:border-[#2C203D] bg-white dark:bg-[#1C1427] p-6 space-y-4">
              <h2 className="font-editorial text-2xl font-semibold">Social Media Profiles</h2>
              {(['whatsapp', 'facebook', 'instagram', 'telegram', 'youtube', 'x'] as const).map(
                (platform) => (
                  <div key={platform} className="space-y-1">
                    <label className="text-xs font-semibold capitalize">{platform} URL</label>
                    <input
                      type="url"
                      value={settingsDraft.socialLinks[platform]}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          socialLinks: {
                            ...settingsDraft.socialLinks,
                            [platform]: e.target.value,
                          },
                        })
                      }
                      className="w-full px-3.5 py-2 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] bg-[#FCF9F5] dark:bg-[#130D1B] text-sm"
                    />
                  </div>
                )
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-[#E6DDF0] dark:border-[#2C203D] bg-white dark:bg-[#1C1427] p-6 space-y-4">
            <h2 className="font-editorial text-2xl font-semibold">
              SEO Metadata &amp; Google Integration
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Default Meta Title</label>
                <input
                  type="text"
                  value={settingsDraft.seo.defaultTitle}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      seo: { ...settingsDraft.seo, defaultTitle: e.target.value },
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] bg-[#FCF9F5] dark:bg-[#130D1B] text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold">
                  Google Analytics 4 ID (e.g., G-XXXXXXXXXX)
                </label>
                <input
                  type="text"
                  placeholder="G-XXXXXXXXXX"
                  value={settingsDraft.seo.googleAnalyticsId}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      seo: { ...settingsDraft.seo, googleAnalyticsId: e.target.value },
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] bg-[#FCF9F5] dark:bg-[#130D1B] text-sm"
                />
              </div>
              <div className="space-y-1.5 md:col-span-2">
                <label className="text-xs font-semibold">Default Meta Description</label>
                <textarea
                  rows={2}
                  value={settingsDraft.seo.defaultDescription}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      seo: { ...settingsDraft.seo, defaultDescription: e.target.value },
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] bg-[#FCF9F5] dark:bg-[#130D1B] text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold">
                  Google Search Console Verification Token
                </label>
                <input
                  type="text"
                  placeholder="Meta content token"
                  value={settingsDraft.seo.googleSearchConsoleToken}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      seo: { ...settingsDraft.seo, googleSearchConsoleToken: e.target.value },
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] bg-[#FCF9F5] dark:bg-[#130D1B] text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold">
                  Google AdSense Publisher ID (e.g., ca-pub-1234567890123456)
                </label>
                <input
                  type="text"
                  placeholder="ca-pub-..."
                  value={settingsDraft.seo.adsenseClientId}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      seo: { ...settingsDraft.seo, adsenseClientId: e.target.value },
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] bg-[#FCF9F5] dark:bg-[#130D1B] text-sm"
                />
              </div>
            </div>
            <button
              type="submit"
              className="px-6 py-3 rounded-xl bg-[#5B2A6E] hover:bg-[#491F59] text-white text-sm font-semibold"
            >
              Save Settings &amp; SEO
            </button>
          </div>
        </form>
      )}

      {/* TAB: SUBSCRIBERS */}
      {activeTab === 'subscribers' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-2xl font-semibold">
              Newsletter Subscribers ({subscribers.length})
            </h2>
            {subscribers.length > 0 && (
              <button
                type="button"
                onClick={handleExportSubscribersCsv}
                className="px-4 py-2 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] text-xs font-semibold"
              >
                Export CSV
              </button>
            )}
          </div>

          <div className="rounded-2xl border border-[#E6DDF0] dark:border-[#2C203D] bg-white dark:bg-[#1C1427] overflow-hidden">
            {loadingInbox ? (
              <p className="p-6 text-sm text-[#6E5C82]">Loading subscribers...</p>
            ) : subscribers.length === 0 ? (
              <p className="p-6 text-sm text-[#6E5C82]">No newsletter subscribers yet.</p>
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#EFE8F6] dark:border-[#2C203D] text-xs uppercase text-[#6E5C82]">
                  <tr>
                    <th className="py-3 px-4">Email</th>
                    <th className="py-3 px-4">Name</th>
                    <th className="py-3 px-4">Source</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F3ECF8] dark:divide-[#271C37]">
                  {subscribers.map((sub, i) => (
                    <tr key={sub.id || i}>
                      <td className="py-3 px-4 font-medium">{sub.email}</td>
                      <td className="py-3 px-4">{sub.name || '—'}</td>
                      <td className="py-3 px-4 text-xs capitalize">{sub.source}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* TAB: CONTACT MESSAGES */}
      {activeTab === 'messages' && (
        <div className="space-y-4">
          <h2 className="font-editorial text-2xl font-semibold">
            Contact Messages ({messages.length})
          </h2>
          {loadingInbox ? (
            <p className="text-sm text-[#6E5C82]">Loading messages...</p>
          ) : messages.length === 0 ? (
            <div className="rounded-2xl border border-[#E6DDF0] dark:border-[#2C203D] bg-white dark:bg-[#1C1427] p-6 text-sm text-[#6E5C82]">
              No contact inquiries yet.
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className="rounded-2xl border border-[#E6DDF0] dark:border-[#2C203D] bg-white dark:bg-[#1C1427] p-5 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-semibold text-sm">{msg.subject}</span>
                      <span className="text-xs text-[#6E5C82] ml-2">
                        from {msg.name} ({msg.email})
                      </span>
                    </div>
                    <select
                      value={msg.status}
                      onChange={async (e) => {
                        if (!msg.id) return;
                        const status = e.target.value as 'new' | 'read' | 'replied';
                        await updateMessageStatus(msg.id, status);
                        setMessages((prev) =>
                          prev.map((m) => (m.id === msg.id ? { ...m, status } : m))
                        );
                      }}
                      className="px-2.5 py-1 rounded-lg border border-[#DFD2EC] dark:border-[#34264A] bg-[#FCF9F5] dark:bg-[#130D1B] text-xs"
                    >
                      <option value="new">New</option>
                      <option value="read">Read</option>
                      <option value="replied">Replied</option>
                    </select>
                  </div>
                  <p className="text-sm text-[#4F4062] dark:text-[#CEC0DF] whitespace-pre-line">
                    {msg.message}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* POST EDITOR & PREVIEW MODAL */}
      {isPostModalOpen && editingPost && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-3xl rounded-3xl border border-[#E6DDF0] dark:border-[#2C203D] bg-white dark:bg-[#1C1427] p-6 sm:p-8 max-h-[92vh] overflow-y-auto space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#EFE8F6] dark:border-[#2C203D]">
              <h2 className="font-editorial text-2xl font-semibold">
                {editingPost.title ? `Edit: ${editingPost.title}` : 'Create New Shayari'}
              </h2>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setPreviewMode((p) => !p)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#DFD2EC] dark:border-[#34264A] text-xs font-semibold text-[#5B2A6E] dark:text-[#F082A9]"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{previewMode ? 'Back to Editor' : 'Preview'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsPostModalOpen(false)}
                  className="text-xs font-semibold text-[#6E5C82] hover:text-[#241731] dark:hover:text-white"
                >
                  Close
                </button>
              </div>
            </div>

            {previewMode ? (
              <div className="space-y-6 py-2">
                <div className="aspect-[16/9] max-h-64 rounded-2xl overflow-hidden">
                  <SafeImage
                    src={editingPost.featuredImage}
                    alt={editingPost.title || 'Preview'}
                  />
                </div>
                <div className="text-center space-y-4 px-4">
                  <div className="text-xs text-[#6E5C82] dark:text-[#B5A3CC]">
                    {editingPost.categoryName} · {editingPost.language} · {editingPost.publishedDate}
                  </div>
                  <h3 className="font-editorial text-3xl font-semibold">
                    {editingPost.title || 'Untitled Shayari'}
                  </h3>
                  <p className="font-editorial italic text-xl leading-relaxed whitespace-pre-line">
                    {editingPost.content || 'Your Shayari preview will appear here...'}
                  </p>
                  <p className="text-xs text-[#6E5C82]">— {editingPost.authorName}</p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="p-3.5 rounded-2xl bg-[#F8F3FC] dark:bg-[#231834] border border-[#E5D8F2] dark:border-[#34264A] flex flex-col sm:flex-row sm:items-center gap-2.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#5B2A6E] dark:text-[#F082A9] shrink-0">
                    <Sparkles className="w-4 h-4" />
                    <span>AI Assistant</span>
                  </div>
                  <input
                    type="text"
                    value={modalAiTopic}
                    onChange={(e) => setModalAiTopic(e.target.value)}
                    placeholder="Enter theme or leave blank to auto-compose for selected category..."
                    className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] bg-white dark:bg-[#130D1B] text-xs"
                  />
                  <button
                    type="button"
                    disabled={modalAiGenerating}
                    onClick={() => void handleQuickModalAiGenerate()}
                    className="px-4 py-2 rounded-xl bg-[#C84B78] hover:bg-[#B23E68] text-white text-xs font-semibold shrink-0 disabled:opacity-60"
                  >
                    {modalAiGenerating ? 'Generating...' : 'Generate with AI'}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Title *</label>
                    <input
                      type="text"
                      required
                      value={editingPost.title}
                      onChange={(e) => setEditingPost({ ...editingPost, title: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] bg-[#FCF9F5] dark:bg-[#130D1B] text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">SEO URL Slug</label>
                    <input
                      type="text"
                      placeholder="auto-generated-from-title"
                      value={editingPost.slug}
                      onChange={(e) =>
                        setEditingPost({ ...editingPost, slug: slugify(e.target.value) })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] bg-[#FCF9F5] dark:bg-[#130D1B] text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Category</label>
                    <select
                      value={editingPost.categorySlug}
                      onChange={(e) => {
                        const cat = categories.find((c) => c.slug === e.target.value);
                        setEditingPost({
                          ...editingPost,
                          categorySlug: e.target.value,
                          categoryName: cat?.name ?? e.target.value,
                        });
                      }}
                      className="w-full px-3 py-2.5 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] bg-[#FCF9F5] dark:bg-[#130D1B] text-xs"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.slug}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Language</label>
                    <select
                      value={editingPost.language}
                      onChange={(e) =>
                        setEditingPost({
                          ...editingPost,
                          language: e.target.value as LanguageOption,
                        })
                      }
                      className="w-full px-3 py-2.5 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] bg-[#FCF9F5] dark:bg-[#130D1B] text-xs"
                    >
                      <option value="Assamese">Assamese</option>
                      <option value="Hindi">Hindi</option>
                      <option value="English">English</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Format</label>
                    <select
                      value={editingPost.contentType}
                      onChange={(e) =>
                        setEditingPost({
                          ...editingPost,
                          contentType: e.target.value as ContentTypeOption,
                        })
                      }
                      className="w-full px-3 py-2.5 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] bg-[#FCF9F5] dark:bg-[#130D1B] text-xs"
                    >
                      <option value="Shayari">Shayari</option>
                      <option value="Poetry">Poetry</option>
                      <option value="Quote">Quote</option>
                      <option value="Wishes">Wishes</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Author</label>
                    <select
                      value={editingPost.authorId}
                      onChange={(e) => {
                        const a = authors.find((au) => au.id === e.target.value);
                        setEditingPost({
                          ...editingPost,
                          authorId: e.target.value,
                          authorName: a?.name ?? 'Tomar Anubhav',
                        });
                      }}
                      className="w-full px-3 py-2.5 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] bg-[#FCF9F5] dark:bg-[#130D1B] text-xs"
                    >
                      {authors.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold">Shayari / Poetry Content *</label>
                  <textarea
                    rows={5}
                    required
                    value={editingPost.content}
                    onChange={(e) => setEditingPost({ ...editingPost, content: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] bg-[#FCF9F5] dark:bg-[#130D1B] text-sm"
                  />
                </div>

                {/* Featured Image & Thumbnail Uploads */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold">Featured Image</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        required
                        value={editingPost.featuredImage}
                        onChange={(e) =>
                          setEditingPost({ ...editingPost, featuredImage: e.target.value })
                        }
                        className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] bg-[#FCF9F5] dark:bg-[#130D1B] text-xs"
                      />
                      <label className="px-3 py-2 rounded-xl bg-[#F3ECF8] dark:bg-[#2A1E3B] text-[#5B2A6E] dark:text-[#F082A9] text-xs font-semibold cursor-pointer inline-flex items-center gap-1 shrink-0">
                        <ImagePlus className="w-3.5 h-3.5" />
                        <span>{uploadingImage ? '...' : 'Upload'}</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) {
                              void handleImageFileUpload(f, (url) =>
                                setEditingPost((curr) =>
                                  curr ? { ...curr, featuredImage: url } : null
                                )
                              );
                            }
                          }}
                        />
                      </label>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold">Card Thumbnail Image</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={editingPost.thumbnailImage ?? ''}
                        onChange={(e) =>
                          setEditingPost({ ...editingPost, thumbnailImage: e.target.value })
                        }
                        className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] bg-[#FCF9F5] dark:bg-[#130D1B] text-xs"
                      />
                      <label className="px-3 py-2 rounded-xl bg-[#F3ECF8] dark:bg-[#2A1E3B] text-[#5B2A6E] dark:text-[#F082A9] text-xs font-semibold cursor-pointer inline-flex items-center gap-1 shrink-0">
                        <ImagePlus className="w-3.5 h-3.5" />
                        <span>{uploadingImage ? '...' : 'Upload'}</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) {
                              void handleImageFileUpload(f, (url) =>
                                setEditingPost((curr) =>
                                  curr ? { ...curr, thumbnailImage: url } : null
                                )
                              );
                            }
                          }}
                        />
                      </label>
                    </div>
                  </div>
                </div>

                {/* Tags, SEO Title, Meta Description */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Tags (comma separated)</label>
                    <input
                      type="text"
                      placeholder="love, assamese, moonlight"
                      value={postTagsText}
                      onChange={(e) => setPostTagsText(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] bg-[#FCF9F5] dark:bg-[#130D1B] text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">SEO Title (optional)</label>
                    <input
                      type="text"
                      value={editingPost.metaTitle ?? ''}
                      onChange={(e) =>
                        setEditingPost({ ...editingPost, metaTitle: e.target.value })
                      }
                      className="w-full px-3.5 py-2 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] bg-[#FCF9F5] dark:bg-[#130D1B] text-xs"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold">SEO Meta Description (optional)</label>
                  <input
                    type="text"
                    value={editingPost.metaDescription ?? ''}
                    onChange={(e) =>
                      setEditingPost({ ...editingPost, metaDescription: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] bg-[#FCF9F5] dark:bg-[#130D1B] text-xs"
                  />
                </div>

                {/* Schedule Date/Time & Homepage Featured */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center pt-1">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Schedule Date &amp; Time (for Scheduled Publish)</label>
                    <input
                      type="datetime-local"
                      value={scheduledDatetimeLocal}
                      onChange={(e) => setScheduledDatetimeLocal(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] bg-[#FCF9F5] dark:bg-[#130D1B] text-xs"
                    />
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer pt-4">
                    <input
                      type="checkbox"
                      checked={editingPost.featured}
                      onChange={(e) =>
                        setEditingPost({ ...editingPost, featured: e.target.checked })
                      }
                    />
                    <span>Feature on Homepage Center Card</span>
                  </label>
                </div>
              </div>
            )}

            {/* Action Buttons: Draft, Schedule, Publish Now */}
            <div className="pt-4 border-t border-[#EFE8F6] dark:border-[#2C203D] flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setIsPostModalOpen(false)}
                className="px-4 py-2.5 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] text-xs font-semibold"
              >
                Cancel
              </button>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => void handleSavePostWithStatus('draft')}
                  className="px-4 py-2.5 rounded-xl border border-[#DFD2EC] dark:border-[#34264A] bg-[#F8F4FC] dark:bg-[#231834] text-xs font-semibold text-[#5B2A6E] dark:text-[#D9B8F0]"
                >
                  Save as Draft
                </button>
                <button
                  type="button"
                  onClick={() => void handleSavePostWithStatus('scheduled')}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7A3EB1] hover:bg-[#652F96] text-white text-xs font-semibold"
                >
                  <CalendarClock className="w-3.5 h-3.5" />
                  <span>Schedule Publication</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleSavePostWithStatus('published')}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#C84B78] hover:bg-[#B23E68] text-white text-xs font-semibold"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Publish Now</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
