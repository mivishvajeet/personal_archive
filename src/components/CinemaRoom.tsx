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

export const CinemaRoom: React.FC<CinemaRoomProps> = ({
  cinemaInterest,
  letterboxdUrl,
  onOpenCaseStudy,
}) => {
  const [feed, setFeed] = useState<LetterboxdProfileData>(LETTERBOXD_SNAPSHOT);
  const [syncing, setSyncing] = useState(false);

  // Real poster artwork map
  const [watchlistPosters, setWatchlistPosters] = useState<Record<string, string>>({});
  const watchlistBatchLoadedRef = useRef<Set<string>>(new Set());

  // Interactive UI controls
  const [watchView, setWatchView] = useState<WatchViewMode>('posters');
  const [watchlistQuery, setWatchlistQuery] = useState('');
  const [decadeFilter, setDecadeFilter] = useState<DecadeFilter>('all');
  const [showAllWatchlist, setShowAllWatchlist] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [brokenPosters, setBrokenPosters] = useState<Record<string, boolean>>({});

  const fetchLiveLetterboxd = async () => {
    setSyncing(true);
    try {
      const res = await fetch('/api/letterboxd', { headers: { Accept: 'application/json' } });
      if (!res.ok) return;
      const data = (await res.json()) as Partial<LetterboxdProfileData>;
      if (data && data.source === 'live' && Array.isArray(data.watched) && data.watched.length > 0) {
        setFeed({
          source: 'live',
          updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : new Date().toISOString(),
          username: typeof data.username === 'string' ? data.username : 'mivishvajeet',
          profileUrl:
            typeof data.profileUrl === 'string' && data.profileUrl.startsWith('https://letterboxd.com/')
              ? data.profileUrl
              : letterboxdUrl,
          avatar: typeof data.avatar === 'string' ? data.avatar : LETTERBOXD_SNAPSHOT.avatar,
          watchlistCount:
            typeof data.watchlistCount === 'number' && data.watchlistCount > 0
              ? data.watchlistCount
              : LETTERBOXD_SNAPSHOT.watchlistCount,
          watched: data.watched,
          watchlist:
            Array.isArray(data.watchlist) && data.watchlist.length > 0
              ? data.watchlist
              : LETTERBOXD_SNAPSHOT.watchlist,
          lists:
            Array.isArray(data.lists) && data.lists.length > 0
              ? data.lists
              : LETTERBOXD_SNAPSHOT.lists,
        });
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

  // Fetch real movie posters for Watchlist in polite chunks
  const loadWatchlistPosterBatch = async (offset: number, limit: number) => {
    const batchKey = `${offset}:${limit}`;
    if (watchlistBatchLoadedRef.current.has(batchKey)) return;
    watchlistBatchLoadedRef.current.add(batchKey);
    try {
      const res = await fetch(`/api/watchlist-posters?offset=${offset}&limit=${limit}`);
      if (!res.ok) {
        watchlistBatchLoadedRef.current.delete(batchKey);
        return;
      }
      const data = (await res.json()) as { posters?: Record<string, string> };
      if (data.posters && Object.keys(data.posters).length > 0) {
        setWatchlistPosters((prev) => ({ ...prev, ...data.posters }));
      }
    } catch {
      watchlistBatchLoadedRef.current.delete(batchKey);
    }
  };

  useEffect(() => {
    void loadWatchlistPosterBatch(0, 18);
  }, []);

  useEffect(() => {
    if (showAllWatchlist || watchlistQuery.trim().length > 0 || decadeFilter !== 'all') {
      void loadWatchlistPosterBatch(18, 48);
    }
  }, [showAllWatchlist, watchlistQuery, decadeFilter]);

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
      <header className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <h3 className="font-serif-editorial text-[42px] sm:text-[54px] leading-[0.96] tracking-[-0.028em] text-[var(--text-primary)]">
              Cinema
            </h3>
            <p className="font-mono-code text-[11px] sm:text-[11.5px] tracking-[0.22em] text-[var(--text-muted)]">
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
                <span className="inline-flex size-5 items-center justify-center rounded-full bg-[var(--text-primary)] font-mono-code text-[9px] font-medium text-[var(--bg-canvas)]">
                  V
                </span>
              )}
              <span className="font-mono-code text-[12px] tracking-[0.01em] underline-offset-4 group-hover:underline">
                @{feed.username}
              </span>
              <ArrowUpRight
                className="size-3.5 text-[var(--text-muted)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--text-primary)]"
                aria-hidden="true"
              />
            </a>

            <button
              type="button"
              onClick={() => void fetchLiveLetterboxd()}
              disabled={syncing}
              aria-label="Refresh Letterboxd feed"
              title={
                feed.source === 'live'
                  ? `Live Letterboxd feed synced ${updatedDateLabel}`
                  : `Snapshot from ${updatedDateLabel} · Click to refresh`
              }
              className="inline-flex items-center gap-1.5 font-mono-code text-[10.5px] text-[var(--text-faint)] hover:text-[var(--text-primary)] transition-colors cursor-pointer disabled:opacity-50"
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

        {/* Compact Small Inline Letterboxd Counts (no horizontal lines, no large boxes) */}
        <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono-code text-[11px] tabular-nums text-[var(--text-muted)]">
          <span>
            <span className="text-[var(--text-primary)]">{feed.watchlistCount}</span> Watchlist
          </span>
          <span aria-hidden="true" className="text-[var(--text-faint)]">
            ·
          </span>
          <span>
            <span className="text-[var(--text-primary)]">{feed.watched.length}</span> Recent logs
          </span>
          <span aria-hidden="true" className="text-[var(--text-faint)]">
            ·
          </span>
          <span>
            <span className="text-[var(--text-primary)]">{feed.lists.length}</span> Curated lists
          </span>
        </p>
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
            <span className="font-mono-code text-[10.5px] text-[var(--text-faint)] tabular-nums">
              · {feed.watched.length}
            </span>
          </div>

          <div
            role="group"
            aria-label="Recently watched display mode"
            className="flex items-center gap-3 font-mono-code text-[10.5px]"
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
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-x-2 gap-y-3 sm:gap-x-3 sm:gap-y-4">
            {feed.watched.map((film) => {
              const stars = renderRatingGlyphs(film.rating);
              const posterBroken = Boolean(brokenPosters[film.link]);
              return (
                <a
                  key={film.link}
                  href={film.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor={film.rating ? `${film.rating} / 5` : 'Open film'}
                  data-cursor-icon="film"
                  className="group flex flex-col gap-1 sm:gap-1.5"
                >
                  <div className="relative aspect-[2/3] w-full overflow-hidden rounded-[4px] sm:rounded-[5px] border border-[var(--border-subtle)] bg-[var(--bg-secondary)]">
                    {film.poster && !posterBroken ? (
                      <img
                        src={film.poster}
                        alt={`${film.title} (${film.year}) poster`}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setBrokenPosters((prev) => ({ ...prev, [film.link]: true }))
                        }
                        className="size-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                      />
                    ) : (
                      <div className="flex size-full flex-col justify-between p-2 sm:p-2.5 text-left">
                        <span className="font-mono-code text-[8px] sm:text-[9px] text-[var(--text-faint)] tabular-nums">
                          {film.year}
                        </span>
                        <span className="font-serif-editorial text-[13px] sm:text-[15px] leading-[1.1] text-[var(--text-primary)]">
                          {film.title}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-0.5 min-w-0">
                    <p className="truncate text-[10.5px] sm:text-[11.5px] font-medium leading-snug text-[var(--text-primary)] group-hover:underline underline-offset-2">
                      {film.title}
                    </p>
                    <p className="flex items-center justify-between gap-1 font-mono-code text-[8.5px] sm:text-[9.5px] text-[var(--text-muted)] tabular-nums">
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
                    <span className="w-12 shrink-0 font-mono-code text-[10px] text-[var(--text-faint)] tabular-nums">
                      {formatWatchedDate(film.watchedDate) || '—'}
                    </span>
                    <span className="truncate font-serif-editorial text-[18px] leading-tight text-[var(--text-primary)]">
                      {film.title}
                    </span>
                    <span className="hidden sm:inline shrink-0 font-mono-code text-[10px] text-[var(--text-muted)] tabular-nums">
                      {film.year}
                    </span>
                  </div>

                  <div className="flex shrink-0 items-center gap-2.5 font-mono-code text-[10.5px]">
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
            <p className="font-mono-code text-[10.5px] text-[var(--text-faint)] tabular-nums">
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
                className="h-8 w-44 sm:w-48 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-7 pr-3 text-[12px] text-[var(--text-primary)] placeholder:text-[var(--text-faint)] focus:border-[var(--border-strong)] focus:outline-none"
              />
            </label>

            <div className="flex items-center gap-2.5 font-mono-code text-[10px]">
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
                  className={`cursor-pointer transition-colors whitespace-nowrap ${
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
            const posterUrl = watchlistPosters[film.slug];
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
                      src={posterUrl}
                      alt={`${film.title} (${film.year}) poster`}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setBrokenPosters((prev) => ({ ...prev, [`wl:${film.slug}`]: true }))
                      }
                      className="size-full object-cover transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                    />
                  ) : (
                    <div className="flex size-full flex-col justify-between p-1.5 sm:p-2 text-left">
                      <span className="font-mono-code text-[8px] sm:text-[8.5px] text-[var(--text-faint)] tabular-nums">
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
                className="inline-flex h-8 items-center rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 font-mono-code text-[10.5px] text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] cursor-pointer"
              >
                {showAllWatchlist
                  ? 'Show fewer'
                  : `Show all ${filteredWatchlist.length} films`}
              </button>

              <a
                href={`${feed.profileUrl}watchlist/`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-mono-code text-[10.5px] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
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
            <span className="font-mono-code text-[10.5px] font-normal text-[var(--text-faint)] tabular-nums">
              · {feed.lists.length}
            </span>
          </h4>
          {cinemaInterest?.highlights && cinemaInterest.highlights.length > 0 && (
            <p className="font-mono-code text-[10px] text-[var(--text-faint)]">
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
                  <p className="truncate font-mono-code text-[10px] text-[var(--text-faint)]">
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
