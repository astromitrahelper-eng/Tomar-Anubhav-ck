import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  PRIMARY_ADMIN_EMAIL,
} from '../firebase';
import {
  INITIAL_AUTHORS,
  INITIAL_CATEGORIES,
  INITIAL_SETTINGS,
  INITIAL_SHAYARIS,
} from '../data/seedData';
import {
  Author,
  Category,
  ContactMessage,
  ScheduledPost,
  Shayari,
  SiteSettings,
  Subscriber,
} from '../types';

export type ThemeMode = 'light' | 'dark';

interface ToastState {
  id: number;
  message: string;
  tone: 'success' | 'error' | 'info';
}

interface AppContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  resetAdminPassword: (email: string) => Promise<void>;
  signOutUser: () => Promise<void>;
  shayaris: Shayari[];
  scheduledPosts: ScheduledPost[];
  categories: Category[];
  authors: Author[];
  settings: SiteSettings;
  usingFallbackData: boolean;
  loadingData: boolean;
  refreshData: () => Promise<void>;
  bookmarkedIds: string[];
  toggleBookmark: (shayariId: string) => Promise<void>;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  showToast: (message: string, tone?: 'success' | 'error' | 'info') => void;
  subscribeNewsletter: (email: string, name: string, source: string) => Promise<void>;
  submitContactMessage: (payload: {
    name: string;
    email: string;
    subject: string;
    message: string;
  }) => Promise<void>;
  seedInitialDatabase: () => Promise<void>;
  saveShayari: (
    shayari: Omit<Shayari, 'createdAt' | 'updatedAt'> & { scheduledAtIso?: string }
  ) => Promise<void>;
  deleteShayari: (id: string) => Promise<void>;
  saveCategory: (cat: Omit<Category, 'createdAt' | 'updatedAt'>) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  saveAuthor: (author: Omit<Author, 'createdAt' | 'updatedAt'>) => Promise<void>;
  deleteAuthor: (id: string) => Promise<void>;
  saveSiteSettings: (next: Omit<SiteSettings, 'updatedBy' | 'updatedAt'>) => Promise<void>;
  fetchAdminSubscribers: () => Promise<Subscriber[]>;
  fetchAdminMessages: () => Promise<ContactMessage[]>;
  updateMessageStatus: (id: string, status: 'new' | 'read' | 'replied') => Promise<void>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const BOOKMARKS_KEY = 'tomar_anubhav_bookmarks';
const THEME_KEY = 'tomar_anubhav_theme';

function sanitizeId(input: string): string {
  return input.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 120) || `item-${Date.now()}`;
}

