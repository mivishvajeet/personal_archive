import fs from 'node:fs';
import path from 'node:path';

const USERNAME = 'mivishvajeet';
const ORIGIN = 'https://letterboxd.com';
const PROFILE_URL = `${ORIGIN}/${USERNAME}/`;
const ASSET_ORIGIN = 'https://a.ltrbxd.com';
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
      });
    }
  }
  watched.sort((a, b) => (b.watchedDate || '').localeCompare(a.watchedDate || ''));

  const watchlist = [];
  let watchlistCount = 64;
  let avatar = '';
  if (watchRes.status === 'fulfilled') {
    const cm = watchRes.value.match(/js-watchlist-count"[^>]*>(\d+)/);
    if (cm) watchlistCount = Number(cm[1]);
    const av = watchRes.value.match(/https:\/\/a\.ltrbxd\.com\/resized\/avatar\/[^"'\s>]+/);
    if (av) avatar = safeUrl(av[0], ASSET_ORIGIN);
    for (const m of watchRes.value.matchAll(/data-item-name="([^"]+)"[^>]*data-item-slug="([^"]+)"[^>]*data-item-link="([^"]+)"/g)) {
      const name = decodeEntities(m[1]);
      const ym = name.match(/^(.*?)\s*\((\d{4})\)$/);
      const slug = m[2].replace(/[^a-z0-9-]/gi, '').slice(0, 120);
      const link = m[3].startsWith('/film/') ? safeUrl(`${ORIGIN}${m[3]}`, ORIGIN) : '';
      if (slug && link) {
        watchlist.push({
          title: (ym ? ym[1] : name).slice(0, 140),
          year: ym ? ym[2] : '',
          slug,
          link,
        });
      }
    }
  }

  const stats = { films: 565, thisYear: 26, lists: 11, following: 6, followers: 5 };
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

  const outPath = path.resolve(process.cwd(), 'public', 'letterboxd-live.json');
  fs.writeFileSync(
    outPath,
    JSON.stringify(
      {
        source: 'live',
        updatedAt: new Date().toISOString(),
        username: USERNAME,
        profileUrl: PROFILE_URL,
        avatar,
        stats,
        watchlistCount,
        watched,
        watchlist,
        lists,
      },
      null,
      2
    )
  );
  console.log('Synced Letterboxd stats to public/letterboxd-live.json:', stats);
}

main().catch((err) => {
  console.log('Letterboxd sync skipped:', err.message);
});
