import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Film,
  Grid,
  List,
  RefreshCw,
  Search,
} from 'lucide-react';
import type { InterestItem } from '../data/portfolioData';
import { handleSmoothImgLoad, smoothImgRef } from '../utils/imagePreload';
import {
  LETTERBOXD_SNAPSHOT,
  LetterboxdProfileData,
} from '../data/letterboxdSnapshot';
import { CinemaArticlesSection } from './CinemaArticlesSection';

interface CinemaRoomProps {
  cinemaInterest?: InterestItem;
  letterboxdUrl: string;
  onOpenCaseStudy: (slug: string) => void;
}

type WatchViewMode = 'posters' | 'ledger';
type DecadeFilter = 'all' | '2020s' | '2010s' | 'classic';

function formatWatchedDate(iso: string): string {
  if (!iso) return '';
  const match = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return iso;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
  }).format(date);
}

function renderRatingGlyphs(rating: number | null): string {
  if (rating === null || !Number.isFinite(rating)) return '';
  const full = Math.floor(rating);
  const half = rating - full >= 0.5;
  return `${'★'.repeat(Math.max(0, Math.min(5, full)))}${half ? '½' : ''}`;
}

function isJsonResponse(res: Response): boolean {
  const ct = res.headers.get('content-type') || '';
  return ct.toLowerCase().includes('application/json');
}

function isAllowedExternalUrl(raw: unknown, hosts: readonly string[]): raw is string {
  if (typeof raw !== 'string' || !raw.startsWith('https://')) return false;
  try {
    const parsed = new URL(raw);
    return (
      parsed.protocol === 'https:' &&
      hosts.some((h) => parsed.hostname === h || parsed.hostname.endsWith(`.${h}`))
    );
  } catch {
    return false;
  }
}

const LETTERBOXD_LINK_HOSTS = ['letterboxd.com', 'boxd.it'] as const;
const POSTER_IMAGE_HOSTS = [
  'ltrbxd.com',
  'letterboxd.com',
  'media-amazon.com',
  'ssl-images-amazon.com',
] as const;

const SNAPSHOT_WATCHLIST_POSTERS: Record<string, string> = Object.fromEntries(
  LETTERBOXD_SNAPSHOT.watchlist
    .filter((item) => Boolean(item.poster))
    .map((item) => [item.slug, item.poster as string])
);

const SNAPSHOT_WATCHED_FALLBACKS: Record<string, string> = Object.fromEntries(
  LETTERBOXD_SNAPSHOT.watched
    .filter((item) => Boolean(item.fallbackPoster))
    .map((item) => [item.link, item.fallbackPoster as string])
);