export function isShayariPubliclyVisible(s: Shayari): boolean {
  if (s.published) return true;
  if (s.status === 'scheduled' && s.scheduledAt) {
    const ms =
      s.scheduledAt instanceof Timestamp
        ? s.scheduledAt.toMillis()
        : typeof (s.scheduledAt as { toMillis?: () => number }).toMillis === 'function'
          ? (s.scheduledAt as { toMillis: () => number }).toMillis()
          : typeof s.scheduledAt === 'string'
            ? Date.parse(s.scheduledAt)
            : Number.POSITIVE_INFINITY;
    return ms <= Date.now();
  }
  return false;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // ignore
    }
    return 'light';
  });

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  const [shayaris, setShayaris] = useState<Shayari[]>(INITIAL_SHAYARIS);
  const [scheduledPosts, setScheduledPosts] = useState<ScheduledPost[]>([]);
  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [authors, setAuthors] = useState<Author[]>(INITIAL_AUTHORS);
  const [settings, setSettings] = useState<SiteSettings>(INITIAL_SETTINGS);
  const [usingFallbackData, setUsingFallbackData] = useState(true);
  const [loadingData, setLoadingData] = useState(true);

  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(BOOKMARKS_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
    } catch {
      return [];
    }
  });

  const [searchOpen, setSearchOpen] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = useCallback(
    (message: string, tone: 'success' | 'error' | 'info' = 'success') => {
      const id = Date.now();
      setToast({ id, message, tone });
      window.setTimeout(() => {
        setToast((curr) => (curr?.id === id ? null : curr));
      }, 3400);
    },
    []
  );

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser && nextUser.emailVerified) {
        if (nextUser.email === PRIMARY_ADMIN_EMAIL) {
          setIsAdmin(true);
        } else {
          try {
            const adminSnap = await getDoc(doc(db, 'admins', nextUser.uid));
            setIsAdmin(adminSnap.exists());
          } catch {
            setIsAdmin(false);
          }
        }
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const refreshData = useCallback(async () => {
    setLoadingData(true);
    try {
      const dueScheduledQuery = query(
        collection(db, 'shayaris'),
        where('status', '==', 'scheduled'),
        where('scheduledAt', '<=', Timestamp.now()),
        limit(40)
      );

      const shayariQueries = isAdmin
        ? [getDocs(query(collection(db, 'shayaris'), orderBy('publishedDate', 'desc'), limit(100)))]
        : [
            getDocs(query(collection(db, 'shayaris'), where('published', '==', true), limit(100))),
            getDocs(dueScheduledQuery).catch(() => null),
          ];

      const [shayariSnaps, catSnap, authorSnap, settingsSnap, schedSnap] = await Promise.all([
        Promise.all(shayariQueries),
        getDocs(query(collection(db, 'categories'), orderBy('sortOrder', 'asc'), limit(50))),
        getDocs(query(collection(db, 'authors'), limit(50))),
        getDoc(doc(db, 'siteSettings', 'public')),
        isAdmin
          ? getDocs(query(collection(db, 'scheduledPosts'), orderBy('scheduledFor', 'asc'), limit(50))).catch(
              () => null
            )
          : Promise.resolve(null),
      ]);

      const mapById = new Map<string, Shayari>();
      for (const snap of shayariSnaps) {
        if (!snap) continue;
        for (const d of snap.docs) {
          const item = d.data() as Shayari;
          mapById.set(item.id, item);
        }
      }

      const fetchedShayaris = Array.from(mapById.values());
      const fetchedCategories = catSnap.docs.map((d) => d.data() as Category);
      const fetchedAuthors = authorSnap.docs.map((d) => d.data() as Author);

      if (fetchedShayaris.length > 0 || fetchedCategories.length > 0) {
        setUsingFallbackData(false);
        const sortedShayaris = [...fetchedShayaris].sort((a, b) =>
          b.publishedDate.localeCompare(a.publishedDate)
        );
        setShayaris(sortedShayaris);
        if (fetchedCategories.length > 0) setCategories(fetchedCategories);
        if (fetchedAuthors.length > 0) setAuthors(fetchedAuthors);
      } else {
        setUsingFallbackData(true);
        setShayaris(INITIAL_SHAYARIS);
        setCategories(INITIAL_CATEGORIES);
        setAuthors(INITIAL_AUTHORS);
      }

      if (schedSnap) {
        setScheduledPosts(schedSnap.docs.map((d) => d.data() as ScheduledPost));
      } else {
        setScheduledPosts([]);
      }

      if (settingsSnap.exists()) {
        setSettings(settingsSnap.data() as SiteSettings);
      } else {
        setSettings(INITIAL_SETTINGS);
      }
    } catch (error) {
      console.error('Failed loading Firestore content:', error);
    } finally {
      setLoadingData(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (authReady) {
      void refreshData();
    }
  }, [authReady, refreshData]);

  // Sync user bookmarks when signed in
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) return;
    let active = true;
    const loadBookmarks = async () => {
      try {
        const snap = await getDocs(query(collection(db, 'users', user.uid, 'bookmarks'), limit(100)));
        if (!active) return;
        const remoteIds = snap.docs.map((d) => d.id);
        setBookmarkedIds((prev) => {
          const merged = Array.from(new Set([...prev, ...remoteIds]));
          try {
            localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(merged));
          } catch {
            // ignore
          }
          return merged;
        });
      } catch {
        // ignore
      }
    };
    void loadBookmarks();
    return () => {
      active = false;
    };
  }, [authReady, user]);

  // Inject optional real Google Analytics / Search Console / AdSense tags when configured by Admin
  useEffect(() => {
    const token = settings.seo.googleSearchConsoleToken?.trim();
    let metaTag = document.querySelector<HTMLMetaElement>('meta[name="google-site-verification"]');
    if (token) {
      if (!metaTag) {
        metaTag = document.createElement('meta');
        metaTag.name = 'google-site-verification';
        document.head.appendChild(metaTag);
      }
      metaTag.content = token;
    } else if (metaTag) {
      metaTag.remove();
    }

    const gaId = settings.seo.googleAnalyticsId?.trim();
    const existingGa = document.getElementById('tomar-anubhav-ga-script');
    if (gaId && /^G-[A-Z0-9]+$/i.test(gaId) && !existingGa) {
      const s = document.createElement('script');
      s.id = 'tomar-anubhav-ga-script';
      s.async = true;
      s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
      document.head.appendChild(s);

      const inline = document.createElement('script');
      inline.id = 'tomar-anubhav-ga-inline';
      inline.textContent = `window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${gaId}');`;
      document.head.appendChild(inline);
    }

    const adsenseId = settings.seo.adsenseClientId?.trim();
    const existingAd = document.getElementById('tomar-anubhav-adsense-script');
    if (adsenseId && /^ca-pub-\d+$/i.test(adsenseId) && !existingAd) {
      const adScript = document.createElement('script');
      adScript.id = 'tomar-anubhav-adsense-script';
      adScript.async = true;
      adScript.crossOrigin = 'anonymous';
      adScript.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(
        adsenseId
      )}`;
      document.head.appendChild(adScript);
    }
  }, [settings.seo.adsenseClientId, settings.seo.googleAnalyticsId, settings.seo.googleSearchConsoleToken]);

  const signInWithGoogle = useCallback(async () => {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    await signInWithPopup(auth, provider);
  }, []);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email.trim(), password);
  }, []);

  const resetAdminPassword = useCallback(async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  }, []);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
    setIsAdmin(false);
    showToast('Signed out safely.', 'info');
  }, [showToast]);

  const toggleBookmark = useCallback(
    async (shayariId: string) => {
      const exists = bookmarkedIds.includes(shayariId);
      const next = exists
        ? bookmarkedIds.filter((id) => id !== shayariId)
        : [shayariId, ...bookmarkedIds];
      setBookmarkedIds(next);
      try {
        localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }

      if (user && user.emailVerified) {
        const ref = doc(db, 'users', user.uid, 'bookmarks', sanitizeId(shayariId));
        try {
          if (exists) {
            await deleteDoc(ref);
          } else {
            await setDoc(ref, {
              shayariId: sanitizeId(shayariId),
              createdAt: serverTimestamp(),
            });
          }
        } catch (err) {
          handleFirestoreError(err, exists ? OperationType.DELETE : OperationType.CREATE, ref.path);
        }
      }

      showToast(
        exists ? 'Removed from your saved verses.' : 'Saved to your personal collection.',
        'success'
      );
    },
    [bookmarkedIds, showToast, user]
  );

  const subscribeNewsletter = useCallback(
    async (email: string, name: string, source: string) => {
      const cleanEmail = email.trim().toLowerCase();
      const subId = sanitizeId(`sub-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`);
      const ref = doc(db, 'subscribers', subId);
      try {
        await setDoc(ref, {
          email: cleanEmail.slice(0, 180),
          name: name.trim().slice(0, 120),
          source: source.trim().slice(0, 60) || 'website',
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, ref.path);
      }
    },
    []
  );

  const submitContactMessage = useCallback(
    async (payload: { name: string; email: string; subject: string; message: string }) => {
      const msgId = sanitizeId(`msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`);
      const ref = doc(db, 'contactMessages', msgId);
      try {
        await setDoc(ref, {
          name: payload.name.trim().slice(0, 120),
          email: payload.email.trim().toLowerCase().slice(0, 180),
          subject: payload.subject.trim().slice(0, 180),
          message: payload.message.trim().slice(0, 2500),
          status: 'new',
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, ref.path);
      }
    },
    []
  );

  const seedInitialDatabase = useCallback(async () => {
    if (!user || !isAdmin) throw new Error('Admin login required.');
    const batch = writeBatch(db);
    const now = serverTimestamp();

    for (const cat of INITIAL_CATEGORIES) {
      batch.set(doc(db, 'categories', cat.id), {
        id: cat.id,
        slug: cat.slug,
        name: cat.name,
        localName: cat.localName ?? '',
        description: cat.description,
        coverImage: cat.coverImage,
        sortOrder: cat.sortOrder,
        createdAt: now,
        updatedAt: now,
      });
    }

    for (const author of INITIAL_AUTHORS) {
      batch.set(doc(db, 'authors', author.id), {
        id: author.id,
        name: author.name,
        penName: author.penName ?? '',
        bio: author.bio,
        avatar: author.avatar ?? '',
        createdAt: now,
        updatedAt: now,
      });
    }

    for (const item of INITIAL_SHAYARIS) {
      batch.set(doc(db, 'shayaris', item.id), {
        ...item,
        status: 'published',
        thumbnailImage: item.featuredImage,
        tags: [item.categoryName, item.language],
        scheduledAt: null,
        createdBy: user.uid,
        createdAt: now,
        updatedAt: now,
      });
    }

    batch.set(doc(db, 'siteSettings', 'public'), {
      siteName: INITIAL_SETTINGS.siteName,
      tagline: INITIAL_SETTINGS.tagline,
      dailyQuoteText: INITIAL_SETTINGS.dailyQuoteText,
      dailyQuoteAuthor: INITIAL_SETTINGS.dailyQuoteAuthor,
      socialLinks: INITIAL_SETTINGS.socialLinks,
      seo: INITIAL_SETTINGS.seo,
      updatedBy: user.uid,
      updatedAt: now,
    });

    try {
      await batch.commit();
      await refreshData();
      showToast('Cloud library initialized in Firestore!', 'success');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'batch-seed');
    }
  }, [isAdmin, refreshData, showToast, user]);

  const saveShayari = useCallback(
    async (shayari: Omit<Shayari, 'createdAt' | 'updatedAt'> & { scheduledAtIso?: string }) => {
      if (!user || !isAdmin) throw new Error('Admin authentication required.');
      const id = sanitizeId(shayari.id);
      const ref = doc(db, 'shayaris', id);
      const slug = shayari.slug
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 160);

      const status = shayari.status ?? (shayari.published ? 'published' : 'draft');
      const isPublished = status === 'published';

      let scheduledTimestamp: Timestamp | null = null;
      if (status === 'scheduled' && shayari.scheduledAtIso) {
        const parsedMs = Date.parse(shayari.scheduledAtIso);
        if (!Number.isNaN(parsedMs)) {
          scheduledTimestamp = Timestamp.fromMillis(parsedMs);
        }
      }

      const cleanTags = (shayari.tags ?? [])
        .map((t) => t.trim().slice(0, 40))
        .filter(Boolean)
        .slice(0, 10);

      const baseData = {
        id,
        slug: slug || id.toLowerCase(),
        title: shayari.title.trim().slice(0, 180),
        content: shayari.content.trim().slice(0, 5000),
        excerpt: shayari.excerpt.trim().slice(0, 320),
        language: shayari.language,
        contentType: shayari.contentType,
        categorySlug: shayari.categorySlug.trim().slice(0, 80),
        categoryName: shayari.categoryName.trim().slice(0, 80),
        authorId: sanitizeId(shayari.authorId),
        authorName: shayari.authorName.trim().slice(0, 120),
        featuredImage: shayari.featuredImage.trim().slice(0, 1000),
        thumbnailImage: (shayari.thumbnailImage || shayari.featuredImage).trim().slice(0, 1000),
        tags: cleanTags,
        metaTitle: (shayari.metaTitle ?? '').trim().slice(0, 180),
        metaDescription: (shayari.metaDescription ?? '').trim().slice(0, 320),
        featured: Boolean(shayari.featured),
        dailyFeatured: Boolean(shayari.dailyFeatured),
        views: Math.max(0, Number(shayari.views) || 0),
        likes: Math.max(0, Number(shayari.likes) || 0),
        status,
        published: isPublished,
        publishedDate: shayari.publishedDate,
        scheduledAt: scheduledTimestamp,
      };

      try {
        const existingSnap = await getDoc(ref);
        if (!existingSnap.exists()) {
          await setDoc(ref, {
            ...baseData,
            createdBy: user.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          const { id: _ignoreId, ...updateFields } = baseData;
          await updateDoc(ref, {
            ...updateFields,
            updatedAt: serverTimestamp(),
          });
        }

        // Sync scheduledPosts collection & Express server schedule queue
        const schedRef = doc(db, 'scheduledPosts', `sched-${id}`);
        if (status === 'scheduled' && scheduledTimestamp && shayari.scheduledAtIso) {
          const schedSnap = await getDoc(schedRef);
          if (!schedSnap.exists()) {
            await setDoc(schedRef, {
              id: `sched-${id}`,
              shayariId: id,
              title: baseData.title,
              scheduledFor: scheduledTimestamp,
              status: 'pending',
              createdBy: user.uid,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          } else {
            await updateDoc(schedRef, {
              title: baseData.title,
              scheduledFor: scheduledTimestamp,
              status: 'pending',
              updatedAt: serverTimestamp(),
            });
          }

          try {
            const idToken = await user.getIdToken();
            await fetch('/api/schedule', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${idToken}`,
              },
              body: JSON.stringify({
                shayariId: id,
                title: baseData.title,
                scheduledAtIso: shayari.scheduledAtIso,
                status: 'pending',
              }),
            });
          } catch {
            // Firestore server-time rule still enforces schedule
          }
        }

        await refreshData();
        showToast(
          status === 'scheduled'
            ? 'Post scheduled for automatic publication.'
            : status === 'draft'
              ? 'Draft saved.'
              : 'Shayari published!',
          'success'
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, ref.path);
      }
    },
    [isAdmin, refreshData, showToast, user]
  );

  const deleteShayari = useCallback(
    async (id: string) => {
      if (!user || !isAdmin) throw new Error('Admin authentication required.');
      const cleanId = sanitizeId(id);
      const ref = doc(db, 'shayaris', cleanId);
      try {
        await deleteDoc(ref);
        await deleteDoc(doc(db, 'scheduledPosts', `sched-${cleanId}`)).catch(() => {});
        await refreshData();
        showToast('Post deleted.', 'info');
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, ref.path);
      }
    },
    [isAdmin, refreshData, showToast, user]
  );

  const saveCategory = useCallback(
    async (cat: Omit<Category, 'createdAt' | 'updatedAt'>) => {
      if (!user || !isAdmin) throw new Error('Admin authentication required.');
      const slug = cat.slug
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 80);
      const id = slug || sanitizeId(cat.id).toLowerCase();
      const ref = doc(db, 'categories', id);

      const base = {
        id,
        slug: id,
        name: cat.name.trim().slice(0, 80),
        localName: (cat.localName ?? '').trim().slice(0, 100),
        description: cat.description.trim().slice(0, 300),
        coverImage: cat.coverImage.trim().slice(0, 1000),
        sortOrder: Math.min(1000, Math.max(0, Number(cat.sortOrder) || 1)),
      };

      try {
        const snap = await getDoc(ref);
        if (!snap.exists()) {
          await setDoc(ref, {
            ...base,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          const { id: _id, ...updates } = base;
          await updateDoc(ref, {
            ...updates,
            updatedAt: serverTimestamp(),
          });
        }
        await refreshData();
        showToast('Category saved.', 'success');
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, ref.path);
      }
    },
    [isAdmin, refreshData, showToast, user]
  );

  const deleteCategory = useCallback(
    async (id: string) => {
      if (!user || !isAdmin) throw new Error('Admin authentication required.');
      const ref = doc(db, 'categories', id);
      try {
        await deleteDoc(ref);
        await refreshData();
        showToast('Category removed.', 'info');
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, ref.path);
      }
    },
    [isAdmin, refreshData, showToast, user]
  );

  const saveAuthor = useCallback(
    async (author: Omit<Author, 'createdAt' | 'updatedAt'>) => {
      if (!user || !isAdmin) throw new Error('Admin authentication required.');
      const id = sanitizeId(author.id);
      const ref = doc(db, 'authors', id);
      const base = {
        id,
        name: author.name.trim().slice(0, 120),
        penName: (author.penName ?? '').trim().slice(0, 120),
        bio: author.bio.trim().slice(0, 600),
        avatar: (author.avatar ?? '').trim().slice(0, 1000),
      };

      try {
        const snap = await getDoc(ref);
        if (!snap.exists()) {
          await setDoc(ref, {
            ...base,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          const { id: _id, ...updates } = base;
          await updateDoc(ref, {
            ...updates,
            updatedAt: serverTimestamp(),
          });
        }
        await refreshData();
        showToast('Author saved.', 'success');
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, ref.path);
      }
    },
    [isAdmin, refreshData, showToast, user]
  );

  const deleteAuthor = useCallback(
    async (id: string) => {
      if (!user || !isAdmin) throw new Error('Admin authentication required.');
      const ref = doc(db, 'authors', sanitizeId(id));
      try {
        await deleteDoc(ref);
        await refreshData();
        showToast('Author removed.', 'info');
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, ref.path);
      }
    },
    [isAdmin, refreshData, showToast, user]
  );

  const saveSiteSettings = useCallback(
    async (next: Omit<SiteSettings, 'updatedBy' | 'updatedAt'>) => {
      if (!user || !isAdmin) throw new Error('Admin authentication required.');
      const ref = doc(db, 'siteSettings', 'public');
      try {
        await setDoc(ref, {
          siteName: next.siteName.trim().slice(0, 120),
          tagline: next.tagline.trim().slice(0, 200),
          dailyQuoteText: next.dailyQuoteText.trim().slice(0, 1000),
          dailyQuoteAuthor: next.dailyQuoteAuthor.trim().slice(0, 120),
          socialLinks: {
            whatsapp: (next.socialLinks.whatsapp ?? '').trim().slice(0, 500),
            facebook: (next.socialLinks.facebook ?? '').trim().slice(0, 500),
            instagram: (next.socialLinks.instagram ?? '').trim().slice(0, 500),
            telegram: (next.socialLinks.telegram ?? '').trim().slice(0, 500),
            youtube: (next.socialLinks.youtube ?? '').trim().slice(0, 500),
            x: (next.socialLinks.x ?? '').trim().slice(0, 500),
          },
          seo: {
            defaultTitle: (next.seo.defaultTitle ?? '').trim().slice(0, 180),
            defaultDescription: (next.seo.defaultDescription ?? '').trim().slice(0, 320),
            ogImage: (next.seo.ogImage ?? '').trim().slice(0, 1000),
            googleAnalyticsId: (next.seo.googleAnalyticsId ?? '').trim().slice(0, 120),
            googleSearchConsoleToken: (next.seo.googleSearchConsoleToken ?? '').trim().slice(0, 200),
            adsenseClientId: (next.seo.adsenseClientId ?? '').trim().slice(0, 120),
          },
          updatedBy: user.uid,
          updatedAt: serverTimestamp(),
        });
        await refreshData();
        showToast('Site settings, social links & SEO metadata updated.', 'success');
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, ref.path);
      }
    },
    [isAdmin, refreshData, showToast, user]
  );

  const fetchAdminSubscribers = useCallback(async () => {
    if (!user || !isAdmin) return [];
    const path = 'subscribers';
    try {
      const snap = await getDocs(
        query(collection(db, path), orderBy('createdAt', 'desc'), limit(200))
      );
      return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Subscriber) }));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, path);
    }
  }, [isAdmin, user]);

  const fetchAdminMessages = useCallback(async () => {
    if (!user || !isAdmin) return [];
    const path = 'contactMessages';
    try {
      const snap = await getDocs(
        query(collection(db, path), orderBy('createdAt', 'desc'), limit(100))
      );
      return snap.docs.map((d) => ({ id: d.id, ...(d.data() as ContactMessage) }));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, path);
    }
  }, [isAdmin, user]);

  const updateMessageStatus = useCallback(
    async (id: string, status: 'new' | 'read' | 'replied') => {
      if (!user || !isAdmin) return;
      const ref = doc(db, 'contactMessages', id);
      try {
        await updateDoc(ref, { status });
        showToast('Message status updated.', 'success');
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, ref.path);
      }
    },
    [isAdmin, showToast, user]
  );

  const value = useMemo<AppContextValue>(
    () => ({
      theme,
      toggleTheme,
      user,
      authReady,
      isAdmin,
      signInWithGoogle,
      signInWithEmail,
      resetAdminPassword,
      signOutUser,
      shayaris,
      scheduledPosts,
      categories,
      authors,
      settings,
      usingFallbackData,
      loadingData,
      refreshData,
      bookmarkedIds,
      toggleBookmark,
      searchOpen,
      setSearchOpen,
      showToast,
      subscribeNewsletter,
      submitContactMessage,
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
    }),
    [
      theme,
      toggleTheme,
      user,
      authReady,
      isAdmin,
      signInWithGoogle,
      signInWithEmail,
      resetAdminPassword,
      signOutUser,
      shayaris,
      scheduledPosts,
      categories,
      authors,
      settings,
      usingFallbackData,
      loadingData,
      refreshData,
      bookmarkedIds,
      toggleBookmark,
      searchOpen,
      showToast,
      subscribeNewsletter,
      submitContactMessage,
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
    ]
  );

  return (
    <AppContext.Provider value={value}>
      {children}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-xl shadow-lg border text-sm font-medium transition-all bg-white dark:bg-[#1C1427] text-[#241731] dark:text-[#F7F1FA] border-[#E4DCEB] dark:border-[#392B4D]"
        >
          {toast.message}
        </div>
      )}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
