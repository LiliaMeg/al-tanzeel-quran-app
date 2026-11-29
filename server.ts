import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const UMMAH_BASE_URL = 'https://ummahapi.com/api';
const PORT = Number(process.env.PORT) || 3000;

interface CacheEntry {
  data: unknown;
  status: number;
  expiresAt: number;
}

const cache = new Map<string, CacheEntry>();
const MAX_CACHE_ENTRIES = 500;

const ALLOWED_PREFIXES = [
  'quran',
  'tafsir',
  'today-hijri',
  'islamic-events',
  'islamic-months',
  'asma-ul-husna',
  'duas',
  'health',
  'prayer-times',
  'qibla',
  'hadith',
  'zakat',
];

function isAllowedPath(subpath: string): boolean {
  const clean = subpath.replace(/^\/+/, '');
  return ALLOWED_PREFIXES.some(
    (prefix) => clean === prefix || clean.startsWith(`${prefix}/`)
  );
}

function getCacheTtlMs(subpath: string): number {
  if (subpath.includes('random')) return 0;
  if (
    subpath.startsWith('today-hijri') ||
    subpath.startsWith('islamic-events') ||
    subpath.startsWith('prayer-times')
  ) {
    return 5 * 60 * 1000;
  }
  return 30 * 60 * 1000;
}

function pruneCacheIfNeeded() {
  if (cache.size < MAX_CACHE_ENTRIES) return;
  const oldestKey = cache.keys().next().value;
  if (oldestKey) cache.delete(oldestKey);
}

interface IndexedQuranVerse {
  verse_key: string;
  surah_number: number;
  surah_name: string;
  ayah: number;
  arabic: string;
  transliteration: string;
  translation: string;
  normBare: string;
  normDagger: string;
}

let quranIndexPromise: Promise<IndexedQuranVerse[]> | null = null;
let quranIndexCache: IndexedQuranVerse[] | null = null;

function stripArabicMarks(text: string): string {
  return text
    .replace(/[\u0610-\u061A\u064B-\u065F\u06D6-\u06ED\u06E5\u06E6]/g, '')
    .replace(/[\u0622\u0623\u0625\u0671]/g, 'ا')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/ة/g, 'ه');
}

