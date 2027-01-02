import fs from 'node:fs';
import path from 'node:path';

const USERNAME = 'mivishvajeet';
const ORIGIN = 'https://letterboxd.com';
const PROFILE_URL = `${ORIGIN}/${USERNAME}/`;
const ASSET_ORIGIN = 'https://a.ltrbxd.com';
const IMDB_SUGGEST_ORIGIN = 'https://v3.sg.media-imdb.com';
const AMAZON_MEDIA_ORIGIN = 'https://m.media-amazon.com';
const UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

function decodeEntities(raw) {
  return raw
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&#039;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .trim();
}

function getTag(xml, tag) {
  const escaped = tag.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const m = xml.match(new RegExp(`<${escaped}(?:\\s[^>]*)?>([\\s\\S]*?)</${escaped}>`, 'i'));
  return m ? decodeEntities(m[1]) : '';
}

function safeUrl(raw, expectedOrigin) {
  try {
    const u = new URL(raw);
    return u.protocol === 'https:' && u.origin === expectedOrigin ? u.toString() : '';
  } catch {
    return '';
  }
}

function safeAmazonPosterUrl(raw) {
  try {
    const u = new URL(raw);
    if (
      u.protocol === 'https:' &&
      u.origin === AMAZON_MEDIA_ORIGIN &&
      u.pathname.startsWith('/images/')
    ) {
      return u.toString().replace(/\._V1_[^/]*\.jpg$/i, '._V1_UX360_.jpg');
    }
  } catch {
    // Ignore invalid URL
  }
  return '';
}

function normalizeTitle(str) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

