import express from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'chandanmsipb@gmail.com').trim().toLowerCase();
const app = express();
app.set('trust proxy', 1);

const UPLOADS_DIR = path.resolve(process.cwd(), 'public', 'uploads');
const DATA_DIR = path.resolve(process.cwd(), '.data');
const SCHEDULE_FILE = path.join(DATA_DIR, 'scheduled_jobs.json');

fs.mkdirSync(UPLOADS_DIR, { recursive: true });
fs.mkdirSync(DATA_DIR, { recursive: true });

interface ServerScheduledJob {
  id: string;
  shayariId: string;
  title: string;
  scheduledAtIso: string;
  status: 'pending' | 'published' | 'cancelled';
  publishedAtIso?: string;
}

function readScheduledJobs(): ServerScheduledJob[] {
  try {
    if (!fs.existsSync(SCHEDULE_FILE)) return [];
    const raw = fs.readFileSync(SCHEDULE_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ServerScheduledJob[]) : [];
  } catch {
    return [];
  }
}

function writeScheduledJobs(jobs: ServerScheduledJob[]): void {
  fs.writeFileSync(SCHEDULE_FILE, JSON.stringify(jobs, null, 2), 'utf-8');
}

// Server-side scheduler interval checking due scheduled posts every 30s
function processDueScheduledJobs(): void {
  const jobs = readScheduledJobs();
  const now = Date.now();
  let changed = false;
  const updated = jobs.map((job) => {
    if (job.status === 'pending' && Date.parse(job.scheduledAtIso) <= now) {
      changed = true;
      return {
        ...job,
        status: 'published' as const,
        publishedAtIso: new Date().toISOString(),
      };
    }
    return job;
  });
  if (changed) {
    writeScheduledJobs(updated);
  }
}

setInterval(processDueScheduledJobs, 30_000);

const STATIC_ROUTES = [
  '/',
  '/shayari',
  '/poetry',
  '/quotes',
  '/category/love-shayari',
  '/category/sad-shayari',
  '/category/romantic-shayari',
  '/category/friendship-shayari',
  '/category/life-shayari',
  '/category/motivational-quotes',
  '/category/assamese-shayari',
  '/category/hindi-shayari',
  '/category/english-poetry',
  '/category/birthday-wishes',
  '/category/anniversary-wishes',
  '/search',
  '/about',
  '/contact',
  '/privacy-policy',
  '/terms-and-conditions',
  '/disclaimer',
  '/copyright-policy',
  '/sitemap',
];

const SEED_SLUGS = [
  'monor-anubhav-assamese-love',
  'ratir-jonak-tumi',
  'xomoyor-xote-kotha',
  'bondhuttor-xunali-din',
  'jibonor-notun-puwa',
  'khamosh-mohabbat-ki-dastan',
  'baarish-aur-tumhari-yaad',
  'muskurahat-ek-ehsaas',
  'waqt-ka-safar-aur-hausla',
  'whispers-beneath-lavender-skies',
  'where-broken-light-enters',
  'letters-written-in-rain',
  'birthday-blessing-dawn',
  'anniversary-promise-eternal',
  'luitor-paror-sandhiya',
  'tumi-ahile-phulile-phul',
  'chandni-raat-ka-sukoon',
  'courage-to-begin-again',
];

