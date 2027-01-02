import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { cleanReadmeMarkdown } from './src/utils/readmeSanitizer.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Polite read-only proxy with strict origin allowlists.
// Zero databases, zero user cookies, maximum film nerdery.
const LETTERBOXD_USERNAME = 'mivishvajeet';
const LETTERBOXD_ORIGIN = 'https://letterboxd.com';
const LETTERBOXD_ASSET_ORIGIN = 'https://a.ltrbxd.com';
const LETTERBOXD_PROFILE_URL = `${LETTERBOXD_ORIGIN}/${LETTERBOXD_USERNAME}/`;
const IMDB_SUGGEST_ORIGIN = 'https://v3.sg.media-imdb.com';
const AMAZON_MEDIA_ORIGIN = 'https://m.media-amazon.com';
const FETCH_TIMEOUT_MS = 8000;
const CACHE_TTL_MS = 5 * 60 * 1000;
const MAX_POSTER_CACHE_SIZE = 500;
const API_RATE_WINDOW_MS = 60_000;
const API_RATE_MAX_REQUESTS = 90;
const API_RATE_MAX_BUCKETS = 2000;

const BROWSER_UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

interface WatchedFilmPayload {
  title: string;
  year: string;
  rating: number | null;
  watchedDate: string;
  rewatch: boolean;
  tmdbId: string;
  link: string;
  poster: string;
}

interface WatchlistItemPayload {
  title: string;
  year: string;
  slug: string;
  link: string;
}

interface LetterboxdListPayload {
  title: string;
  link: string;
  note: string;
  pubDate: string;
}

interface LetterboxdProfileStats {
  films: number;
  thisYear: number;
  lists: number;
  following: number;
  followers: number;
}

interface LetterboxdPayload {
  source: 'live';
  updatedAt: string;
  username: string;
  profileUrl: string;
  avatar: string;
  stats: LetterboxdProfileStats;
  watchlistCount: number;
  watched: WatchedFilmPayload[];
  watchlist: WatchlistItemPayload[];
  lists: LetterboxdListPayload[];
}

interface ImdbSuggestionItem {
  l?: string;
  y?: number;
  qid?: string;
  i?: { imageUrl?: string };
}

let cachedPayload: { data: LetterboxdPayload; expiresAt: number } | null = null;
let letterboxdInflight: Promise<LetterboxdPayload> | null = null;
const posterCache = new Map<string, string | null>();
const posterInflight = new Map<string, Promise<string | null>>();

function setPosterCache(key: string, value: string | null): void {
  if (posterCache.has(key)) {
    posterCache.delete(key);
  } else if (posterCache.size >= MAX_POSTER_CACHE_SIZE) {
    const oldestKey = posterCache.keys().next().value;
    if (oldestKey !== undefined) posterCache.delete(oldestKey);
  }
  posterCache.set(key, value);
}

function decodeEntities(raw: string): string {
  return raw
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&#039;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_, num: string) => {
      const code = Number(num);
      return Number.isFinite(code) && code > 0 && code < 0x110000
        ? String.fromCodePoint(code)
        : '';
    })
    .trim();
}

function getXmlTag(xml: string, tag: string): string {
  const escaped = tag.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`<${escaped}(?:\\s[^>]*)?>([\\s\\S]*?)</${escaped}>`, 'i');
  const match = xml.match(re);
  return match ? decodeEntities(match[1]) : '';
}

function safeLetterboxdUrl(value: string): string {
  try {
    const parsed = new URL(value);
    if (parsed.protocol === 'https:' && parsed.origin === LETTERBOXD_ORIGIN) {
      return parsed.toString();
    }
  } catch {
    // Invalid URL
  }
  return '';
}

function safeAssetUrl(value: string): string {
  try {
    const parsed = new URL(value);
    if (parsed.protocol === 'https:' && parsed.origin === LETTERBOXD_ASSET_ORIGIN) {
      return parsed.toString();
    }
  } catch {
    // Invalid URL
  }
  return '';
}

function safeAmazonPosterUrl(value: string): string {
  try {
    const parsed = new URL(value);
    if (
      parsed.protocol === 'https:' &&
      parsed.origin === AMAZON_MEDIA_ORIGIN &&
      parsed.pathname.startsWith('/images/')
    ) {
      // Request crisp medium 360px-wide JPEG poster for fast loading
      const resized = parsed.toString().replace(/\._V1_[^/]*\.jpg$/i, '._V1_UX360_.jpg');
      return resized;
    }
  } catch {
    // Invalid URL
  }
  return '';
}