export const CinemaRoom: React.FC<CinemaRoomProps> = ({
  cinemaInterest,
  letterboxdUrl,
  onOpenCaseStudy,
}) => {
  const [feed, setFeed] = useState<LetterboxdProfileData>(LETTERBOXD_SNAPSHOT);
  const [syncing, setSyncing] = useState(false);

  // Real poster artwork map (seeded immediately from verified snapshot so static deploys render covers at 0ms)
  const [watchlistPosters, setWatchlistPosters] = useState<Record<string, string>>(
    () => ({ ...SNAPSHOT_WATCHLIST_POSTERS })
  );
  const watchlistBatchLoadedRef = useRef<Set<string>>(new Set());

  // Interactive UI controls
  const [watchView, setWatchView] = useState<WatchViewMode>('posters');
  const [watchlistQuery, setWatchlistQuery] = useState('');
  const [decadeFilter, setDecadeFilter] = useState<DecadeFilter>('all');
  const [showAllWatchlist, setShowAllWatchlist] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [brokenPosters, setBrokenPosters] = useState<Record<string, boolean>>({});
  const [watchedFallbacks, setWatchedFallbacks] = useState<Record<string, string>>({});
  const [useWatchedFallback, setUseWatchedFallback] = useState<Record<string, boolean>>({});
  const watchedFallbackTriedRef = useRef<Set<string>>(new Set());

  const sanitizeStatNum = (raw: unknown, fallback: number): number =>
    typeof raw === 'number' && Number.isFinite(raw) && raw >= 0 && raw <= 1000000
      ? Math.floor(raw)
      : fallback;

  const applyFeedPayload = (data: Partial<LetterboxdProfileData> | null | undefined): boolean => {
    if (!data || !Array.isArray(data.watched) || data.watched.length === 0) return false;
    const sanitizedWatched = data.watched
      .filter((item) => item && typeof item.title === 'string' && isAllowedExternalUrl(item.link, LETTERBOXD_LINK_HOSTS))
      .slice(0, 60)
      .map((item) => ({
        ...item,
        poster: isAllowedExternalUrl(item.poster, POSTER_IMAGE_HOSTS) ? item.poster : '',
        fallbackPoster: isAllowedExternalUrl(item.fallbackPoster, POSTER_IMAGE_HOSTS)
          ? item.fallbackPoster
          : SNAPSHOT_WATCHED_FALLBACKS[item.link] || '',
      }));
    if (sanitizedWatched.length === 0) return false;

    const sanitizedWatchlist = Array.isArray(data.watchlist)
      ? data.watchlist
          .filter((item) => item && typeof item.title === 'string' && isAllowedExternalUrl(item.link, LETTERBOXD_LINK_HOSTS))
          .slice(0, 200)
          .map((item) => ({
            ...item,
            poster: isAllowedExternalUrl(item.poster, POSTER_IMAGE_HOSTS)
              ? item.poster
              : SNAPSHOT_WATCHLIST_POSTERS[item.slug] || '',
          }))
      : [];

    const incomingWatchlistPosters: Record<string, string> = {};
    for (const item of sanitizedWatchlist) {
      if (item.poster) {
        incomingWatchlistPosters[item.slug] = item.poster;
      }
    }
    if (Object.keys(incomingWatchlistPosters).length > 0) {
      setWatchlistPosters((prev) => ({ ...prev, ...incomingWatchlistPosters }));
    }

    const sanitizedLists = Array.isArray(data.lists)
      ? data.lists
          .filter((item) => item && typeof item.title === 'string' && isAllowedExternalUrl(item.link, LETTERBOXD_LINK_HOSTS))
          .slice(0, 24)
      : [];

    const rawStats = data.stats && typeof data.stats === 'object' ? data.stats : undefined;
    const stats = {
      films: sanitizeStatNum(rawStats?.films, LETTERBOXD_SNAPSHOT.stats.films),
      thisYear: sanitizeStatNum(rawStats?.thisYear, LETTERBOXD_SNAPSHOT.stats.thisYear),
      lists: sanitizeStatNum(rawStats?.lists, LETTERBOXD_SNAPSHOT.stats.lists),
      following: sanitizeStatNum(rawStats?.following, LETTERBOXD_SNAPSHOT.stats.following),
      followers: sanitizeStatNum(rawStats?.followers, LETTERBOXD_SNAPSHOT.stats.followers),
    };

    setFeed({
      source: data.source === 'live' ? 'live' : 'snapshot',
      updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : new Date().toISOString(),
      username: typeof data.username === 'string' ? data.username.slice(0, 48) : 'mivishvajeet',
      profileUrl: isAllowedExternalUrl(data.profileUrl, LETTERBOXD_LINK_HOSTS)
        ? data.profileUrl
        : letterboxdUrl,
      avatar: isAllowedExternalUrl(data.avatar, POSTER_IMAGE_HOSTS)
        ? data.avatar
        : LETTERBOXD_SNAPSHOT.avatar,
      stats,
      watchlistCount:
        typeof data.watchlistCount === 'number' && data.watchlistCount > 0
          ? data.watchlistCount
          : LETTERBOXD_SNAPSHOT.watchlistCount,
      watched: sanitizedWatched,
      watchlist: sanitizedWatchlist.length > 0 ? sanitizedWatchlist : LETTERBOXD_SNAPSHOT.watchlist,
      lists: sanitizedLists.length > 0 ? sanitizedLists : LETTERBOXD_SNAPSHOT.lists,
    });
    return true;
  };

  const fetchLiveLetterboxd = async (forceRefresh = false) => {
    setSyncing(true);
    try {
      const apiUrl = forceRefresh ? '/api/letterboxd?refresh=1' : '/api/letterboxd';
      const res = await fetch(apiUrl, {
        headers: { Accept: 'application/json' },
        cache: 'no-store',
      });
      if (res.ok && isJsonResponse(res)) {
        const data = (await res.json()) as Partial<LetterboxdProfileData>;
        if (data.source === 'live' && applyFeedPayload(data)) {
          return;
        }
      }
      // Static GitHub Pages fallback: read same-origin snapshot refreshed on build & daily schedule
      const staticUrl = `${import.meta.env.BASE_URL}letterboxd-live.json${forceRefresh ? `?t=${Date.now()}` : ''}`;
      const staticRes = await fetch(staticUrl, {
        headers: { Accept: 'application/json' },
        cache: 'no-store',
      });
      if (staticRes.ok && isJsonResponse(staticRes)) {
        const staticData = (await staticRes.json()) as Partial<LetterboxdProfileData>;
        applyFeedPayload(staticData);
      }
    } catch {
      // Quietly remain on verified snapshot if offline
    } finally {
      setSyncing(false);
    }
  };

  useEffect(() => {
    void fetchLiveLetterboxd();
  }, []);

  // Fetch real movie posters for any Watchlist items not already resolved in snapshot/live JSON
  const loadWatchlistPosterBatch = async (
    offset: number,
    limit: number,
    watchlistItems: LetterboxdProfileData['watchlist']
  ) => {
    const slice = watchlistItems.slice(offset, offset + limit);
    const missingAny = slice.some(
      (item) => !item.poster && !watchlistPosters[item.slug]
    );
    if (!missingAny) return;

    const batchKey = `${offset}:${limit}`;
    if (watchlistBatchLoadedRef.current.has(batchKey)) return;
    watchlistBatchLoadedRef.current.add(batchKey);
    try {
      const res = await fetch(`/api/watchlist-posters?offset=${offset}&limit=${limit}`);
      if (!res.ok || !isJsonResponse(res)) {
        watchlistBatchLoadedRef.current.delete(batchKey);
        return;
      }
      const data = (await res.json()) as { posters?: Record<string, string> };
      if (data.posters && typeof data.posters === 'object') {
        const cleanPosters: Record<string, string> = {};
        for (const [slug, url] of Object.entries(data.posters)) {
          if (typeof slug === 'string' && isAllowedExternalUrl(url, POSTER_IMAGE_HOSTS)) {
            cleanPosters[slug] = url;
          }
        }
        if (Object.keys(cleanPosters).length > 0) {
          setWatchlistPosters((prev) => ({ ...prev, ...cleanPosters }));
        }
      }
    } catch {
      watchlistBatchLoadedRef.current.delete(batchKey);
    }
  };

  useEffect(() => {
    void loadWatchlistPosterBatch(0, 18, feed.watchlist);
  }, [feed.watchlist]);

  useEffect(() => {
    if (showAllWatchlist || watchlistQuery.trim().length > 0 || decadeFilter !== 'all') {
      void loadWatchlistPosterBatch(18, 48, feed.watchlist);
    }
  }, [showAllWatchlist, watchlistQuery, decadeFilter, feed.watchlist]);

  const handleWatchedPosterError = async (film: LetterboxdProfileData['watched'][number]) => {
    const preResolvedFallback = film.fallbackPoster || watchedFallbacks[film.link];
    if (!useWatchedFallback[film.link] && preResolvedFallback && preResolvedFallback !== film.poster) {
      setUseWatchedFallback((prev) => ({ ...prev, [film.link]: true }));
      return;
    }

    if (!watchedFallbackTriedRef.current.has(film.link)) {
      watchedFallbackTriedRef.current.add(film.link);
      try {
        const params = new URLSearchParams({ title: film.title, year: film.year || '' });
        const res = await fetch(`/api/movie-poster?${params.toString()}`);
        if (res.ok && isJsonResponse(res)) {
          const data = (await res.json()) as { poster?: string | null };
          if (
            data.poster &&
            isAllowedExternalUrl(data.poster, POSTER_IMAGE_HOSTS) &&
            data.poster !== film.poster
          ) {
            setWatchedFallbacks((prev) => ({ ...prev, [film.link]: data.poster as string }));
            setUseWatchedFallback((prev) => ({ ...prev, [film.link]: true }));
            return;
          }
        }
      } catch {
        // Ignore fallback lookup errors on static hosting
      }
    }

    setBrokenPosters((prev) => ({ ...prev, [film.link]: true }));
  };

  const filteredWatchlist = useMemo(() => {
    const q = watchlistQuery.trim().toLowerCase();
    return feed.watchlist.filter((item) => {
      if (q && !item.title.toLowerCase().includes(q) && !item.year.includes(q)) {
        return false;
      }
      const yr = Number(item.year);
      if (decadeFilter === '2020s') return yr >= 2020;
      if (decadeFilter === '2010s') return yr >= 2010 && yr < 2020;
      if (decadeFilter === 'classic') return yr > 0 && yr < 2010;
      return true;
    });
  }, [feed.watchlist, watchlistQuery, decadeFilter]);

  const displayedWatchlist = useMemo(() => {
    if (showAllWatchlist || watchlistQuery.trim().length > 0 || decadeFilter !== 'all') {
      return filteredWatchlist;
    }
    return filteredWatchlist.slice(0, 18);
  }, [filteredWatchlist, showAllWatchlist, watchlistQuery, decadeFilter]);

  const updatedDateLabel = useMemo(() => {
    const d = new Date(feed.updatedAt);
    if (Number.isNaN(d.getTime())) return '';
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
    }).format(d);
  }, [feed.updatedAt]);

  return (
    <div className="space-y-10">
      {/* Editorial Masthead — Purely Dynamic Letterboxd Profile */}
      <header className="space-y-5 border-b border-[var(--border-subtle)] pb-7">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <h3 className="font-serif-editorial text-[42px] sm:text-[54px] leading-[0.96] tracking-[-0.028em] text-[var(--text-primary)]">
              Cinema
            </h3>
            <p className="font-sans text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--text-muted)]">
              LONG LIVE CINEMA
            </p>
          </div>

          <div className="flex flex-col sm:items-end gap-1.5 shrink-0">
            <a
              href={feed.profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="Open Letterboxd"
              data-cursor-icon="external"
              className="group inline-flex items-center gap-2 text-[13px] text-[var(--text-primary)] transition-opacity hover:opacity-75"
            >
              {feed.avatar && !avatarFailed ? (
                <img
                  src={feed.avatar}
                  alt="Letterboxd avatar"
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarFailed(true)}
                  className="size-5 rounded-full object-cover"
                />
              ) : (
                <span className="inline-flex size-5 items-center justify-center rounded-full bg-[var(--text-primary)] font-sans text-[9px] font-semibold text-[var(--bg-canvas)]">
                  V
                </span>
              )}
              <span className="font-sans text-[12.5px] font-medium tracking-[-0.01em] underline-offset-4 group-hover:underline">
                @{feed.username}
              </span>
              <ArrowUpRight
                className="size-3.5 text-[var(--text-muted)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--text-primary)]"
                aria-hidden="true"
              />
            </a>

            <button
              type="button"
              onClick={() => void fetchLiveLetterboxd(true)}
              disabled={syncing}
              aria-label="Refresh Letterboxd feed"
              title={
                feed.source === 'live'
                  ? `Live Letterboxd feed synced ${updatedDateLabel}`
                  : `Snapshot from ${updatedDateLabel} · Click to refresh`
              }
              className="inline-flex items-center gap-1.5 font-sans text-[11px] text-[var(--text-faint)] hover:text-[var(--text-primary)] transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw
                className={`size-2.5 ${syncing ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>
                {syncing
                  ? 'Syncing…'
                  : feed.source === 'live'
                    ? `Live · ${updatedDateLabel}`
                    : `Updated ${updatedDateLabel}`}
              </span>
            </button>
          </div>
        </div>

        {/* Personal Reflection on Cinema — upright creative typographic statement */}
        <blockquote className="max-w-[62ch] space-y-3 pt-1 not-italic">
          <div className="space-y-1">
            <span className="block font-sans text-[10.5px] sm:text-[11px] font-medium uppercase tracking-[0.26em] text-[var(--text-muted)]">
              Cinema gave me an escape route
            </span>
            <p className="font-serif-editorial not-italic text-[24px] sm:text-[30px] leading-[1.14] tracking-[-0.02em] text-[var(--text-primary)]">
              a place to imagine
              <span aria-hidden="true" className="mx-2 text-[var(--text-faint)]">·</span>
              to see
              <span aria-hidden="true" className="mx-2 text-[var(--text-faint)]">·</span>
              and to <span className="text-[var(--accent)]">feel</span>
              <span className="text-[var(--text-faint)]">.</span>
            </p>
          </div>
          <p className="not-italic text-[14px] sm:text-[14.5px] leading-[1.72] text-[var(--text-secondary)]">
            To me, the art of cinema is the same as the art of painting. The artist takes a 2D medium and gives you the illusion of depth. If you look at any of the great paintings, you have the illusion of depth, which is part of the art. It is the same with great movies.
          </p>
        </blockquote>

        {/* Live Letterboxd Profile Stats */}
        <div
          aria-label="Letterboxd profile statistics"
          className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-sans text-[11.5px] font-medium tabular-nums text-[var(--text-muted)]"
        >
          {(
            [
              { label: 'Films', value: feed.stats.films, href: `${feed.profileUrl}films/` },
              {
                label: 'This year',
                value: feed.stats.thisYear,
                href: `${feed.profileUrl}films/diary/for/${new Date().getFullYear()}/`,
              },
              { label: 'Lists', value: feed.stats.lists, href: `${feed.profileUrl}lists/` },
              { label: 'Following', value: feed.stats.following, href: `${feed.profileUrl}following/` },
              { label: 'Followers', value: feed.stats.followers, href: `${feed.profileUrl}followers/` },
            ] as const
          ).map((stat, idx) => (
            <React.Fragment key={stat.label}>
              {idx > 0 && (
                <span aria-hidden="true" className="text-[var(--text-faint)]">
                  ·
                </span>
              )}
              <a
                href={stat.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-baseline gap-1 hover:text-[var(--text-primary)] hover:underline underline-offset-4 transition-colors"
              >
                <span className="text-[var(--text-primary)]">{stat.value}</span>
                <span>{stat.label}</span>
              </a>
            </React.Fragment>
          ))}
        </div>
      </header>

      {/* 1. RECENTLY WATCHED — Live Letterboxd Posters */}
      <section aria-labelledby="cinema-watched-heading" className="space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            <Film className="size-3.5 text-[var(--text-muted)]" aria-hidden="true" />
            <h4
              id="cinema-watched-heading"
              className="text-[13px] font-medium tracking-[-0.01em] text-[var(--text-primary)]"
            >
              Recently watched
            </h4>
            <span className="font-sans text-[11px] text-[var(--text-faint)] tabular-nums">
              · {feed.watched.length}
            </span>
          </div>

          <div
            role="group"
            aria-label="Recently watched display mode"
            className="flex items-center gap-3 font-sans text-[11px] font-medium"
          >
            <button
              type="button"
              onClick={() => setWatchView('posters')}
              aria-pressed={watchView === 'posters'}
              className={`inline-flex items-center gap-1 cursor-pointer transition-colors ${
                watchView === 'posters'
                  ? 'text-[var(--text-primary)] underline underline-offset-4'
                  : 'text-[var(--text-faint)] hover:text-[var(--text-secondary)]'
              }`}
            >
              <Grid className="size-3" aria-hidden="true" />
              <span>Posters</span>
            </button>
            <button
              type="button"
              onClick={() => setWatchView('ledger')}
              aria-pressed={watchView === 'ledger'}
              className={`inline-flex items-center gap-1 cursor-pointer transition-colors ${
                watchView === 'ledger'
                  ? 'text-[var(--text-primary)] underline underline-offset-4'
                  : 'text-[var(--text-faint)] hover:text-[var(--text-secondary)]'
              }`}
            >
              <List className="size-3" aria-hidden="true" />
              <span>Diary</span>
            </button>
          </div>
        </div>

        {watchView === 'posters' ? (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-x-2 gap-y-2.5 sm:gap-x-2.5 sm:gap-y-3.5">
            {feed.watched.map((film) => {
              const stars = renderRatingGlyphs(film.rating);
              const posterBroken = Boolean(brokenPosters[film.link]);
              const activePosterSrc = useWatchedFallback[film.link]
                ? watchedFallbacks[film.link] || film.fallbackPoster || ''
                : film.poster || film.fallbackPoster || '';
              return (
                <a
                  key={film.link}
                  href={film.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor={film.rating ? `${film.rating} / 5` : 'Open film'}
                  data-cursor-icon="film"
                  className="group flex flex-col gap-1"
                >
                  <div className="relative aspect-[2/3] w-full overflow-hidden rounded-[4px] sm:rounded-[5px] border border-[var(--border-subtle)] bg-[var(--bg-secondary)]">
                    {activePosterSrc && !posterBroken ? (
                      <img
                        ref={smoothImgRef}
                        onLoad={handleSmoothImgLoad}
                        src={activePosterSrc}
                        alt={`${film.title} (${film.year}) poster`}
                        loading="eager"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onError={() => void handleWatchedPosterError(film)}
                        className="img-smooth absolute inset-0 block h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col justify-between bg-[var(--bg-surface)] p-2 sm:p-2.5 text-left">
                        <span className="font-sans text-[9px] font-medium text-[var(--text-muted)] tabular-nums">
                          {film.year}
                        </span>
                        <span className="font-serif-editorial text-[13px] sm:text-[15px] leading-[1.1] text-[var(--text-primary)]">
                          {film.title}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-0.5 min-w-0">
                    <p className="truncate text-[10px] sm:text-[11px] font-medium leading-tight text-[var(--text-primary)] group-hover:underline underline-offset-2">
                      {film.title}
                    </p>
                    <p className="flex items-center justify-between gap-1 font-sans text-[9px] sm:text-[9.5px] text-[var(--text-muted)] tabular-nums">
                      <span className="truncate">
                        {film.watchedDate ? formatWatchedDate(film.watchedDate) : film.year}
                      </span>
                      {stars && (
                        <span className="text-[var(--text-primary)] tracking-tighter shrink-0">
                          {stars}
                        </span>
                      )}
                    </p>
                  </div>
                </a>
              );
            })}
          </div>
        ) : (
          <div className="divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
            {feed.watched.map((film) => {
              const stars = renderRatingGlyphs(film.rating);
              return (
                <a
                  key={film.link}
                  href={film.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-4 py-2.5 text-[13px] hover:bg-[var(--bg-surface)] px-2 -mx-2 rounded-[6px] transition-colors"
                >
                  <div className="flex min-w-0 items-baseline gap-3">
                    <span className="w-12 shrink-0 font-sans text-[10.5px] font-medium text-[var(--text-faint)] tabular-nums">
                      {formatWatchedDate(film.watchedDate) || '—'}
                    </span>
                    <span className="truncate font-serif-editorial text-[18px] leading-tight text-[var(--text-primary)]">
                      {film.title}
                    </span>
                    <span className="hidden sm:inline shrink-0 font-sans text-[10.5px] text-[var(--text-muted)] tabular-nums">
                      {film.year}
                    </span>
                  </div>

                  <div className="flex shrink-0 items-center gap-2.5 font-sans text-[11px] font-medium">
                    {stars ? (
                      <span className="text-[var(--text-primary)] tabular-nums">{stars}</span>
                    ) : (
                      <span className="text-[var(--text-faint)]">Logged</span>
                    )}
                    <ArrowUpRight
                      className="size-3 text-[var(--text-faint)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--text-primary)]"
                      aria-hidden="true"
                    />
                  </div>
                </a>
              );
            })}
          </div>
        )}
      </section>

      {/* 3. WATCHLIST — Real Movie Covers Grid (64 Films) */}
      <section aria-labelledby="cinema-watchlist-heading" className="space-y-4 border-t border-[var(--border-subtle)] pt-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="space-y-0.5">
            <h4
              id="cinema-watchlist-heading"
              className="font-serif-editorial text-[24px] sm:text-[26px] leading-[1.08] text-[var(--text-primary)]"
            >
              Watchlist
            </h4>
            <p className="font-sans text-[11px] text-[var(--text-faint)] tabular-nums">
              {filteredWatchlist.length} of {feed.watchlistCount} films queued
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="relative flex items-center">
              <Search
                className="pointer-events-none absolute left-2.5 size-3 text-[var(--text-faint)]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={watchlistQuery}
                onChange={(e) => setWatchlistQuery(e.target.value)}
                placeholder="Filter title or year"
                className="h-10 sm:h-8 w-44 sm:w-48 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-7 pr-3 text-[16px] sm:text-[12px] text-[var(--text-primary)] placeholder:text-[var(--text-faint)] focus:border-[var(--border-strong)] focus:outline-none"
              />
            </label>

            <div className="flex items-center gap-2.5 font-sans text-[11px] font-medium">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: '2020s', label: '2020s' },
                  { id: '2010s', label: '2010s' },
                  { id: 'classic', label: 'Pre-2010' },
                ] as Array<{ id: DecadeFilter; label: string }>
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDecadeFilter(opt.id)}
                  className={`inline-flex min-h-[40px] sm:min-h-0 items-center cursor-pointer transition-colors whitespace-nowrap ${
                    decadeFilter === opt.id
                      ? 'text-[var(--text-primary)] underline underline-offset-4'
                      : 'text-[var(--text-faint)] hover:text-[var(--text-secondary)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-x-2 gap-y-2.5 sm:gap-x-2.5 sm:gap-y-3.5">
          {displayedWatchlist.map((film, idx) => {
            const posterUrl = watchlistPosters[film.slug] || film.poster || '';
            const isBroken = Boolean(brokenPosters[`wl:${film.slug}`]);
            return (
              <a
                key={film.slug}
                href={film.link}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col gap-1"
              >
                <div className="relative aspect-[2/3] w-full overflow-hidden rounded-[4px] sm:rounded-[5px] border border-[var(--border-subtle)] bg-[var(--bg-secondary)] transition-colors group-hover:border-[var(--border-strong)]">
                  {posterUrl && !isBroken ? (
                    <img
                      ref={smoothImgRef}
                      onLoad={handleSmoothImgLoad}
                      src={posterUrl}
                      alt={`${film.title} (${film.year}) poster`}
                      loading={idx < 12 ? 'eager' : 'lazy'}
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setBrokenPosters((prev) => ({ ...prev, [`wl:${film.slug}`]: true }))
                      }
                      className="img-smooth absolute inset-0 block h-full w-full object-cover transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col justify-between bg-[var(--bg-surface)] p-1.5 sm:p-2 text-left">
                      <span className="font-sans text-[9px] font-medium text-[var(--text-muted)] tabular-nums">
                        {film.year || String(idx + 1).padStart(2, '0')}
                      </span>
                      <p className="font-serif-editorial text-[12px] sm:text-[13px] leading-[1.1] text-[var(--text-primary)] line-clamp-4">
                        {film.title}
                      </p>
                    </div>
                  )}
                </div>
                <p className="truncate text-[10px] sm:text-[11px] leading-tight text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]">
                  {film.title}
                </p>
              </a>
            );
          })}
        </div>

        {filteredWatchlist.length > 18 &&
          watchlistQuery.trim().length === 0 &&
          decadeFilter === 'all' && (
            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={() => setShowAllWatchlist((prev) => !prev)}
                className="inline-flex h-10 sm:h-8 items-center rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 font-sans text-[11px] font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] cursor-pointer"
              >
                {showAllWatchlist
                  ? 'Show fewer'
                  : `Show all ${filteredWatchlist.length} films`}
              </button>

              <a
                href={`${feed.profileUrl}watchlist/`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-sans text-[11px] font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
              >
                <span>Letterboxd</span>
                <ArrowUpRight className="size-3" aria-hidden="true" />
              </a>
            </div>
          )}
      </section>

      {/* 4. CURATED LISTS */}
      <section aria-labelledby="cinema-lists-heading" className="border-t border-[var(--border-subtle)] pt-8 space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h4
            id="cinema-lists-heading"
            className="text-[13px] font-medium tracking-[-0.01em] text-[var(--text-primary)]"
          >
            Curated lists{' '}
            <span className="font-sans text-[11px] font-normal text-[var(--text-faint)] tabular-nums">
              · {feed.lists.length}
            </span>
          </h4>
          {cinemaInterest?.highlights && cinemaInterest.highlights.length > 0 && (
            <p className="font-sans text-[11px] text-[var(--text-faint)]">
              {cinemaInterest.highlights.join(' · ')}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8">
          {feed.lists.map((list) => (
            <a
              key={list.link}
              href={list.link}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-baseline justify-between gap-3 border-b border-[var(--border-subtle)] py-2.5 transition-colors hover:border-[var(--border-strong)]"
            >
              <div className="min-w-0 space-y-0.5">
                <p className="truncate text-[13.5px] font-medium text-[var(--text-primary)]">
                  {list.title}
                </p>
                {list.note && (
                  <p className="truncate font-sans text-[11px] text-[var(--text-faint)]">
                    {list.note}
                  </p>
                )}
              </div>
              <ArrowUpRight
                className="size-3 shrink-0 text-[var(--text-faint)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--text-primary)]"
                aria-hidden="true"
              />
            </a>
          ))}
        </div>

        {cinemaInterest && (
          <p className="pt-1 text-[14px] leading-[1.7] text-[var(--text-secondary)] max-w-[64ch]">
            {cinemaInterest.detail}
          </p>
        )}
      </section>

      {/* 5. ARTICLES SECTION */}
      <CinemaArticlesSection onOpenCaseStudy={onOpenCaseStudy} />
    </div>
  );
};