function getBaseUrl(req: express.Request): string {
  if (process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL') {
    return process.env.APP_URL.replace(/\/+$/, '');
  }
  const proto = req.headers['x-forwarded-proto'] || req.protocol || 'https';
  const host = req.headers['x-forwarded-host'] || req.headers.host || 'localhost:3000';
  return `${proto}://${host}`;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

app.use(express.json({ limit: '3mb' }));

// Serve uploaded featured images safely
app.use('/uploads', express.static(UPLOADS_DIR, { maxAge: '7d', index: false }));

// Robots.txt
app.get('/robots.txt', (req, res) => {
  const baseUrl = getBaseUrl(req);
  res.type('text/plain').send(
    `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${baseUrl}/sitemap.xml\n`
  );
});

// Dynamic XML Sitemap
app.get('/sitemap.xml', (req, res) => {
  const baseUrl = getBaseUrl(req);
  const today = new Date().toISOString().slice(0, 10);
  const urls = [
    ...STATIC_ROUTES.map((route) => ({
      loc: `${baseUrl}${route}`,
      priority: route === '/' ? '1.0' : '0.8',
    })),
    ...SEED_SLUGS.map((slug) => ({
      loc: `${baseUrl}/shayari/${slug}`,
      priority: '0.7',
    })),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${escapeXml(u.loc)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;

  res.type('application/xml').send(xml);
});

// Verify Firebase ID token via Identity Toolkit lookup and enforce Admin email
async function verifyFirebaseUser(authHeader: string | undefined): Promise<{ email: string; emailVerified: boolean } | null> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const idToken = authHeader.slice(7).trim();
  if (!idToken || idToken.length > 4096) return null;

  const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
  if (!fs.existsSync(configPath)) return null;
  const config = JSON.parse(fs.readFileSync(configPath, 'utf-8')) as { apiKey?: string };
  if (!config.apiKey) return null;

  const response = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(config.apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
    }
  );
  if (!response.ok) return null;
  const payload = (await response.json()) as {
    users?: Array<{ email?: string; emailVerified?: boolean }>;
  };
  const user = payload.users?.[0];
  if (!user || !user.email || !user.emailVerified) return null;
  if (user.email.trim().toLowerCase() !== ADMIN_EMAIL) return null;
  return { email: user.email, emailVerified: Boolean(user.emailVerified) };
}

function isSupportedImageBuffer(buf: Buffer, mimeType: string): boolean {
  if (buf.length < 12) return false;
  if (mimeType === 'image/jpeg') {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (mimeType === 'image/png') {
    return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  }
  if (mimeType === 'image/webp') {
    return (
      buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buf.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  return false;
}

// Authenticated Featured Image & Thumbnail Upload endpoint
app.post('/api/upload', async (req, res) => {
  try {
    const verifiedUser = await verifyFirebaseUser(req.headers.authorization);
    if (!verifiedUser) {
      res.status(401).json({ error: 'Verified admin authentication required.' });
      return;
    }

    const body = req.body as { mimeType?: unknown; dataBase64?: unknown };
    if (typeof body?.mimeType !== 'string' || typeof body?.dataBase64 !== 'string') {
      res.status(400).json({ error: 'Invalid upload payload.' });
      return;
    }

    const mimeToExt: Record<string, string> = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
    };
    const ext = mimeToExt[body.mimeType];
    if (!ext) {
      res.status(400).json({ error: 'Only JPEG, PNG, and WebP images are allowed.' });
      return;
    }

    const base64Clean = body.dataBase64.replace(/^data:image\/[a-z]+;base64,/, '');
    const buffer = Buffer.from(base64Clean, 'base64');
    if (buffer.length === 0 || buffer.length > 2 * 1024 * 1024) {
      res.status(400).json({ error: 'Image size must be between 1 byte and 2 MB.' });
      return;
    }

    if (!isSupportedImageBuffer(buffer, body.mimeType)) {
      res.status(400).json({ error: 'File contents do not match declared image type.' });
      return;
    }

    const fileName = `${crypto.randomUUID()}.${ext}`;
    const targetPath = path.resolve(UPLOADS_DIR, fileName);
    if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid target path.' });
      return;
    }

    fs.writeFileSync(targetPath, buffer);
    res.status(201).json({ url: `/uploads/${fileName}` });
  } catch (err) {
    console.error('Upload error:', err);
    res.status(500).json({ error: 'Failed to process image upload.' });
  }
});

// Authenticated Media Library listing
app.get('/api/media', async (req, res) => {
  const verifiedUser = await verifyFirebaseUser(req.headers.authorization);
  if (!verifiedUser) {
    res.status(401).json({ error: 'Verified admin authentication required.' });
    return;
  }

  try {
    const uploadedFiles = fs
      .readdirSync(UPLOADS_DIR)
      .filter((f) => /\.(jpg|jpeg|png|webp)$/i.test(f))
      .map((f) => `/uploads/${f}`);
    res.json({ uploads: uploadedFiles });
  } catch {
    res.json({ uploads: [] });
  }
});

// Server-side scheduled jobs registry (Admin authenticated)
app.get('/api/schedule', async (req, res) => {
  const verifiedUser = await verifyFirebaseUser(req.headers.authorization);
  if (!verifiedUser) {
    res.status(401).json({ error: 'Verified admin authentication required.' });
    return;
  }
  processDueScheduledJobs();
  res.json({ jobs: readScheduledJobs() });
});

app.post('/api/schedule', async (req, res) => {
  const verifiedUser = await verifyFirebaseUser(req.headers.authorization);
  if (!verifiedUser) {
    res.status(401).json({ error: 'Verified admin authentication required.' });
    return;
  }
  const body = req.body as {
    shayariId?: unknown;
    title?: unknown;
    scheduledAtIso?: unknown;
    status?: unknown;
  };
  if (
    typeof body.shayariId !== 'string' ||
    typeof body.title !== 'string' ||
    typeof body.scheduledAtIso !== 'string' ||
    Number.isNaN(Date.parse(body.scheduledAtIso))
  ) {
    res.status(400).json({ error: 'Invalid schedule payload.' });
    return;
  }

  const jobs = readScheduledJobs().filter((j) => j.shayariId !== body.shayariId);
  const status =
    body.status === 'cancelled' || body.status === 'published' ? body.status : 'pending';
  jobs.push({
    id: `job-${body.shayariId}`,
    shayariId: body.shayariId,
    title: body.title.slice(0, 180),
    scheduledAtIso: body.scheduledAtIso,
    status,
  });
  writeScheduledJobs(jobs);
  processDueScheduledJobs();
  res.status(201).json({ ok: true });
});

// Admin-authenticated AI Shayari & Poetry Generator using Gemini
app.post('/api/ai/generate-shayari', async (req, res) => {
  try {
    const verifiedAdmin = await verifyFirebaseUser(req.headers.authorization);
    if (!verifiedAdmin) {
      res.status(401).json({ error: 'Verified admin authentication required.' });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured on the server environment.',
      });
      return;
    }

    const body = req.body as {
      language?: unknown;
      categoryName?: unknown;
      contentType?: unknown;
      mood?: unknown;
      lineCount?: unknown;
      topic?: unknown;
    };

    const allowedLanguages = ['Assamese', 'Hindi', 'English'] as const;
    const allowedFormats = ['Shayari', 'Poetry', 'Quote', 'Wishes'] as const;
    const allowedMoods = [
      'Romantic',
      'Emotional',
      'Heartbreak',
      'Peaceful',
      'Inspirational',
      'Festive',
    ] as const;
    const allowedLengths = ['2-4 lines', '4-6 lines', '6-8 lines'] as const;

    const language = allowedLanguages.includes(body.language as (typeof allowedLanguages)[number])
      ? (body.language as (typeof allowedLanguages)[number])
      : 'Assamese';
    const contentType = allowedFormats.includes(body.contentType as (typeof allowedFormats)[number])
      ? (body.contentType as (typeof allowedFormats)[number])
      : 'Shayari';
    const mood = allowedMoods.includes(body.mood as (typeof allowedMoods)[number])
      ? (body.mood as (typeof allowedMoods)[number])
      : 'Emotional';
    const lineCount = allowedLengths.includes(body.lineCount as (typeof allowedLengths)[number])
      ? (body.lineCount as (typeof allowedLengths)[number])
      : '4-6 lines';

    const categoryName =
      typeof body.categoryName === 'string' && body.categoryName.trim()
        ? body.categoryName.trim().slice(0, 80)
        : 'Love Shayari';
    const topic =
      typeof body.topic === 'string' && body.topic.trim()
        ? body.topic.trim().slice(0, 300)
        : `Heartfelt ${mood.toLowerCase()} reflection for ${categoryName}`;

    const scriptInstruction =
      language === 'Assamese'
        ? 'Write the title, verse content, and excerpt in natural, poetic Assamese Unicode script (অসমীয়া লিপি, using proper Assamese letters like ৰ and ৱ). You may provide tags in English/Assamese and SEO metadata clearly readable for search engines.'
        : language === 'Hindi'
          ? 'Write the title, verse content, and excerpt in lyrical, natural Hindi Devanagari script (हिंदी). Keep vocabulary poetic, soulful, and authentic.'
          : 'Write the title, verse content, and excerpt in eloquent, evocative English prose-poetry.';

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Compose one 100% original ${language} ${contentType} piece for the literary publication "Tomar Anubhav (তোমাৰ অনুভৱ)".
Category: ${categoryName}
Mood/Tone: ${mood}
Target Length: ${lineCount} (separate lines with newline characters \\n)
Theme/Prompt: ${topic}

Requirements:
- ${scriptInstruction}
- Avoid clichés and copycat verses; craft fresh imagery (moonlight, river, rain, silence, warmth, petals, quiet hope).
- Keep the verse formatted cleanly with line breaks (\\n).
- Provide a short 1-sentence excerpt, 3-5 relevant tags, an SEO title (max 65 chars), and an SEO meta description (max 155 chars).`,
      config: {
        systemInstruction:
          'You are an acclaimed bilingual Assamese, Hindi, and English poet and literary editor for Tomar Anubhav (Every Word Has a Feeling). Return strictly valid JSON matching the schema.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            content: { type: Type.STRING },
            excerpt: { type: Type.STRING },
            tags: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            metaTitle: { type: Type.STRING },
            metaDescription: { type: Type.STRING },
          },
          required: ['title', 'content', 'excerpt', 'tags', 'metaTitle', 'metaDescription'],
        },
      },
    });

    const rawText = (response.text ?? '').trim();
    if (!rawText) {
      res.status(502).json({ error: 'Gemini returned an empty response. Please try again.' });
      return;
    }

    const parsed = JSON.parse(rawText) as {
      title?: string;
      content?: string;
      excerpt?: string;
      tags?: string[];
      metaTitle?: string;
      metaDescription?: string;
    };

    res.json({
      generated: {
        title: String(parsed.title ?? '').trim().slice(0, 180),
        content: String(parsed.content ?? '').trim().slice(0, 4000),
        excerpt: String(parsed.excerpt ?? '').trim().slice(0, 300),
        tags: Array.isArray(parsed.tags)
          ? parsed.tags.map((t) => String(t).trim()).filter(Boolean).slice(0, 8)
          : [],
        metaTitle: String(parsed.metaTitle ?? '').trim().slice(0, 80),
        metaDescription: String(parsed.metaDescription ?? '').trim().slice(0, 180),
      },
    });
  } catch (err) {
    console.error('AI Shayari generation error:', err);
    const message =
      err instanceof Error ? err.message : 'Unable to generate Shayari right now.';
    res.status(500).json({ error: message });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir, { maxAge: '1d' }));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Tomar Anubhav server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