async function lookupMoviePoster(rawTitle, rawYear = '') {
  const cleanTitle = rawTitle
    .replace(/[^\p{L}\p{N}\s:'\-.,&!?()]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 100);
  const cleanYear = String(rawYear || '').replace(/\D/g, '').slice(0, 4);
  if (!cleanTitle) return '';
  try {
    const normalized = normalizeTitle(cleanTitle);
    const firstCharMatch = normalized.match(/[a-z0-9]/);
    const bucket = firstCharMatch ? firstCharMatch[0] : 'a';
    const query = encodeURIComponent(cleanYear ? `${cleanTitle} ${cleanYear}` : cleanTitle);
    const res = await fetch(`${IMDB_SUGGEST_ORIGIN}/suggestion/${bucket}/${query}.json`, {
      headers: { 'User-Agent': UA, Accept: 'application/json' },
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return '';
    const data = await res.json();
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
    let best;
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
    return best?.i?.imageUrl ? safeAmazonPosterUrl(best.i.imageUrl) : '';
  } catch {
    return '';
  }
}

async function mapWithConcurrency(items, concurrency, fn) {
  const out = new Array(items.length);
  let idx = 0;
  async function worker() {
    while (idx < items.length) {
      const current = idx++;
      out[current] = await fn(items[current], current);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, worker));
  return out;
}

function parseStatNumber(raw) {
  const cleaned = decodeEntities(raw).replace(/,/g, '').trim();
  const k = cleaned.match(/^(\d+(?:\.\d+)?)\s*K$/i);
  if (k) return Math.round(Number(k[1]) * 1000);
  const n = cleaned.match(/^(\d+)$/);
  return n ? Number(n[1]) : null;
}

async function fetchText(url) {
  const res = await fetch(url, {
    headers: { 'User-Agent': UA, Accept: 'text/html,application/rss+xml,*/*' },
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new Error(`${url} -> ${res.status}`);
  const text = await res.text();
  if (text.includes('Just a moment...') && text.includes('challenge-platform')) {
    throw new Error(`Challenge page for ${url}`);
  }
  return text;
}

async function main() {
  const [rssRes, watchRes, profRes] = await Promise.allSettled([
    fetchText(`${PROFILE_URL}rss/`),
    fetchText(`${PROFILE_URL}watchlist/`),
    fetchText(PROFILE_URL),
  ]);

  if (rssRes.status !== 'fulfilled') {
    console.log('Letterboxd sync skipped (upstream blocked or offline):', rssRes.reason?.message);
    return;
  }

  const items = [...rssRes.value.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((m) => m[1]);
  const watched = [];
  const lists = [];
  for (const item of items) {
    const link = safeUrl(getTag(item, 'link'), ORIGIN);
    const title = getTag(item, 'title');
    const pubDate = getTag(item, 'pubDate');
    const desc = getTag(item, 'description');
    if (!link) continue;
    if (link.includes('/list/')) {
      lists.push({
        title: title.slice(0, 140),
        link,
        note: decodeEntities(desc.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')).slice(0, 180),
        pubDate,
      });
    } else {
      const img = desc.match(/<img[^>]+src="([^"]+)"/i);
      const ratingNum = Number(getTag(item, 'letterboxd:memberRating'));
      watched.push({
        title: (getTag(item, 'letterboxd:filmTitle') || title).slice(0, 140),
        year: getTag(item, 'letterboxd:filmYear').replace(/\D/g, '').slice(0, 4),
        rating: Number.isFinite(ratingNum) && ratingNum >= 0.5 && ratingNum <= 5 ? ratingNum : null,
        watchedDate: getTag(item, 'letterboxd:watchedDate').slice(0, 10),
        rewatch: getTag(item, 'letterboxd:rewatch') === 'Yes',
        tmdbId: getTag(item, 'tmdb:movieId').replace(/\D/g, '').slice(0, 12),
        link,
        poster: img ? safeUrl(img[1], ASSET_ORIGIN) : '',
        fallbackPoster: '',
      });
    }
  }
  watched.sort((a, b) => (b.watchedDate || '').localeCompare(a.watchedDate || ''));

  const watchlist = [];
  const seenSlugs = new Set();
  const pushWatchlistItems = (html) => {
    for (const m of html.matchAll(/data-item-name="([^"]+)"[^>]*data-item-slug="([^"]+)"[^>]*data-item-link="([^"]+)"/g)) {
      const name = decodeEntities(m[1]);
      const ym = name.match(/^(.*?)\s*\((\d{4})\)$/);
      const slug = m[2].replace(/[^a-z0-9-]/gi, '').slice(0, 120);
      const link = m[3].startsWith('/film/') ? safeUrl(`${ORIGIN}${m[3]}`, ORIGIN) : '';
      if (slug && link && !seenSlugs.has(slug)) {
        seenSlugs.add(slug);
        watchlist.push({
          title: (ym ? ym[1] : name).slice(0, 140),
          year: ym ? ym[2] : '',
          slug,
          link,
          poster: '',
        });
      }
    }
  };

  const outPath = path.resolve(process.cwd(), 'public', 'letterboxd-live.json');
  let prev = null;
  try {
    if (fs.existsSync(outPath)) {
      prev = JSON.parse(fs.readFileSync(outPath, 'utf8'));
    }
  } catch {
    prev = null;
  }

  let watchlistCount = typeof prev?.watchlistCount === 'number' ? prev.watchlistCount : 64;
  let avatar = typeof prev?.avatar === 'string' ? prev.avatar : '';
  if (watchRes.status === 'fulfilled') {
    const cm = watchRes.value.match(/js-watchlist-count"[^>]*>(\d+)/);
    if (cm) watchlistCount = Number(cm[1]);
    const av = watchRes.value.match(/https:\/\/a\.ltrbxd\.com\/resized\/avatar\/[^"'\s>]+/);
    if (av) avatar = safeUrl(av[0], ASSET_ORIGIN);
    pushWatchlistItems(watchRes.value);

    const maxPages = Math.min(5, Math.max(1, Math.ceil((watchlistCount || watchlist.length) / 28)));
    if (maxPages > 1) {
      const extraPages = await Promise.allSettled(
        Array.from({ length: maxPages - 1 }, (_, i) => fetchText(`${PROFILE_URL}watchlist/page/${i + 2}/`))
      );
      for (const page of extraPages) {
        if (page.status === 'fulfilled') pushWatchlistItems(page.value);
      }
    }
  }

  const finalWatchlist =
    watchlist.length > 0 ? watchlist : Array.isArray(prev?.watchlist) ? prev.watchlist : [];
  if (watchlist.length > 0 && (!watchlistCount || watchlistCount < watchlist.length)) {
    watchlistCount = watchlist.length;
  }

  // Resolve IMDb/Amazon fallback posters for recently watched films & primary posters for watchlist films
  await mapWithConcurrency(watched.slice(0, 30), 6, async (film) => {
    const fallback = await lookupMoviePoster(film.title, film.year);
    if (fallback) film.fallbackPoster = fallback;
  });
  await mapWithConcurrency(finalWatchlist.slice(0, 80), 6, async (film) => {
    if (film.poster) return;
    const poster = await lookupMoviePoster(film.title, film.year);
    if (poster) film.poster = poster;
  });

  const currentYear = String(new Date().getFullYear());
  const thisYearFromRss = watched.filter((f) => f.watchedDate.startsWith(currentYear)).length;
  const stats = {
    films: typeof prev?.stats?.films === 'number' ? prev.stats.films : 565,
    thisYear: thisYearFromRss,
    lists: typeof prev?.stats?.lists === 'number' ? prev.stats.lists : Math.max(11, lists.length),
    following: typeof prev?.stats?.following === 'number' ? prev.stats.following : 6,
    followers: typeof prev?.stats?.followers === 'number' ? prev.stats.followers : 5,
  };
  if (profRes.status === 'fulfilled') {
    if (!avatar) {
      const av = profRes.value.match(/https:\/\/a\.ltrbxd\.com\/resized\/avatar\/[^"'\s>]+/);
      if (av) avatar = safeUrl(av[0], ASSET_ORIGIN);
    }
    const statRe =
      /<a[^>]*href="([^"]+)"[^>]*>[\s\S]*?<span[^>]*class="[^"]*\bvalue\b[^"]*"[^>]*>([\s\S]*?)<\/span>[\s\S]*?<span[^>]*class="[^"]*\bdefinition\b[^"]*"[^>]*>([\s\S]*?)<\/span>[\s\S]*?<\/a>/gi;
    for (const m of profRes.value.matchAll(statRe)) {
      const href = (m[1] || '').toLowerCase();
      const val = parseStatNumber(m[2] || '');
      const def = decodeEntities(m[3] || '').toLowerCase();
      if (val === null) continue;
      if (def === 'films' || href.endsWith(`/${USERNAME}/films/`)) stats.films = val;
      else if (def === 'this year' || href.includes('/films/diary/for/')) stats.thisYear = val;
      else if (def === 'lists' || href.endsWith(`/${USERNAME}/lists/`)) stats.lists = val;
      else if (def === 'following' || href.endsWith(`/${USERNAME}/following/`)) stats.following = val;
      else if (def === 'followers' || href.endsWith(`/${USERNAME}/followers/`)) stats.followers = val;
    }
  }

  const finalLists = lists.length > 0 ? lists : Array.isArray(prev?.lists) ? prev.lists : [];
  const payload = {
    source: 'live',
    updatedAt: new Date().toISOString(),
    username: USERNAME,
    profileUrl: PROFILE_URL,
    avatar,
    stats,
    watchlistCount,
    watched,
    watchlist: finalWatchlist,
    lists: finalLists,
  };

  fs.writeFileSync(outPath, JSON.stringify(payload, null, 2));

  const tsOutPath = path.resolve(process.cwd(), 'src', 'data', 'letterboxdSnapshot.ts');
  const tsPayload = { ...payload, source: 'snapshot' };
  const tsContent = `// Auto-generated by scripts/sync-letterboxd-stats.mjs — bundled fallback for static & server deployments.
export interface LetterboxdFilm {
  title: string;
  year: string;
  rating: number | null;
  watchedDate: string;
  rewatch: boolean;
  tmdbId: string;
  link: string;
  poster: string;
  fallbackPoster?: string;
}

export interface LetterboxdWatchlistItem {
  title: string;
  year: string;
  slug: string;
  link: string;
  poster?: string;
}

export interface LetterboxdList {
  title: string;
  link: string;
  note: string;
  pubDate: string;
}

export interface LetterboxdProfileStats {
  films: number;
  thisYear: number;
  lists: number;
  following: number;
  followers: number;
}

export interface LetterboxdProfileData {
  source: 'live' | 'snapshot';
  updatedAt: string;
  username: string;
  profileUrl: string;
  avatar: string;
  stats: LetterboxdProfileStats;
  watchlistCount: number;
  watched: LetterboxdFilm[];
  watchlist: LetterboxdWatchlistItem[];
  lists: LetterboxdList[];
}

export const LETTERBOXD_SNAPSHOT: LetterboxdProfileData = ${JSON.stringify(tsPayload, null, 2)};
`;
  fs.writeFileSync(tsOutPath, tsContent, 'utf8');
  console.log('Synced Letterboxd stats to public/letterboxd-live.json & src/data/letterboxdSnapshot.ts:', stats);
}

main().catch((err) => {
  console.log('Letterboxd sync skipped:', err.message);
});
