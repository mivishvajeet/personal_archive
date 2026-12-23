import type { FavoriteAlbum } from '../data/portfolioData';

export interface AlbumTrack {
  number: number;
  discNumber: number;
  name: string;
  durationMs: number;
  previewUrl: string | null;
}

export interface ResolvedAlbumData {
  collectionId: number;
  collectionName: string;
  artistName: string;
  artworkUrl: string | null;
  releaseYear: string | null;
  genre: string | null;
  trackCount: number;
  collectionViewUrl: string | null;
  tracks: AlbumTrack[];
  fetchedAt: number;
}

const CACHE_KEY = 'vvd_album_cache_v3';
const CACHE_TTL_MS = 14 * 24 * 60 * 60 * 1000; // 14 days
const JSONP_TIMEOUT_MS = 9000;

let memoryCache: Record<string, ResolvedAlbumData> | null = null;
const inflightSearches = new Map<string, Promise<ResolvedAlbumData | null>>();
const inflightTracklists = new Map<string, Promise<ResolvedAlbumData | null>>();

function safeHttpsUrl(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === 'https:' ? parsed.toString() : null;
  } catch {
    return null;
  }
}

function upgradeArtworkUrl(raw: unknown): string | null {
  const safe = safeHttpsUrl(raw);
  if (!safe) return null;
  return safe.replace(/\/\d+x\d+bb\.(jpg|png|webp)$/i, '/600x600bb.$1');
}

function sanitizeCachedAlbum(raw: unknown): ResolvedAlbumData | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Partial<ResolvedAlbumData>;
  if (
    typeof r.collectionId !== 'number' ||
    typeof r.collectionName !== 'string' ||
    typeof r.artistName !== 'string' ||
    typeof r.fetchedAt !== 'number'
  ) {
    return null;
  }
  const tracks: AlbumTrack[] = Array.isArray(r.tracks)
    ? r.tracks
        .filter((t): t is AlbumTrack => Boolean(t) && typeof t.name === 'string')
        .slice(0, 120)
        .map((t, idx) => ({
          number: typeof t.number === 'number' ? t.number : idx + 1,
          discNumber: typeof t.discNumber === 'number' ? t.discNumber : 1,
          name: t.name.slice(0, 160),
          durationMs: typeof t.durationMs === 'number' ? t.durationMs : 0,
          previewUrl: safeHttpsUrl(t.previewUrl),
        }))
    : [];
  return {
    collectionId: r.collectionId,
    collectionName: r.collectionName.slice(0, 160),
    artistName: r.artistName.slice(0, 160),
    artworkUrl: safeHttpsUrl(r.artworkUrl),
    releaseYear: typeof r.releaseYear === 'string' ? r.releaseYear.slice(0, 12) : null,
    genre: typeof r.genre === 'string' ? r.genre.slice(0, 64) : null,
    trackCount: typeof r.trackCount === 'number' ? r.trackCount : tracks.length,
    collectionViewUrl: safeHttpsUrl(r.collectionViewUrl),
    tracks,
    fetchedAt: r.fetchedAt,
  };
}

function loadCache(): Record<string, ResolvedAlbumData> {
  if (memoryCache) return memoryCache;
  if (typeof window === 'undefined') {
    memoryCache = {};
    return memoryCache;
  }
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) {
      memoryCache = {};
      return memoryCache;
    }
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const clean: Record<string, ResolvedAlbumData> = {};
    if (parsed && typeof parsed === 'object') {
      for (const [key, val] of Object.entries(parsed).slice(0, 40)) {
        const sanitized = sanitizeCachedAlbum(val);
        if (sanitized) clean[key] = sanitized;
      }
    }
    memoryCache = clean;
  } catch {
    memoryCache = {};
  }
  return memoryCache;
}

function saveCache(): void {
  if (typeof window === 'undefined' || !memoryCache) return;
  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(memoryCache));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function getCachedAlbum(albumId: string): ResolvedAlbumData | null {
  const cache = loadCache();
  if (!Object.hasOwn(cache, albumId)) return null;
  const entry = cache[albumId];
  if (!entry) return null;
  if (Date.now() - entry.fetchedAt > CACHE_TTL_MS) return null;
  return entry;
}

