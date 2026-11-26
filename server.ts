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
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