async function fetchTextWithTimeout(url: string): Promise<string> {
  const res = await fetch(url, {
    headers: {
      'User-Agent': BROWSER_UA,
      Accept: 'text/html,application/rss+xml,application/xml;q=0.9,*/*;q=0.8',
    },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  if (!res.ok) {
    throw new Error(`Upstream returned ${res.status}`);
  }
  const text = await res.text();
  if (text.includes('Just a moment...') && text.includes('challenge-platform')) {
    throw new Error('Upstream challenge detected');
  }
  return text;
}

function normalizeTitle(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

async function lookupMoviePoster(rawTitle: string, rawYear = ''): Promise<string | null> {
  const cleanTitle = rawTitle
    .replace(/[^\p{L}\p{N}\s:'\-.,&!?()]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 100);
  const cleanYear = rawYear.replace(/\D/g, '').slice(0, 4);
  if (!cleanTitle) return null;

  const cacheKey = `${normalizeTitle(cleanTitle)}::${cleanYear}`;
  if (posterCache.has(cacheKey)) {
    const hit = posterCache.get(cacheKey) ?? null;
    setPosterCache(cacheKey, hit);
    return hit;
  }
  const existing = posterInflight.get(cacheKey);
  if (existing) return existing;

  const job = (async () => {
    try {
      const normalized = normalizeTitle(cleanTitle);
      const firstCharMatch = normalized.match(/[a-z0-9]/);
      const bucket = firstCharMatch ? firstCharMatch[0] : 'a';
      const query = encodeURIComponent(
        cleanYear ? `${cleanTitle} ${cleanYear}` : cleanTitle
      );
      const suggestUrl = `${IMDB_SUGGEST_ORIGIN}/suggestion/${bucket}/${query}.json`;
      const res = await fetch(suggestUrl, {
        headers: { 'User-Agent': BROWSER_UA, Accept: 'application/json' },
        signal: AbortSignal.timeout(6000),
      });
      if (!res.ok) {
        return null;
      }
      const data = (await res.json()) as { d?: ImdbSuggestionItem[] };
      const candidates = Array.isArray(data.d)
        ? data.d.filter(
            (item) =>
              item &&
              typeof item.i?.imageUrl === 'string' &&
              (item.qid === 'movie' ||
                item.qid === 'tvMovie' ||
                item.qid === 'tvMiniSeries' ||
                item.qid === 'tvSeries' ||
                item.qid === 'short')
          )
        : [];

      const yearNum = cleanYear ? Number(cleanYear) : 0;
      let best: ImdbSuggestionItem | undefined;

      if (yearNum > 0) {
        best = candidates.find(
          (c) =>
            normalizeTitle(c.l || '') === normalized &&
            typeof c.y === 'number' &&
            Math.abs(c.y - yearNum) <= 1
        );
        if (!best) {
          best = candidates.find(
            (c) => typeof c.y === 'number' && Math.abs(c.y - yearNum) <= 1
          );
        }
      }
      if (!best) {
        best = candidates.find((c) => normalizeTitle(c.l || '') === normalized);
      }
      if (!best) best = candidates[0];

      const safeUrl = best?.i?.imageUrl ? safeAmazonPosterUrl(best.i.imageUrl) : '';
      const result = safeUrl || null;
      setPosterCache(cacheKey, result);
      return result;
    } catch {
      return null;
    } finally {
      posterInflight.delete(cacheKey);
    }
  })();

  posterInflight.set(cacheKey, job);
  return job;
}

function parseRss(xml: string): {
  watched: WatchedFilmPayload[];
  lists: LetterboxdListPayload[];
} {
  const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((m) => m[1]);
  const watched: WatchedFilmPayload[] = [];
  const lists: LetterboxdListPayload[] = [];

  for (const item of items) {
    const link = safeLetterboxdUrl(getXmlTag(item, 'link'));
    const title = getXmlTag(item, 'title');
    const pubDate = getXmlTag(item, 'pubDate');
    const desc = getXmlTag(item, 'description');

    if (!link) continue;

    if (link.includes('/list/')) {
      const cleaned = decodeEntities(
        desc
          .replace(/<ul[\s\S]*?<\/ul>/gi, '')
          .replace(/<[^>]+>/g, ' ')
          .replace(/\s+/g, ' ')
      );
      lists.push({
        title: title.slice(0, 140),
        link,
        note: cleaned.slice(0, 180),
        pubDate,
      });
    } else {
      const imgMatch = desc.match(/<img[^>]+src="([^"]+)"/i);
      const poster = imgMatch ? safeAssetUrl(imgMatch[1]) : '';
      const ratingRaw = getXmlTag(item, 'letterboxd:memberRating');
      const ratingNum = ratingRaw ? Number(ratingRaw) : NaN;
      const rating =
        Number.isFinite(ratingNum) && ratingNum >= 0.5 && ratingNum <= 5 ? ratingNum : null;

      watched.push({
        title: (getXmlTag(item, 'letterboxd:filmTitle') || title).slice(0, 140),
        year: getXmlTag(item, 'letterboxd:filmYear').replace(/\D/g, '').slice(0, 4),
        rating,
        watchedDate: getXmlTag(item, 'letterboxd:watchedDate').slice(0, 10),
        rewatch: getXmlTag(item, 'letterboxd:rewatch') === 'Yes',
        tmdbId: getXmlTag(item, 'tmdb:movieId').replace(/\D/g, '').slice(0, 12),
        link,
        poster,
      });
    }
  }

  watched.sort((a, b) => (b.watchedDate || '').localeCompare(a.watchedDate || ''));
  return { watched, lists };
}

function parseWatchlistPage(html: string): {
  items: WatchlistItemPayload[];
  totalCount: number;
  avatar: string;
} {
  const items: WatchlistItemPayload[] = [];
  const countMatch = html.match(/js-watchlist-count"[^>]*>(\d+)/);
  const totalCount = countMatch ? Number(countMatch[1]) : 0;

  const avatarMatch = html.match(/https:\/\/a\.ltrbxd\.com\/resized\/avatar\/[^"'\s>]+/);
  const avatar = avatarMatch ? safeAssetUrl(avatarMatch[0]) : '';

  const posterRe =
    /data-item-name="([^"]+)"[^>]*data-item-slug="([^"]+)"[^>]*data-item-link="([^"]+)"/g;
  for (const match of html.matchAll(posterRe)) {
    const rawName = decodeEntities(match[1]);
    const yearMatch = rawName.match(/^(.*?)\s*\((\d{4})\)$/);
    const slug = match[2].replace(/[^a-z0-9-]/gi, '').slice(0, 120);
    const relativeLink = match[3].startsWith('/film/') ? match[3] : '';
    const link = relativeLink ? safeLetterboxdUrl(`${LETTERBOXD_ORIGIN}${relativeLink}`) : '';
    if (!slug || !link) continue;

    items.push({
      title: (yearMatch ? yearMatch[1] : rawName).slice(0, 140),
      year: yearMatch ? yearMatch[2] : '',
      slug,
      link,
    });
  }

  return { items, totalCount, avatar };
}

function parseStatNumber(raw: string): number | null {
  const cleaned = decodeEntities(raw).replace(/,/g, '').trim();
  const kMatch = cleaned.match(/^(\d+(?:\.\d+)?)\s*K$/i);
  if (kMatch) {
    const val = Math.round(Number(kMatch[1]) * 1000);
    return Number.isFinite(val) ? val : null;
  }
  const numMatch = cleaned.match(/^(\d+)$/);
  if (!numMatch) return null;
  const val = Number(numMatch[1]);
  return Number.isFinite(val) && val >= 0 ? val : null;
}

function parseProfileStats(
  html: string,
  watched: WatchedFilmPayload[],
  lists: LetterboxdListPayload[]
): { stats: LetterboxdProfileStats; avatar: string } {
  const extracted: Partial<LetterboxdProfileStats> = {};
  const statBlockRe =
    /<a[^>]*href="([^"]+)"[^>]*>[\s\S]*?<span[^>]*class="[^"]*\bvalue\b[^"]*"[^>]*>([\s\S]*?)<\/span>[\s\S]*?<span[^>]*class="[^"]*\bdefinition\b[^"]*"[^>]*>([\s\S]*?)<\/span>[\s\S]*?<\/a>/gi;

  for (const m of html.matchAll(statBlockRe)) {
    const href = (m[1] || '').toLowerCase();
    const val = parseStatNumber(m[2] || '');
    const def = decodeEntities(m[3] || '').toLowerCase();
    if (val === null) continue;

    if (def === 'films' || href.endsWith(`/${LETTERBOXD_USERNAME}/films/`)) {
      extracted.films = val;
    } else if (def === 'this year' || href.includes('/films/diary/for/')) {
      extracted.thisYear = val;
    } else if (def === 'lists' || href.endsWith(`/${LETTERBOXD_USERNAME}/lists/`)) {
      extracted.lists = val;
    } else if (def === 'following' || href.endsWith(`/${LETTERBOXD_USERNAME}/following/`)) {
      extracted.following = val;
    } else if (def === 'followers' || href.endsWith(`/${LETTERBOXD_USERNAME}/followers/`)) {
      extracted.followers = val;
    }
  }

  const currentYear = String(new Date().getFullYear());
  const thisYearFromRss = watched.filter((f) => f.watchedDate.startsWith(currentYear)).length;
  const avatarMatch = html.match(/https:\/\/a\.ltrbxd\.com\/resized\/avatar\/[^"'\s>]+/);

  return {
    stats: {
      films: extracted.films ?? 565,
      thisYear: extracted.thisYear ?? (thisYearFromRss > 0 ? thisYearFromRss : 26),
      lists: extracted.lists ?? Math.max(11, lists.length),
      following: extracted.following ?? 6,
      followers: extracted.followers ?? 5,
    },
    avatar: avatarMatch ? safeAssetUrl(avatarMatch[0]) : '',
  };
}

function readBundledLetterboxdSnapshot(): LetterboxdPayload | null {
  const candidates = [
    path.resolve(__dirname, 'dist', 'letterboxd-live.json'),
    path.resolve(__dirname, 'public', 'letterboxd-live.json'),
  ];
  for (const filePath of candidates) {
    try {
      if (!fs.existsSync(filePath)) continue;
      const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8')) as Partial<LetterboxdPayload>;
      if (!Array.isArray(parsed.watched) || parsed.watched.length === 0) continue;
      return {
        source: 'live',
        updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
        username: typeof parsed.username === 'string' ? parsed.username : LETTERBOXD_USERNAME,
        profileUrl:
          typeof parsed.profileUrl === 'string' && safeLetterboxdUrl(parsed.profileUrl)
            ? parsed.profileUrl
            : LETTERBOXD_PROFILE_URL,
        avatar: typeof parsed.avatar === 'string' ? safeAssetUrl(parsed.avatar) : '',
        stats: {
          films: typeof parsed.stats?.films === 'number' ? parsed.stats.films : 565,
          thisYear: typeof parsed.stats?.thisYear === 'number' ? parsed.stats.thisYear : 0,
          lists: typeof parsed.stats?.lists === 'number' ? parsed.stats.lists : 0,
          following: typeof parsed.stats?.following === 'number' ? parsed.stats.following : 0,
          followers: typeof parsed.stats?.followers === 'number' ? parsed.stats.followers : 0,
        },
        watchlistCount: typeof parsed.watchlistCount === 'number' ? parsed.watchlistCount : 0,
        watched: parsed.watched,
        watchlist: Array.isArray(parsed.watchlist) ? parsed.watchlist : [],
        lists: Array.isArray(parsed.lists) ? parsed.lists : [],
      };
    } catch {
      // Try next snapshot candidate
    }
  }
  return null;
}

async function loadLiveLetterboxd(forceRefresh = false): Promise<LetterboxdPayload> {
  const now = Date.now();
  if (!forceRefresh && cachedPayload && cachedPayload.expiresAt > now) {
    return cachedPayload.data;
  }
  if (letterboxdInflight) {
    return letterboxdInflight;
  }

  const job = (async (): Promise<LetterboxdPayload> => {
    try {
      const [rssRes, watchlistRes, profileRes] = await Promise.allSettled([
        fetchTextWithTimeout(`${LETTERBOXD_PROFILE_URL}rss/`),
        fetchTextWithTimeout(`${LETTERBOXD_PROFILE_URL}watchlist/`),
        fetchTextWithTimeout(LETTERBOXD_PROFILE_URL),
      ]);

      if (rssRes.status !== 'fulfilled') {
        throw new Error('Upstream Letterboxd RSS feed unavailable');
      }

      const fallback = cachedPayload?.data ?? readBundledLetterboxdSnapshot();
      const { watched, lists } = parseRss(rssRes.value);
      const page1 =
        watchlistRes.status === 'fulfilled'
          ? parseWatchlistPage(watchlistRes.value)
          : {
              items: fallback?.watchlist ?? [],
              totalCount: fallback?.watchlistCount ?? 0,
              avatar: fallback?.avatar ?? '',
            };
      const profileParsed =
        profileRes.status === 'fulfilled'
          ? parseProfileStats(profileRes.value, watched, lists)
          : {
              stats: {
                films: fallback?.stats.films ?? 565,
                thisYear: watched.filter((f) =>
                  f.watchedDate.startsWith(String(new Date().getFullYear()))
                ).length,
                lists: fallback?.stats.lists ?? lists.length,
                following: fallback?.stats.following ?? 6,
                followers: fallback?.stats.followers ?? 5,
              },
              avatar: fallback?.avatar ?? '',
            };

      let watchlist: WatchlistItemPayload[] = page1.items;
      let totalCount = page1.totalCount || page1.items.length;

      if (watchlistRes.status === 'fulfilled') {
        const maxPages = Math.min(5, Math.max(1, Math.ceil(totalCount / 28)));
        const extraPageNumbers: number[] = [];
        for (let p = 2; p <= maxPages; p += 1) {
          extraPageNumbers.push(p);
        }

        const extraResults = await Promise.allSettled(
          extraPageNumbers.map((page) =>
            fetchTextWithTimeout(`${LETTERBOXD_PROFILE_URL}watchlist/page/${page}/`).then(
              parseWatchlistPage
            )
          )
        );

        const seenSlugs = new Set<string>();
        const merged: WatchlistItemPayload[] = [];
        const pushUnique = (list: WatchlistItemPayload[]) => {
          for (const item of list) {
            if (!seenSlugs.has(item.slug)) {
              seenSlugs.add(item.slug);
              merged.push(item);
            }
          }
        };

        pushUnique(page1.items);
        for (const result of extraResults) {
          if (result.status === 'fulfilled') {
            pushUnique(result.value.items);
          }
        }
        watchlist = merged;
        totalCount = totalCount || watchlist.length;
      }

      const payload: LetterboxdPayload = {
        source: 'live',
        updatedAt: new Date(now).toISOString(),
        username: LETTERBOXD_USERNAME,
        profileUrl: LETTERBOXD_PROFILE_URL,
        avatar: page1.avatar || profileParsed.avatar || fallback?.avatar || '',
        stats: profileParsed.stats,
        watchlistCount: totalCount || watchlist.length,
        watched,
        watchlist,
        lists: lists.length > 0 ? lists : fallback?.lists ?? [],
      };

      cachedPayload = {
        data: payload,
        expiresAt: now + CACHE_TTL_MS,
      };

      return payload;
    } finally {
      letterboxdInflight = null;
    }
  })();

  letterboxdInflight = job;
  return job;
}

async function mapWithConcurrency<T, R>(
  items: T[],
  limit: number,
  worker: (item: T) => Promise<R>
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let cursor = 0;

  async function run() {
    while (cursor < items.length) {
      const idx = cursor;
      cursor += 1;
      results[idx] = await worker(items[idx]);
    }
  }

  const workers = Array.from({ length: Math.min(limit, items.length) }, () => run());
  await Promise.all(workers);
  return results;
}

function createApiRateLimiter() {
  const buckets = new Map<string, { count: number; resetAt: number }>();

  return (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const now = Date.now();
    const clientIp = (req.ip || req.socket.remoteAddress || 'unknown').slice(0, 64);
    let entry = buckets.get(clientIp);

    if (!entry || entry.resetAt <= now) {
      if (buckets.has(clientIp)) {
        buckets.delete(clientIp);
      } else if (buckets.size >= API_RATE_MAX_BUCKETS) {
        for (const [k, v] of buckets) {
          if (v.resetAt <= now || buckets.size >= API_RATE_MAX_BUCKETS) {
            buckets.delete(k);
          }
          if (buckets.size < API_RATE_MAX_BUCKETS) break;
        }
      }
      entry = { count: 0, resetAt: now + API_RATE_WINDOW_MS };
      buckets.set(clientIp, entry);
    }

    entry.count += 1;
    const remaining = Math.max(0, API_RATE_MAX_REQUESTS - entry.count);
    res.setHeader('X-RateLimit-Limit', String(API_RATE_MAX_REQUESTS));
    res.setHeader('X-RateLimit-Remaining', String(remaining));

    if (entry.count > API_RATE_MAX_REQUESTS) {
      const retryAfterSec = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      res.status(429).json({ error: 'Too many requests. Please try again shortly.' });
      return;
    }

    next();
  };
}

export async function createApp(options?: { attachVite?: boolean }) {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  const hasUpstreamFrameCsp = Boolean(process.env.CSP_HEADER_VALUE);
  const frameAncestorsDirective = hasUpstreamFrameCsp
    ? null
    : "frame-ancestors 'self' https://aistudio.google.com https://ai.studio https://*.google.com https://*.googleusercontent.com https://*.usercontent.goog";

  const prodCsp = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' https://www.youtube.com https://s.ytimg.com https://itunes.apple.com https://gc.zgo.at https://www.googletagmanager.com https://static.cloudflareinsights.com",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' data: blob: https://*.ltrbxd.com https://*.media-amazon.com https://*.ssl-images-amazon.com https://*.mzstatic.com https://i.ytimg.com https://*.githubusercontent.com https://github.com https://img.shields.io",
    "media-src 'self' https://audio-ssl.itunes.apple.com",
    "connect-src 'self' https://api.github.com https://raw.githubusercontent.com https://github-contributions-api.jogruber.de https://*.goatcounter.com https://www.google-analytics.com https://analytics.google.com https://cloudflareinsights.com",
    "frame-src https://www.youtube.com https://www.youtube-nocookie.com",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    frameAncestorsDirective,
  ]
    .filter(Boolean)
    .join('; ');

  const devCsp = [
    "base-uri 'self'",
    "object-src 'none'",
    "form-action 'self'",
    frameAncestorsDirective,
  ]
    .filter(Boolean)
    .join('; ');

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()');
    res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
    res.setHeader('Content-Security-Policy', IS_PROD ? prodCsp : devCsp);
    if (IS_PROD) {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    next();
  });

  app.use('/api', createApiRateLimiter());

  app.get('/api/letterboxd', async (req, res) => {
    const forceRefresh = req.query.refresh === '1';
    try {
      const data = await loadLiveLetterboxd(forceRefresh);
      res.setHeader('Cache-Control', 'no-store');
      res.json(data);
    } catch {
      if (cachedPayload) {
        res.setHeader('Cache-Control', 'no-store');
        res.json(cachedPayload.data);
        return;
      }
      const bundled = readBundledLetterboxdSnapshot();
      if (bundled) {
        res.setHeader('Cache-Control', 'no-store');
        res.json(bundled);
        return;
      }
      res.status(502).json({
        source: 'unavailable',
        error: 'Unable to fetch Letterboxd feed',
      });
    }
  });

  // Safe single-film poster lookup for Favourite films (hardcoded IMDb suggest origin)
  app.get('/api/movie-poster', async (req, res) => {
    const title = typeof req.query.title === 'string' ? req.query.title : '';
    const year = typeof req.query.year === 'string' ? req.query.year : '';
    if (!title.trim()) {
      res.status(400).json({ poster: null });
      return;
    }
    const poster = await lookupMoviePoster(title, year);
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.json({ poster });
  });

  // Safe live movie search for adding/updating Letterboxd Favourite films with real posters
  app.get('/api/movie-search', async (req, res) => {
    const rawQuery = typeof req.query.q === 'string' ? req.query.q : '';
    const clean = rawQuery
      .replace(/[^\p{L}\p{N}\s:'\-.,&!?()]/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 80);
    if (clean.length < 2) {
      res.json({ results: [] });
      return;
    }
    try {
      const normalized = normalizeTitle(clean);
      const firstCharMatch = normalized.match(/[a-z0-9]/);
      const bucket = firstCharMatch ? firstCharMatch[0] : 'a';
      const suggestUrl = `${IMDB_SUGGEST_ORIGIN}/suggestion/${bucket}/${encodeURIComponent(clean)}.json`;
      const upstream = await fetch(suggestUrl, {
        headers: { 'User-Agent': BROWSER_UA, Accept: 'application/json' },
        signal: AbortSignal.timeout(6000),
      });
      if (!upstream.ok) {
        res.json({ results: [] });
        return;
      }
      const data = (await upstream.json()) as { d?: ImdbSuggestionItem[] };
      const results = (Array.isArray(data.d) ? data.d : [])
        .filter(
          (item) =>
            item &&
            typeof item.l === 'string' &&
            (item.qid === 'movie' ||
              item.qid === 'tvMovie' ||
              item.qid === 'tvMiniSeries' ||
              item.qid === 'tvSeries')
        )
        .slice(0, 6)
        .map((item) => ({
          title: String(item.l).slice(0, 120),
          year: typeof item.y === 'number' ? String(item.y) : '',
          poster: item.i?.imageUrl ? safeAmazonPosterUrl(item.i.imageUrl) : '',
        }));

      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.json({ results });
    } catch {
      res.json({ results: [] });
    }
  });

  // Batch poster resolver strictly for the live Letterboxd watchlist (prevents arbitrary bulk scraping)
  app.get('/api/watchlist-posters', async (req, res) => {
    try {
      const data = await loadLiveLetterboxd();
      const offsetRaw = Number(req.query.offset);
      const limitRaw = Number(req.query.limit);
      const offset =
        Number.isFinite(offsetRaw) && offsetRaw >= 0 ? Math.min(500, Math.floor(offsetRaw)) : 0;
      const limit =
        Number.isFinite(limitRaw) && limitRaw > 0 ? Math.min(64, Math.floor(limitRaw)) : 18;
      const slice = data.watchlist.slice(offset, offset + limit);

      const resolved = await mapWithConcurrency(slice, 6, async (item) => ({
        slug: item.slug,
        poster: await lookupMoviePoster(item.title, item.year),
      }));

      const posters: Record<string, string> = {};
      for (const entry of resolved) {
        if (entry.poster) posters[entry.slug] = entry.poster;
      }

      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.json({ posters });
    } catch {
      res.status(502).json({ posters: {} });
    }
  });

  // Allowlisted live GitHub metadata & README fetcher for the 4 featured Work projects
  const GITHUB_OWNER = 'mivishvajeet';
  const TOP_GITHUB_REPOS = [
    { slug: 'bharatmarg', repo: 'BharatMarg' },
    { slug: 'lokdarpan', repo: 'LokDarpan' },
    { slug: 'nanded-health', repo: 'Nanded-Health' },
    { slug: 'airlytics', repo: 'Airlytics' },
  ] as const;

  interface GithubProjectPayload {
    slug: string;
    repo: string;
    fullName: string;
    htmlUrl: string;
    homepage: string;
    description: string;
    language: string;
    languages: Array<{ name: string; bytes: number; percent: number }>;
    topics: string[];
    stars: number;
    forks: number;
    defaultBranch: string;
    createdAt: string;
    pushedAt: string;
    readme: string;
  }

  interface GithubApiRepoItem {
    name?: string;
    full_name?: string;
    html_url?: string;
    homepage?: string | null;
    description?: string | null;
    language?: string | null;
    topics?: string[];
    stargazers_count?: number;
    forks_count?: number;
    default_branch?: string;
    created_at?: string;
    pushed_at?: string;
  }

  const GITHUB_PROJECTS_TTL_MS = 60 * 1000;
  const GITHUB_ASSET_TTL_MS = 30 * 60 * 1000;

  let githubProjectsCache: {
    data: { source: 'live'; updatedAt: string; projects: GithubProjectPayload[] };
    expiresAt: number;
  } | null = null;
  let githubProjectsInflight: Promise<{
    source: 'live';
    updatedAt: string;
    projects: GithubProjectPayload[];
  } | null> | null = null;

  const repoLanguagesCache = new Map<
    string,
    { languages: Array<{ name: string; bytes: number; percent: number }>; expiresAt: number }
  >();
  const repoReadmeCache = new Map<string, { readme: string; expiresAt: number }>();

  function safeHttpsUrl(raw: unknown): string {
    if (typeof raw !== 'string' || !raw.trim()) return '';
    try {
      const candidate = raw.trim().startsWith('http') ? raw.trim() : `https://${raw.trim()}`;
      const u = new URL(candidate);
      return u.protocol === 'https:' ? u.toString() : '';
    } catch {
      return '';
    }
  }

  function normalizeLanguagePercentages(
    rawEntries: Array<[string, number]>
  ): Array<{ name: string; bytes: number; percent: number }> {
    const sorted = rawEntries
      .filter(([k, v]) => typeof k === 'string' && typeof v === 'number' && v > 0)
      .sort((a, b) => b[1] - a[1]);
    const grandTotal = sorted.reduce((sum, [, v]) => sum + v, 0);
    if (grandTotal <= 0) return [];

    // Keep languages >= 0.5% (capped at 6) so tiny config files don't push totals over 100%
    let picked = sorted.filter(([, v]) => (v / grandTotal) * 100 >= 0.5).slice(0, 6);
    if (picked.length === 0) picked = sorted.slice(0, 1);

    const pickedTotal = picked.reduce((sum, [, v]) => sum + v, 0);
    const exact = picked.map(([name, bytes]) => {
      const pct = (bytes / pickedTotal) * 100;
      const floored = Math.floor(pct);
      return { name: name.slice(0, 32), bytes, floored, frac: pct - floored };
    });
    let remainder = 100 - exact.reduce((sum, e) => sum + e.floored, 0);
    const byFrac = [...exact].sort((a, b) => b.frac - a.frac);
    for (let i = 0; i < byFrac.length && remainder > 0; i += 1) {
      byFrac[i].floored += 1;
      remainder -= 1;
    }

    return exact.map((e) => ({
      name: e.name,
      bytes: e.bytes,
      percent: e.floored,
    }));
  }

  function buildGithubHeaders(accept = 'application/vnd.github+json'): Record<string, string> {
    const headers: Record<string, string> = {
      'User-Agent': 'vishvajeet-portfolio-server',
      Accept: accept,
    };
    const token = process.env.GITHUB_TOKEN;
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    return headers;
  }

  async function fetchRawReadme(repo: string, branch: string): Promise<string> {
    const now = Date.now();
    const cacheKey = `${repo}:${branch}`;
    const cached = repoReadmeCache.get(cacheKey);
    if (cached && cached.expiresAt > now) {
      return cached.readme;
    }

    const candidates = [
      `https://raw.githubusercontent.com/${GITHUB_OWNER}/${repo}/${branch}/README.md`,
      `https://raw.githubusercontent.com/${GITHUB_OWNER}/${repo}/${branch}/readme.md`,
    ];
    for (const url of candidates) {
      try {
        const res = await fetch(url, {
          headers: { 'User-Agent': 'vishvajeet-portfolio-server' },
          signal: AbortSignal.timeout(4500),
        });
        if (res.ok) {
          const readme = cleanReadmeMarkdown(await res.text());
          repoReadmeCache.set(cacheKey, { readme, expiresAt: now + GITHUB_ASSET_TTL_MS });
          return readme;
        }
      } catch {
        // Try next candidate
      }
    }

    return cached?.readme ?? '';
  }

  async function fetchRepoLanguagesCached(
    repo: string,
    allowApiCall: boolean
  ): Promise<Array<{ name: string; bytes: number; percent: number }>> {
    const now = Date.now();
    const cached = repoLanguagesCache.get(repo);
    if (cached && cached.expiresAt > now) {
      return cached.languages;
    }
    if (!allowApiCall) {
      return cached?.languages ?? [];
    }

    try {
      const res = await fetch(
        `https://api.github.com/repos/${GITHUB_OWNER}/${repo}/languages`,
        { headers: buildGithubHeaders(), signal: AbortSignal.timeout(4500) }
      );
      if (res.ok) {
        const langJson = (await res.json()) as Record<string, number>;
        const languages = normalizeLanguagePercentages(Object.entries(langJson));
        if (languages.length > 0) {
          repoLanguagesCache.set(repo, { languages, expiresAt: now + GITHUB_ASSET_TTL_MS });
          return languages;
        }
      }
    } catch {
      // Fall back to cached languages if available
    }
    return cached?.languages ?? [];
  }

  async function loadLiveGithubProjectsPayload(): Promise<{
    source: 'live';
    updatedAt: string;
    projects: GithubProjectPayload[];
  } | null> {
    if (githubProjectsInflight) return githubProjectsInflight;

    const job = (async () => {
      try {
        const headers = buildGithubHeaders();
        // Single GitHub API call for all repo metadata (12x lighter on rate limit)
        let repoByName = new Map<string, GithubApiRepoItem>();
        let rateRemaining = 60;

        try {
          const listRes = await fetch(
            `https://api.github.com/users/${GITHUB_OWNER}/repos?per_page=100&sort=pushed`,
            { headers, signal: AbortSignal.timeout(5000) }
          );
          const remHeader = Number(listRes.headers.get('x-ratelimit-remaining'));
          if (Number.isFinite(remHeader)) rateRemaining = remHeader;

          if (listRes.ok) {
            const listJson = (await listRes.json()) as GithubApiRepoItem[];
            if (Array.isArray(listJson)) {
              repoByName = new Map(
                listJson
                  .filter((r) => typeof r?.name === 'string')
                  .map((r) => [String(r.name).toLowerCase(), r])
              );
            }
          }
        } catch {
          // Will fall back to raw.githubusercontent.com + stale cache below
        }

        const allowLangCalls = rateRemaining > 8;

        const projects = await Promise.all(
          TOP_GITHUB_REPOS.map(async (entry): Promise<GithubProjectPayload | null> => {
            const meta = repoByName.get(entry.repo.toLowerCase());
            const branch =
              meta && typeof meta.default_branch === 'string' && meta.default_branch
                ? meta.default_branch
                : 'main';

            const [readme, languages] = await Promise.all([
              fetchRawReadme(entry.repo, branch),
              fetchRepoLanguagesCached(entry.repo, allowLangCalls),
            ]);

            if (!meta && !readme) return null;

            const prevCached = githubProjectsCache?.data.projects.find(
              (p) => p.slug === entry.slug
            );

            return {
              slug: entry.slug,
              repo: entry.repo,
              fullName:
                meta && typeof meta.full_name === 'string'
                  ? meta.full_name
                  : prevCached?.fullName || `${GITHUB_OWNER}/${entry.repo}`,
              htmlUrl:
                (meta && safeHttpsUrl(meta.html_url)) ||
                prevCached?.htmlUrl ||
                `https://github.com/${GITHUB_OWNER}/${entry.repo}`,
              homepage: (meta && safeHttpsUrl(meta.homepage)) || prevCached?.homepage || '',
              description:
                meta && typeof meta.description === 'string'
                  ? meta.description.slice(0, 400)
                  : prevCached?.description || '',
              language:
                (meta && typeof meta.language === 'string' && meta.language) ||
                languages[0]?.name ||
                prevCached?.language ||
                '',
              languages: languages.length > 0 ? languages : prevCached?.languages || [],
              topics:
                meta && Array.isArray(meta.topics)
                  ? meta.topics.filter((t): t is string => typeof t === 'string').slice(0, 8)
                  : prevCached?.topics || [],
              stars:
                meta && typeof meta.stargazers_count === 'number'
                  ? meta.stargazers_count
                  : prevCached?.stars ?? 0,
              forks:
                meta && typeof meta.forks_count === 'number'
                  ? meta.forks_count
                  : prevCached?.forks ?? 0,
              defaultBranch: branch,
              createdAt:
                meta && typeof meta.created_at === 'string'
                  ? meta.created_at
                  : prevCached?.createdAt || '',
              pushedAt:
                meta && typeof meta.pushed_at === 'string'
                  ? meta.pushed_at
                  : prevCached?.pushedAt || '',
              readme: readme || prevCached?.readme || '',
            };
          })
        );

        const valid = projects.filter((p): p is GithubProjectPayload => p !== null);
        if (valid.length === 0) return null;

        return {
          source: 'live' as const,
          updatedAt: new Date().toISOString(),
          projects: valid,
        };
      } finally {
        githubProjectsInflight = null;
      }
    })();

    githubProjectsInflight = job;
    return job;
  }

  app.get('/api/github-projects', async (req, res) => {
    const now = Date.now();
    const forceRefresh = req.query.refresh === '1';
    if (!forceRefresh && githubProjectsCache && githubProjectsCache.expiresAt > now) {
      res.setHeader('Cache-Control', 'no-store');
      res.json(githubProjectsCache.data);
      return;
    }

    try {
      const payload = await loadLiveGithubProjectsPayload();
      if (!payload) {
        if (githubProjectsCache) {
          res.setHeader('Cache-Control', 'no-store');
          res.json(githubProjectsCache.data);
          return;
        }
        res.status(502).json({ source: 'unavailable', projects: [] });
        return;
      }

      githubProjectsCache = {
        data: payload,
        expiresAt: now + GITHUB_PROJECTS_TTL_MS,
      };

      res.setHeader('Cache-Control', 'no-store');
      res.json(payload);
    } catch {
      if (githubProjectsCache) {
        res.setHeader('Cache-Control', 'no-store');
        res.json(githubProjectsCache.data);
        return;
      }
      res.status(502).json({ source: 'unavailable', projects: [] });
    }
  });

  // Resilient GitHub Contributions endpoint (GitHub official calendar + parallel year discovery + short live TTL)
  interface GithubContribDay {
    date: string;
    count: number;
    level: 0 | 1 | 2 | 3 | 4;
  }

  interface GithubContribPayload {
    source: 'github' | 'jogruber';
    year: string;
    availableYears: string[];
    total: number;
    contributions: GithubContribDay[];
  }

  const CONTRIB_CACHE_TTL_MS = 30 * 1000;
  const YEARS_CACHE_TTL_MS = 30 * 60 * 1000;
  const githubContribCache = new Map<string, { data: GithubContribPayload; expiresAt: number }>();
  const githubContribInflight = new Map<string, Promise<GithubContribPayload | null>>();
  let cachedAvailableYears: { years: string[]; expiresAt: number } | null = null;

  function parseHtmlAttr(tag: string, attr: string): string {
    const m = tag.match(new RegExp(`\\b${attr}=(?:"([^"]*)"|'([^']*)')`, 'i'));
    return m ? (m[1] ?? m[2] ?? '') : '';
  }

  function getIstRollingRange(): { from: string; to: string } {
    // Align rolling 365-day window to IST (UTC+5:30) so late-evening/early-morning commits show same day
    const istNow = new Date(Date.now() + 5.5 * 60 * 60 * 1000);
    const to = istNow.toISOString().slice(0, 10);
    const fromDate = new Date(istNow.getTime() - 364 * 24 * 60 * 60 * 1000);
    const from = fromDate.toISOString().slice(0, 10);
    return { from, to };
  }

  async function discoverGithubYears(
    daysHint: GithubContribDay[] = [],
    forceRefresh = false
  ): Promise<string[]> {
    const now = Date.now();
    if (!forceRefresh && cachedAvailableYears && cachedAvailableYears.expiresAt > now) {
      return cachedAvailableYears.years;
    }

    try {
      const res = await fetch(
        `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(GITHUB_OWNER)}`,
        {
          headers: { 'User-Agent': BROWSER_UA, Accept: 'application/json' },
          signal: AbortSignal.timeout(2000),
        }
      );
      if (res.ok) {
        const json = (await res.json()) as { total?: Record<string, number> };
        if (json?.total) {
          const years = Object.entries(json.total)
            .filter(([yr, count]) => /^\d{4}$/.test(yr) && Number(yr) >= 2018 && count > 0)
            .map(([yr]) => yr)
            .sort((a, b) => Number(b) - Number(a))
            .slice(0, 4);
          if (years.length > 0) {
            cachedAvailableYears = { years, expiresAt: now + YEARS_CACHE_TTL_MS };
            return years;
          }
        }
      }
    } catch {
      // Fall back to cached years or years inferred from recent contributions
    }

    if (cachedAvailableYears && cachedAvailableYears.years.length > 0) {
      return cachedAvailableYears.years;
    }

    const fromDays = Array.from(
      new Set(
        daysHint
          .filter((d) => d.count > 0 && /^\d{4}-/.test(d.date))
          .map((d) => d.date.slice(0, 4))
      )
    )
      .sort((a, b) => Number(b) - Number(a))
      .slice(0, 4);

    return fromDays;
  }

  async function fetchFromOfficialGithubCalendar(
    yearParam: string
  ): Promise<{ total: number; contributions: GithubContribDay[]; htmlYears: string[] } | null> {
    const rolling = yearParam === 'last' ? getIstRollingRange() : null;
    const url = rolling
      ? `https://github.com/users/${encodeURIComponent(GITHUB_OWNER)}/contributions?from=${rolling.from}&to=${rolling.to}`
      : `https://github.com/users/${encodeURIComponent(GITHUB_OWNER)}/contributions?from=${yearParam}-01-01&to=${yearParam}-12-31`;

    const res = await fetch(url, {
      headers: {
        'User-Agent': BROWSER_UA,
        Accept: 'text/html,application/xhtml+xml',
      },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return null;
    const html = await res.text();

    const htmlYears = Array.from(
      new Set(
        Array.from(html.matchAll(/year-link-(\d{4})/g), (m) => m[1]).filter(
          (yr) => Number(yr) >= 2018
        )
      )
    ).sort((a, b) => Number(b) - Number(a));

    const tooltipCounts = new Map<string, number>();
    const tipRe = /<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>([\s\S]*?)<\/tool-tip>/gi;
    let tipMatch: RegExpExecArray | null;
    while ((tipMatch = tipRe.exec(html)) !== null) {
      const targetId = tipMatch[1];
      const text = tipMatch[2].replace(/<[^>]+>/g, '').trim();
      const numMatch = text.match(/([\d,]+)\s+contribution/i);
      tooltipCounts.set(targetId, numMatch ? Number(numMatch[1].replace(/,/g, '')) : 0);
    }

    const contributions: GithubContribDay[] = [];
    const tdRe = /<td\b[^>]*\bdata-date="(\d{4}-\d{2}-\d{2})"[^>]*>/gi;
    let tdMatch: RegExpExecArray | null;
    while ((tdMatch = tdRe.exec(html)) !== null) {
      const tag = tdMatch[0];
      const date = tdMatch[1];
      const levelNum = Number(parseHtmlAttr(tag, 'data-level'));
      const level = (
        Number.isFinite(levelNum) && levelNum >= 0 && levelNum <= 4 ? levelNum : 0
      ) as 0 | 1 | 2 | 3 | 4;
      const cellId = parseHtmlAttr(tag, 'id');
      let count = cellId && tooltipCounts.has(cellId) ? (tooltipCounts.get(cellId) ?? 0) : 0;
      if (count === 0 && level > 0 && !tooltipCounts.has(cellId)) {
        count = level;
      }
      contributions.push({ date, count, level });
    }

    if (contributions.length === 0) return null;
    contributions.sort((a, b) => a.date.localeCompare(b.date));
    const filtered = rolling
      ? contributions.filter((d) => d.date <= rolling.to)
      : contributions;
    if (filtered.length === 0) return null;

    const sumCount = filtered.reduce((sum, d) => sum + d.count, 0);
    const h2Match = html.match(
      /<h2\b[^>]*id="js-contribution-activity-description"[^>]*>([\s\S]*?)<\/h2>/i
    );
    const h2NumMatch = h2Match?.[1]?.match(/([\d,]+)\s+contribution/i);
    const h2Total = h2NumMatch ? Number(h2NumMatch[1].replace(/,/g, '')) : 0;
    const total = yearParam === 'last' ? (sumCount || h2Total) : (h2Total || sumCount);

    return { total, contributions: filtered, htmlYears };
  }

  async function fetchFromJogruber(
    yearParam: string,
    yearsPromise: Promise<string[]>
  ): Promise<GithubContribPayload | null> {
    const res = await fetch(
      `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(GITHUB_OWNER)}?y=${encodeURIComponent(yearParam)}`,
      {
        headers: { 'User-Agent': BROWSER_UA, Accept: 'application/json' },
        signal: AbortSignal.timeout(4000),
      }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      total?: Record<string, number>;
      contributions?: GithubContribDay[];
    };
    const list = Array.isArray(data.contributions) ? data.contributions : [];
    if (list.length === 0) return null;
    const key = yearParam === 'last' ? 'lastYear' : yearParam;
    const total =
      typeof data.total?.[key] === 'number'
        ? data.total[key]
        : list.reduce((sum, d) => sum + (d.count || 0), 0);
    const discovered = await yearsPromise;
    const availableYears =
      discovered.length > 0 ? discovered : await discoverGithubYears(list, false);
    return {
      source: 'jogruber',
      year: yearParam,
      availableYears,
      total,
      contributions: list,
    };
  }

  function readBundledContribSnapshot(yearParam: string): GithubContribPayload | null {
    const candidates = [
      path.resolve(__dirname, 'dist', 'github-contributions-live.json'),
      path.resolve(__dirname, 'public', 'github-contributions-live.json'),
    ];
    for (const filePath of candidates) {
      try {
        if (!fs.existsSync(filePath)) continue;
        const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8')) as {
          availableYears?: string[];
          years?: Record<string, { total?: number; contributions?: GithubContribDay[] }>;
        };
        const entry = parsed?.years?.[yearParam];
        if (!entry || !Array.isArray(entry.contributions) || entry.contributions.length === 0) {
          continue;
        }
        return {
          source: 'jogruber',
          year: yearParam,
          availableYears: Array.isArray(parsed.availableYears) ? parsed.availableYears : [],
          total:
            typeof entry.total === 'number'
              ? entry.total
              : entry.contributions.reduce((sum, d) => sum + (d.count || 0), 0),
          contributions: entry.contributions,
        };
      } catch {
        // Try next snapshot candidate
      }
    }
    return null;
  }

  async function loadGithubContributions(
    yearParam: string,
    forceRefresh = false
  ): Promise<GithubContribPayload | null> {
    const inflightKey = `${yearParam}:${forceRefresh ? 'r' : 'n'}`;
    const existing = githubContribInflight.get(inflightKey);
    if (existing) return existing;

    const job = (async (): Promise<GithubContribPayload | null> => {
      try {
        // Run calendar HTML, Jogruber backup, and year discovery in parallel so worst-case latency stays ~4s
        const yearsPromise = discoverGithubYears([], forceRefresh).catch(() => [] as string[]);
        const [officialRes, jogruberRes] = await Promise.allSettled([
          fetchFromOfficialGithubCalendar(yearParam),
          fetchFromJogruber(yearParam, yearsPromise),
        ]);

        const bundledSnapshot = readBundledContribSnapshot('last');
        const bundledYears = bundledSnapshot?.availableYears ?? [];

        const official = officialRes.status === 'fulfilled' ? officialRes.value : null;
        if (official) {
          const discovered = await yearsPromise;
          const mergedYears = Array.from(
            new Set([...discovered, ...official.htmlYears, ...bundledYears])
          )
            .sort((a, b) => Number(b) - Number(a))
            .slice(0, 6);
          return {
            source: 'github',
            year: yearParam,
            availableYears:
              mergedYears.length > 0
                ? mergedYears
                : await discoverGithubYears(official.contributions, false),
            total: official.total,
            contributions: official.contributions,
          };
        }

        const jogruber = jogruberRes.status === 'fulfilled' ? jogruberRes.value : null;
        if (jogruber) {
          return {
            ...jogruber,
            availableYears: Array.from(
              new Set([...jogruber.availableYears, ...bundledYears])
            )
              .sort((a, b) => Number(b) - Number(a))
              .slice(0, 6),
          };
        }

        return readBundledContribSnapshot(yearParam);
      } finally {
        githubContribInflight.delete(inflightKey);
      }
    })();

    githubContribInflight.set(inflightKey, job);
    return job;
  }

  app.get('/api/github-contributions', async (req, res) => {
    const rawYear = typeof req.query.y === 'string' ? req.query.y.trim() : 'last';
    const yearParam =
      rawYear === 'last' || (/^\d{4}$/.test(rawYear) && Number(rawYear) >= 2018 && Number(rawYear) <= 2035)
        ? rawYear
        : 'last';
    const forceRefresh = req.query.refresh === '1';

    const now = Date.now();
    const cached = githubContribCache.get(yearParam);
    if (!forceRefresh && cached && cached.expiresAt > now) {
      res.setHeader('Cache-Control', 'no-store');
      res.json(cached.data);
      return;
    }

    const payload = await loadGithubContributions(yearParam, forceRefresh);
    if (payload) {
      githubContribCache.set(yearParam, {
        data: payload,
        expiresAt: now + CONTRIB_CACHE_TTL_MS,
      });
      res.setHeader('Cache-Control', 'no-store');
      res.json(payload);
      return;
    }

    if (cached) {
      res.setHeader('Cache-Control', 'no-store');
      res.json(cached.data);
      return;
    }

    res.status(502).json({ error: 'Unable to load GitHub contributions right now.' });
  });

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Not found' });
  });

  const attachVite = options?.attachVite ?? !IS_PROD;
  if (attachVite) {
    // Cache static images/media in preview so route transitions and scroll-backs stay instant
    app.use((req, res, next) => {
      if (
        (req.path.startsWith('/art/') ||
          req.path.startsWith('/assets/') ||
          req.path.startsWith('/cinema/')) &&
        /\.(webp|jpg|jpeg|png|svg|ico|woff2?|mp4)$/i.test(req.path)
      ) {
        res.setHeader('Cache-Control', 'public, max-age=3600, stale-while-revalidate=86400');
      }
      next();
    });
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(
      express.static(distDir, {
        maxAge: '7d',
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('.html') || filePath.endsWith('.json')) {
            res.setHeader('Cache-Control', 'no-cache');
          } else if (/-[A-Za-z0-9_-]{8,}\.(js|css|woff2?)$/.test(path.basename(filePath))) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          } else if (/\.(webp|jpg|jpeg|png|svg|ico|woff2?)$/i.test(filePath)) {
            res.setHeader('Cache-Control', 'public, max-age=604800, stale-while-revalidate=86400');
          }
        },
      })
    );
    app.get('*', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.setHeader('Cache-Control', 'no-cache');
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  return app;
}

const isMainEntry =
  typeof process !== 'undefined' &&
  Array.isArray(process.argv) &&
  Boolean(process.argv[1]) &&
  path.resolve(process.argv[1]) === __filename;

if (isMainEntry && process.env.SKIP_LISTEN !== '1') {
  createApp()
    .then((app) => {
      app.listen(PORT, '0.0.0.0', () => {
        console.log(`Server listening on http://localhost:${PORT}`);
      });
    })
    .catch((err) => {
      console.error('Failed to start server:', err instanceof Error ? err.message : err);
      process.exit(1);
    });
}