function jsonpRequest<T>(baseUrl: string, params: Record<string, string>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      reject(new Error('Browser environment required'));
      return;
    }

    const cbName = `__vvdItunesCb_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
    const script = document.createElement('script');
    let settled = false;

    const cleanup = () => {
      if (timeoutId) window.clearTimeout(timeoutId);
      if (script.parentNode) script.parentNode.removeChild(script);
      try {
        delete (window as unknown as Record<string, unknown>)[cbName];
      } catch {
        (window as unknown as Record<string, unknown>)[cbName] = undefined;
      }
    };

    const timeoutId = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new Error('Music lookup timed out'));
    }, JSONP_TIMEOUT_MS);

    (window as unknown as Record<string, unknown>)[cbName] = (payload: T) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(payload);
    };

    script.onerror = () => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new Error('Could not reach music catalog'));
    };

    const query = new URLSearchParams({ ...params, callback: cbName });
    script.src = `${baseUrl}?${query.toString()}`;
    script.async = true;
    document.head.appendChild(script);
  });
}

interface ItunesSearchResult {
  wrapperType?: string;
  kind?: string;
  collectionId?: number;
  collectionName?: string;
  artistName?: string;
  artworkUrl100?: string;
  releaseDate?: string;
  primaryGenreName?: string;
  trackCount?: number;
  collectionViewUrl?: string;
  trackNumber?: number;
  discNumber?: number;
  trackName?: string;
  trackTimeMillis?: number;
  previewUrl?: string;
}

interface ItunesResponse {
  resultCount: number;
  results: ItunesSearchResult[];
}

function normalizeToken(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function pickBestCollection(
  results: ItunesSearchResult[],
  album: FavoriteAlbum
): ItunesSearchResult | null {
  const collections = results.filter((r) => r.collectionId && r.collectionName);
  if (collections.length === 0) return null;

  const targetTitle = normalizeToken(album.title);
  const targetArtist = normalizeToken(album.artist.split('·')[0] ?? album.artist);
  const targetYear = album.year.slice(0, 4);

  let best = collections[0];
  let bestScore = -1;

  for (const item of collections) {
    let score = 0;
    const itemTitle = normalizeToken(item.collectionName ?? '');
    const itemArtist = normalizeToken(item.artistName ?? '');
    const itemYear = (item.releaseDate ?? '').slice(0, 4);

    if (itemTitle === targetTitle) score += 8;
    else if (itemTitle.includes(targetTitle) || targetTitle.includes(itemTitle)) score += 5;
    else {
      const targetWords = targetTitle.split(' ').filter((w) => w.length > 2);
      const matches = targetWords.filter((w) => itemTitle.includes(w)).length;
      score += matches * 1.5;
    }

    if (itemArtist.includes(targetArtist) || targetArtist.includes(itemArtist)) {
      score += 5;
    } else {
      const artistWords = targetArtist.split(' ').filter((w) => w.length > 2);
      score += artistWords.filter((w) => itemArtist.includes(w)).length * 2;
    }

    if (itemYear === targetYear) score += 2.5;
    if ((item.trackCount ?? 0) >= 6) score += 1.5;
    else if ((item.trackCount ?? 0) <= 2) score -= 4;
    if ((item.collectionName ?? '').toLowerCase().includes('karaoke')) score -= 12;
    if ((item.collectionName ?? '').toLowerCase().includes('tribute')) score -= 12;
    if ((item.collectionName ?? '').toLowerCase().includes('instrumental')) score -= 4;

    if (score > bestScore) {
      bestScore = score;
      best = item;
    }
  }

  return best;
}

function buildResolvedFromLookup(
  items: ItunesSearchResult[],
  album: FavoriteAlbum,
  fallbackId: number
): ResolvedAlbumData | null {
  if (items.length === 0) return null;
  const collection = items.find((r) => r.wrapperType === 'collection') ?? items[0];
  const tracks: AlbumTrack[] = items
    .filter((r) => r.wrapperType === 'track' && (r.kind === 'song' || r.trackName))
    .map((t, idx) => ({
      number: t.trackNumber ?? idx + 1,
      discNumber: t.discNumber ?? 1,
      name: t.trackName ?? `Track ${idx + 1}`,
      durationMs: typeof t.trackTimeMillis === 'number' ? t.trackTimeMillis : 0,
      previewUrl: safeHttpsUrl(t.previewUrl),
    }))
    .sort((a, b) => a.discNumber - b.discNumber || a.number - b.number);

  const artworkUrl = upgradeArtworkUrl(collection?.artworkUrl100);
  if (!artworkUrl && tracks.length === 0) return null;

  return {
    collectionId: collection?.collectionId ?? fallbackId,
    collectionName: collection?.collectionName ?? album.title,
    artistName: collection?.artistName ?? album.artist,
    artworkUrl,
    releaseYear: collection?.releaseDate ? collection.releaseDate.slice(0, 4) : album.year,
    genre: collection?.primaryGenreName ?? null,
    trackCount: tracks.length > 0 ? tracks.length : collection?.trackCount ?? 0,
    collectionViewUrl: safeHttpsUrl(collection?.collectionViewUrl),
    tracks,
    fetchedAt: Date.now(),
  };
}

async function lookupCollectionById(
  collectionId: number,
  album: FavoriteAlbum
): Promise<ResolvedAlbumData | null> {
  const countries = album.country === 'IN' ? ['IN', 'US'] : ['US', 'IN'];

  for (const country of countries) {
    try {
      const res = await jsonpRequest<ItunesResponse>('https://itunes.apple.com/lookup', {
        id: String(collectionId),
        entity: 'song',
        limit: '200',
        country,
      });
      const resolved = buildResolvedFromLookup(res.results ?? [], album, collectionId);
      if (resolved && (resolved.tracks.length > 0 || resolved.artworkUrl)) {
        loadCache()[album.id] = resolved;
        saveCache();
        return resolved;
      }
    } catch {
      // Fallback to next storefront
    }
  }

  return null;
}

export async function searchAlbumMetadata(album: FavoriteAlbum): Promise<ResolvedAlbumData | null> {
  const cached = getCachedAlbum(album.id);
  if (cached && cached.artworkUrl && (!album.itunesId || cached.collectionId === album.itunesId)) {
    return cached;
  }

  const existing = inflightSearches.get(album.id);
  if (existing) return existing;

  const promise = (async () => {
    if (album.itunesId) {
      const direct = await lookupCollectionById(album.itunesId, album);
      if (direct) return direct;
    }

    const primaryArtist = album.artist.split('·')[0]?.trim() ?? album.artist;
    const term = album.searchQuery ?? `${album.title} ${primaryArtist}`;
    const countries = album.country === 'IN' ? ['IN', 'US'] : ['US', 'IN'];

    for (const country of countries) {
      try {
        const res = await jsonpRequest<ItunesResponse>('https://itunes.apple.com/search', {
          term,
          media: 'music',
          entity: 'album',
          limit: '8',
          country,
        });
        const best = pickBestCollection(res.results ?? [], album);
        if (best && best.collectionId) {
          const prev = loadCache()[album.id];
          const record: ResolvedAlbumData = {
            collectionId: best.collectionId,
            collectionName: best.collectionName ?? album.title,
            artistName: best.artistName ?? album.artist,
            artworkUrl: upgradeArtworkUrl(best.artworkUrl100) ?? prev?.artworkUrl ?? null,
            releaseYear: best.releaseDate ? best.releaseDate.slice(0, 4) : album.year,
            genre: best.primaryGenreName ?? null,
            trackCount: best.trackCount ?? prev?.trackCount ?? 0,
            collectionViewUrl: safeHttpsUrl(best.collectionViewUrl),
            tracks: prev?.collectionId === best.collectionId ? prev.tracks : [],
            fetchedAt: Date.now(),
          };
          loadCache()[album.id] = record;
          saveCache();
          return record;
        }
      } catch {
        // Try next storefront cleanly
      }
    }

    return cached ?? null;
  })().finally(() => {
    inflightSearches.delete(album.id);
  });

  inflightSearches.set(album.id, promise);
  return promise;
}

export async function fetchAlbumWithTracks(album: FavoriteAlbum): Promise<ResolvedAlbumData | null> {
  const cached = getCachedAlbum(album.id);
  if (
    cached &&
    cached.tracks.length > 0 &&
    cached.artworkUrl &&
    (!album.itunesId || cached.collectionId === album.itunesId)
  ) {
    return cached;
  }

  const existing = inflightTracklists.get(album.id);
  if (existing) return existing;

  const promise = (async () => {
    if (album.itunesId) {
      const direct = await lookupCollectionById(album.itunesId, album);
      if (direct && direct.tracks.length > 0) return direct;
    }

    let base = cached;
    if (!base || !base.collectionId) {
      base = await searchAlbumMetadata(album);
    }
    if (!base || !base.collectionId) return null;
    if (base.tracks.length > 0) return base;

    const full = await lookupCollectionById(base.collectionId, album);
    return full ?? base;
  })().finally(() => {
    inflightTracklists.delete(album.id);
  });

  inflightTracklists.set(album.id, promise);
  return promise;
}

export function formatTrackDuration(ms: number): string {
  if (!Number.isFinite(ms) || ms <= 0) return '--:--';
  const totalSec = Math.round(ms / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function preloadAlbumCovers(
  albums: FavoriteAlbum[],
  onResolved: (albumId: string, data: ResolvedAlbumData) => void,
  isCancelled: () => boolean
): void {
  const queue = albums.filter((a) => {
    const c = getCachedAlbum(a.id);
    if (c?.artworkUrl) {
      onResolved(a.id, c);
      return false;
    }
    return true;
  });

  let idx = 0;
  const concurrency = 3;

  const runNext = async () => {
    while (idx < queue.length && !isCancelled()) {
      const item = queue[idx];
      idx += 1;
      const resolved = await searchAlbumMetadata(item);
      if (resolved && !isCancelled()) {
        onResolved(item.id, resolved);
      }
    }
  };

  for (let i = 0; i < Math.min(concurrency, queue.length); i += 1) {
    void runNext();
  }
}