function normalizeArabicBare(text: string): string {
  return stripArabicMarks(text)
    .replace(/[\u0640\u0670]/g, '')
    .replace(/ى/g, 'ي')
    .replace(/[^\u0621-\u064A\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeArabicWithDagger(text: string): string {
  return stripArabicMarks(text)
    .replace(/و[\u0640]?\u0670/g, 'ا')
    .replace(/ى[\u0640]?\u0670/g, 'ي')
    .replace(/\u0640?\u0670/g, 'ا')
    .replace(/\u0640/g, '')
    .replace(/ى/g, 'ي')
    .replace(/[^\u0621-\u064A\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

async function loadQuranSearchIndex(): Promise<IndexedQuranVerse[]> {
  if (quranIndexCache) return quranIndexCache;
  if (quranIndexPromise) return quranIndexPromise;

  quranIndexPromise = (async () => {
    const seen = new Set<string>();
    const collected: IndexedQuranVerse[] = [];

    for (let start = 1; start <= 30; start += 6) {
      const batchNums = Array.from({ length: 6 }, (_, i) => start + i).filter((n) => n <= 30);
      const batch = await Promise.all(
        batchNums.map(async (juzNum) => {
          const controller = new AbortController();
          const timeout = setTimeout(() => controller.abort(), 15000);
          try {
            const res = await fetch(`${UMMAH_BASE_URL}/quran/juz/${juzNum}`, {
              headers: { Accept: 'application/json', 'User-Agent': 'Al-Tanzeel/1.0' },
              signal: controller.signal,
            });
            if (!res.ok) return [];
            const json = (await res.json()) as {
              success?: boolean;
              data?: {
                verses?: {
                  verse_key: string;
                  surah_name?: string;
                  ayah: number;
                  arabic: string;
                  transliteration?: string;
                  translations?: Record<string, string>;
                }[];
              };
            };
            return json.data?.verses || [];
          } catch {
            return [];
          } finally {
            clearTimeout(timeout);
          }
        })
      );

      for (const verse of batch.flat()) {
        if (!verse?.verse_key || seen.has(verse.verse_key)) continue;
        seen.add(verse.verse_key);
        const surahNum = Number(verse.verse_key.split(':')[0]) || 1;
        collected.push({
          verse_key: verse.verse_key,
          surah_number: surahNum,
          surah_name: verse.surah_name || `Surah ${surahNum}`,
          ayah: Number(verse.ayah) || Number(verse.verse_key.split(':')[1]) || 1,
          arabic: verse.arabic || '',
          transliteration: verse.transliteration || '',
          translation:
            verse.translations?.sahih_international ||
            Object.values(verse.translations || {})[0] ||
            '',
          normBare: normalizeArabicBare(verse.arabic || ''),
          normDagger: normalizeArabicWithDagger(verse.arabic || ''),
        });
      }
    }

    if (collected.length > 0) {
      quranIndexCache = collected;
    } else {
      quranIndexPromise = null;
    }
    return collected;
  })();

  return quranIndexPromise;
}

function searchIndexedArabic(verses: IndexedQuranVerse[], rawQuery: string, limit: number) {
  const qb = normalizeArabicBare(rawQuery);
  const qd = normalizeArabicWithDagger(rawQuery);
  if (!qb && !qd) return [];

  const tokensBare = qb.split(' ').filter(Boolean);
  const tokensDagger = qd.split(' ').filter(Boolean);
  const singleBareNoAl =
    tokensBare.length === 1 && tokensBare[0].startsWith('ال') && tokensBare[0].length > 4
      ? tokensBare[0].slice(2)
      : null;
  const singleDaggerNoAl =
    tokensDagger.length === 1 && tokensDagger[0].startsWith('ال') && tokensDagger[0].length > 4
      ? tokensDagger[0].slice(2)
      : null;

  const exactPhraseHits: IndexedQuranVerse[] = [];
  const tokenHits: IndexedQuranVerse[] = [];
  const stemHits: IndexedQuranVerse[] = [];

  for (const v of verses) {
    const hasExactPhrase =
      (qb && (v.normBare.includes(qb) || v.normDagger.includes(qb))) ||
      (qd && (v.normDagger.includes(qd) || v.normBare.includes(qd)));

    if (hasExactPhrase) {
      exactPhraseHits.push(v);
      continue;
    }

    if (tokensBare.length > 1) {
      const allBare = tokensBare.every((t) => v.normBare.includes(t) || v.normDagger.includes(t));
      const allDagger = tokensDagger.every((t) => v.normDagger.includes(t) || v.normBare.includes(t));
      if (allBare || allDagger) {
        tokenHits.push(v);
        continue;
      }
    }

    if (
      singleBareNoAl &&
      (v.normBare.includes(singleBareNoAl) ||
        v.normDagger.includes(singleBareNoAl) ||
        (singleDaggerNoAl &&
          (v.normDagger.includes(singleDaggerNoAl) || v.normBare.includes(singleDaggerNoAl))))
    ) {
      stemHits.push(v);
    }
  }

  const combined = [...exactPhraseHits, ...tokenHits, ...stemHits].slice(0, limit);
  return combined.map((v) => ({
    verse_key: v.verse_key,
    surah_number: v.surah_number,
    surah_name: v.surah_name,
    ayah: v.ayah,
    arabic: v.arabic,
    transliteration: v.transliteration,
    matched_in: 'arabic',
    translation: v.translation,
  }));
}

async function startServer() {
  const app = express();
  app.use(express.json());

  app.get('/api/gateway/status', (_req: Request, res: Response) => {
    res.json({ ok: true, cachedEntries: cache.size });
  });

  app.get('/api/geocode', async (req: Request, res: Response) => {
    const q = String(req.query.q || '').trim();
    if (!q || q.length < 2) {
      res.status(400).json({ results: [] });
      return;
    }
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8000);
      const rawLang = String(req.query.lang || 'en').toLowerCase();
      const geoLang = rawLang === 'ar' || rawLang === 'fr' ? rawLang : 'en';
      const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=${geoLang}&format=json`;
      const upstream = await fetch(url, { signal: controller.signal });
      clearTimeout(timeout);
      const data = await upstream.json();
      res.json({ results: data.results || [] });
    } catch {
      res.status(502).json({ results: [] });
    }
  });

  app.get('/api/ummah/quran/search', async (req: Request, res: Response) => {
    const rawQuery = String(req.query.q || '').trim();
    const limit = Math.max(1, Math.min(50, Number(req.query.limit) || 25));

    if (!rawQuery) {
      res.json({
        success: true,
        service: 'quran-search',
        data: { query: '', results_count: 0, limit, results: [] },
      });
      return;
    }

    const hasArabic = /[\u0600-\u06FF]/.test(rawQuery);
    if (hasArabic) {
      const index = await loadQuranSearchIndex();
      if (index.length > 0) {
        const results = searchIndexedArabic(index, rawQuery, limit);
        res.json({
          success: true,
          service: 'quran-search',
          data: {
            query: rawQuery,
            searched_in: ['arabic'],
            results_count: results.length,
            limit,
            results,
          },
        });
        return;
      }
    }

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 12000);
      const targetUrl = `${UMMAH_BASE_URL}/quran/search?q=${encodeURIComponent(rawQuery)}&limit=${limit}`;
      const upstream = await fetch(targetUrl, {
        headers: {
          Accept: 'application/json',
          'User-Agent': 'Nur-Al-Majeed/1.0',
        },
        signal: controller.signal,
      });
      clearTimeout(timeout);

      const contentType = upstream.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        res.status(502).json({
          success: false,
          error: 'Upstream service returned non-JSON response.',
        });
        return;
      }

      const payload = await upstream.json();
      res.status(upstream.status).json(payload);
    } catch (err) {
      const message =
        err instanceof Error && err.name === 'AbortError'
          ? 'Upstream request timed out.'
          : 'Failed to reach UmmahAPI.';
      res.status(504).json({ success: false, error: message });
    }
  });

  app.post('/api/ummah/zakat/calculate', async (req: Request, res: Response) => {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 12000);
      const upstream = await fetch(`${UMMAH_BASE_URL}/zakat/calculate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          'User-Agent': 'Nur-Al-Majeed/1.0',
        },
        body: JSON.stringify(req.body ?? {}),
        signal: controller.signal,
      });
      clearTimeout(timeout);

      const contentType = upstream.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        res.status(502).json({
          success: false,
          error: 'Upstream zakat service returned non-JSON response.',
        });
        return;
      }

      const payload = await upstream.json();
      res.status(upstream.status).json(payload);
    } catch (err) {
      const message =
        err instanceof Error && err.name === 'AbortError'
          ? 'Upstream request timed out.'
          : 'Failed to calculate zakat via UmmahAPI.';
      res.status(504).json({ success: false, error: message });
    }
  });

  app.get('/api/ummah/*', async (req: Request, res: Response) => {
    const subpath = (req.params as Record<string, string>)[0] || '';

    if (!subpath || !isAllowedPath(subpath) || subpath.includes('..')) {
      res.status(400).json({
        success: false,
        error: 'Invalid or unsupported API endpoint path.',
      });
      return;
    }

    const queryIdx = req.originalUrl.indexOf('?');
    const queryString = queryIdx >= 0 ? req.originalUrl.slice(queryIdx) : '';
    const targetUrl = `${UMMAH_BASE_URL}/${subpath}${queryString}`;
    const cacheKey = targetUrl;
    const ttl = getCacheTtlMs(subpath);

    if (ttl > 0) {
      const hit = cache.get(cacheKey);
      if (hit && hit.expiresAt > Date.now()) {
        res.setHeader('X-Gateway-Cache', 'HIT');
        res.status(hit.status).json(hit.data);
        return;
      }
    }

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 12000);
      const upstream = await fetch(targetUrl, {
        headers: {
          Accept: 'application/json',
          'User-Agent': 'Nur-Al-Majeed/1.0',
        },
        signal: controller.signal,
      });
      clearTimeout(timeout);

      const contentType = upstream.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        res.status(502).json({
          success: false,
          error: 'Upstream service returned non-JSON response.',
        });
        return;
      }

      const payload = await upstream.json();

      if (upstream.ok && ttl > 0) {
        pruneCacheIfNeeded();
        cache.set(cacheKey, {
          data: payload,
          status: upstream.status,
          expiresAt: Date.now() + ttl,
        });
      }

      res.setHeader('X-Gateway-Cache', 'MISS');
      res.status(upstream.status).json(payload);
    } catch (err) {
      const message =
        err instanceof Error && err.name === 'AbortError'
          ? 'Upstream request timed out.'
          : 'Failed to reach UmmahAPI.';
      res.status(504).json({ success: false, error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Nur Al-Majeed server listening on http://0.0.0.0:${PORT}`);
    void loadQuranSearchIndex().catch(() => null);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
