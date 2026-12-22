import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowUpRight,
  Film,
  Grid,
  List,
  Plus,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Star,
  X,
} from 'lucide-react';
import type { InterestItem } from '../data/portfolioData';
import {
  FavoriteFilmSlot,
  LETTERBOXD_SNAPSHOT,
  LetterboxdProfileData,
  LetterboxdUserOverrides,
  loadLetterboxdOverrides,
  saveLetterboxdOverrides,
} from '../data/letterboxdSnapshot';
import { CinemaArticlesSection } from './CinemaArticlesSection';

interface CinemaRoomProps {
  cinemaInterest?: InterestItem;
  letterboxdUrl: string;
  onOpenCaseStudy: (slug: string) => void;
}

interface MovieSearchHit {
  title: string;
  year: string;
  poster: string;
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
  const [overrides, setOverrides] = useState<LetterboxdUserOverrides>(() =>
    loadLetterboxdOverrides()
  );

  // Real poster artwork maps
  const [favPosters, setFavPosters] = useState<Record<string, string>>({});
  const [watchlistPosters, setWatchlistPosters] = useState<Record<string, string>>({});
  const watchlistBatchLoadedRef = useRef<Set<string>>(new Set());

  // Interactive UI controls
  const [watchView, setWatchView] = useState<WatchViewMode>('posters');
  const [watchlistQuery, setWatchlistQuery] = useState('');
  const [decadeFilter, setDecadeFilter] = useState<DecadeFilter>('all');
  const [showAllWatchlist, setShowAllWatchlist] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [brokenPosters, setBrokenPosters] = useState<Record<string, boolean>>({});

  // Profile editor modal (live search picker for Top 4 + exact total films watched)
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [draftTotal, setDraftTotal] = useState('');
  const [draftFavs, setDraftFavs] = useState<FavoriteFilmSlot[]>(overrides.favorites);
  const [activeSlotIdx, setActiveSlotIdx] = useState<number>(1);
  const [filmSearchQuery, setFilmSearchQuery] = useState('');
  const [filmSearchResults, setFilmSearchResults] = useState<MovieSearchHit[]>([]);
  const [filmSearching, setFilmSearching] = useState(false);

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

  // Resolve real movie posters for Favourite four films
  useEffect(() => {
    let cancelled = false;
    const needed = overrides.favorites.filter((slot) => {
      if (!slot.title.trim()) return false;
      const key = `${slot.title.trim().toLowerCase()}::${slot.year.trim()}`;
      return !favPosters[key];
    });
    if (needed.length === 0) return;

    Promise.all(
      needed.map(async (slot) => {
        const key = `${slot.title.trim().toLowerCase()}::${slot.year.trim()}`;
        try {
          const qs = new URLSearchParams({
            title: slot.title.trim(),
            year: slot.year.trim(),
          });
          const res = await fetch(`/api/movie-poster?${qs.toString()}`);
          if (!res.ok) return null;
          const json = (await res.json()) as { poster?: string | null };
          return json.poster ? ([key, json.poster] as const) : null;
        } catch {
          return null;
        }
      })
    ).then((entries) => {
      if (cancelled) return;
      const updates: Record<string, string> = {};
      for (const entry of entries) {
        if (entry) updates[entry[0]] = entry[1];
      }
      if (Object.keys(updates).length > 0) {
        setFavPosters((prev) => ({ ...prev, ...updates }));
      }
    });

    return () => {
      cancelled = true;
    };
  }, [overrides.favorites, favPosters]);

  // Live film search inside the Favourite Four modal (debounced)
  useEffect(() => {
    if (!profileModalOpen) return;
    const q = filmSearchQuery.trim();
    if (q.length < 2) {
      setFilmSearchResults([]);
      return;
    }

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setFilmSearching(true);
      try {
        const res = await fetch(`/api/movie-search?q=${encodeURIComponent(q)}`);
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as { results?: MovieSearchHit[] };
        if (!cancelled) {
          setFilmSearchResults(Array.isArray(data.results) ? data.results : []);
        }
      } catch {
        if (!cancelled) setFilmSearchResults([]);
      } finally {
        if (!cancelled) setFilmSearching(false);
      }
    }, 240);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [filmSearchQuery, profileModalOpen]);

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

  useEffect(() => {
    if (!profileModalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setProfileModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown, true);
    };
  }, [profileModalOpen]);

  const openProfileEditor = (slotIdx?: number) => {
    setDraftTotal(overrides.totalWatched !== null ? String(overrides.totalWatched) : '');
    setDraftFavs(overrides.favorites.map((f) => ({ ...f })));
    const firstEmpty = overrides.favorites.findIndex((f) => !f.title.trim());
    setActiveSlotIdx(slotIdx ?? (firstEmpty >= 0 ? firstEmpty : 0));
    setFilmSearchQuery('');
    setFilmSearchResults([]);
    setProfileModalOpen(true);
  };

  const applySearchPick = (hit: MovieSearchHit) => {
    setDraftFavs((prev) =>
      prev.map((item, i) =>
        i === activeSlotIdx
          ? {
              id: `fav-${i + 1}`,
              title: hit.title,
              year: hit.year,
              link: `https://letterboxd.com/search/${encodeURIComponent(hit.title)}/`,
              note: undefined,
            }
          : item
      )
    );
    if (hit.poster) {
      const key = `${hit.title.trim().toLowerCase()}::${hit.year.trim()}`;
      setFavPosters((prev) => ({ ...prev, [key]: hit.poster }));
      setBrokenPosters((prev) => {
        const copy = { ...prev };
        delete copy[`fav:${key}`];
        return copy;
      });
    }
    setFilmSearchQuery('');
    setFilmSearchResults([]);
    // Automatically jump to the next open slot for quick 4-film entry
    setActiveSlotIdx((prev) => (prev + 1) % 4);
  };

  const clearDraftSlot = (idx: number) => {
    setDraftFavs((prev) =>
      prev.map((item, i) =>
        i === idx ? { id: `fav-${i + 1}`, title: '', year: '', link: '' } : item
      )
    );
    setActiveSlotIdx(idx);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedNum = draftTotal.trim().replace(/\D/g, '');
    const parsedTotal = cleanedNum ? Math.min(100000, Number(cleanedNum)) : null;
    const normalizedFavs: FavoriteFilmSlot[] = draftFavs.map((slot, idx) => {
      const title = slot.title.trim().slice(0, 120);
      const year = slot.year.replace(/\D/g, '').slice(0, 4);
      const customLink = slot.link.trim();
      const safeLink =
        customLink.startsWith('https://letterboxd.com/')
          ? customLink
          : title
            ? `https://letterboxd.com/search/${encodeURIComponent(title)}/`
            : '';
      return {
        id: `fav-${idx + 1}`,
        title,
        year,
        link: safeLink,
        note: slot.note,
      };
    });

    const next: LetterboxdUserOverrides = {
      totalWatched: parsedTotal !== null && Number.isFinite(parsedTotal) ? parsedTotal : null,
      favorites: normalizedFavs,
    };
    setOverrides(next);
    saveLetterboxdOverrides(next);
    setProfileModalOpen(false);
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
    <div className="space-y-9">
      {/* Compact Editorial Masthead & Profile Bar */}
      <header className="space-y-5 border-b border-[var(--border-subtle)] pb-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <h3 className="font-serif-editorial text-[34px] sm:text-[40px] leading-[1.02] tracking-[-0.02em] text-[var(--text-primary)]">
              Cinema
            </h3>
            {cinemaInterest && (
              <p className="font-serif-editorial italic text-[16px] sm:text-[17.5px] text-[var(--text-muted)] max-w-[44ch]">
                {cinemaInterest.description}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2 self-start sm:self-end">
            <a
              href={feed.profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="Open Letterboxd"
              data-cursor-icon="external"
              className="group inline-flex h-8 items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-1 pr-3 text-[11.5px] text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)]"
            >
              {feed.avatar && !avatarFailed ? (
                <img
                  src={feed.avatar}
                  alt="Letterboxd avatar"
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarFailed(true)}
                  className="size-5.5 rounded-full object-cover"
                />
              ) : (
                <span className="inline-flex size-5.5 items-center justify-center rounded-full bg-[var(--text-primary)] font-mono-code text-[9px] font-medium text-[var(--bg-canvas)]">
                  V
                </span>
              )}
              <span className="font-mono-code text-[11px]">@{feed.username}</span>
              <ArrowUpRight
                className="size-3 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--text-primary)]"
                aria-hidden="true"
              />
            </a>

            <button
              type="button"
              onClick={() => openProfileEditor()}
              aria-label="Edit favourites and watched count"
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 font-mono-code text-[10.5px] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer whitespace-nowrap"
            >
              <SlidersHorizontal className="size-3" aria-hidden="true" />
              <span>Edit</span>
            </button>
          </div>
        </div>

        {/* Dynamic Film Stats Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 border-t border-[var(--border-subtle)] pt-4 gap-y-4 gap-x-6">
          <div className="space-y-0.5">
            <p className="font-mono-code text-[10px] uppercase tracking-[0.09em] text-[var(--text-faint)]">
              Films watched
            </p>
            <button
              type="button"
              onClick={() => openProfileEditor()}
              title={
                overrides.totalWatched !== null
                  ? 'Click to update your Letterboxd total'
                  : 'Letterboxd blocks auto-sync of profile totals — click to enter yours'
              }
              className="group inline-flex items-baseline gap-1.5 text-left font-serif-editorial text-[24px] leading-none text-[var(--text-primary)] tabular-nums hover:opacity-75 transition-opacity cursor-pointer"
            >
              <span>
                {overrides.totalWatched !== null
                  ? overrides.totalWatched.toLocaleString()
                  : '—'}
              </span>
              {overrides.totalWatched === null && (
                <span className="font-mono-code text-[10px] text-[var(--text-muted)] underline underline-offset-2">
                  sync
                </span>
              )}
            </button>
          </div>

          <div className="space-y-0.5">
            <p className="font-mono-code text-[10px] uppercase tracking-[0.09em] text-[var(--text-faint)]">
              Watchlist
            </p>
            <p className="font-serif-editorial text-[24px] leading-none text-[var(--text-primary)] tabular-nums">
              {feed.watchlistCount}
            </p>
          </div>

          <div className="space-y-0.5">
            <p className="font-mono-code text-[10px] uppercase tracking-[0.09em] text-[var(--text-faint)]">
              Recent logs
            </p>
            <p className="font-serif-editorial text-[24px] leading-none text-[var(--text-primary)] tabular-nums">
              {feed.watched.length}
            </p>
          </div>

          <div className="space-y-0.5">
            <p className="font-mono-code text-[10px] uppercase tracking-[0.09em] text-[var(--text-faint)]">
              Lists
            </p>
            <div className="flex items-baseline justify-between gap-2">
              <p className="font-serif-editorial text-[24px] leading-none text-[var(--text-primary)] tabular-nums">
                {feed.lists.length}
              </p>
              <button
                type="button"
                onClick={() => void fetchLiveLetterboxd()}
                disabled={syncing}
                aria-label="Refresh Letterboxd feed"
                title={
                  feed.source === 'live'
                    ? `Live feed synced ${updatedDateLabel}`
                    : `Snapshot from ${updatedDateLabel} · Click to refresh`
                }
                className="inline-flex items-center gap-1 font-mono-code text-[9.5px] text-[var(--text-faint)] hover:text-[var(--text-primary)] transition-colors cursor-pointer disabled:opacity-50"
              >
                <RefreshCw
                  className={`size-2.5 ${syncing ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>{feed.source === 'live' ? 'Live' : 'Sync'}</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* 1. FAVOURITE FOUR — Real Posters + Instant Search Picker */}
      <section aria-labelledby="cinema-favs-heading" className="space-y-3.5">
        <div className="flex items-baseline justify-between gap-3">
          <div className="flex items-center gap-1.5">
            <Star className="size-3 text-[var(--text-muted)]" aria-hidden="true" />
            <h4
              id="cinema-favs-heading"
              className="font-mono-code text-[10.5px] uppercase tracking-[0.11em] text-[var(--text-muted)]"
            >
              Favourite four
            </h4>
          </div>
          <button
            type="button"
            onClick={() => openProfileEditor()}
            className="font-mono-code text-[10px] text-[var(--text-faint)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
          >
            Edit four
          </button>
        </div>

        <div className="grid grid-cols-4 gap-2 sm:gap-3 max-w-[620px]">
          {overrides.favorites.map((slot, idx) => {
            const frameNum = String(idx + 1).padStart(2, '0');
            if (!slot.title) {
              return (
                <button
                  key={slot.id}
                  type="button"
                  onClick={() => openProfileEditor(idx)}
                  className="group flex aspect-[2/3] flex-col items-center justify-center gap-1 sm:gap-1.5 rounded-[5px] sm:rounded-[6px] border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)]/45 p-1.5 sm:p-3 text-center transition-colors hover:border-[var(--text-primary)] hover:bg-[var(--bg-surface)] cursor-pointer"
                >
                  <span className="font-mono-code text-[8.5px] sm:text-[9.5px] text-[var(--text-faint)] tabular-nums">
                    {frameNum}
                  </span>
                  <Plus
                    className="size-3 sm:size-3.5 text-[var(--text-muted)] transition-transform duration-200 group-hover:scale-110 group-hover:text-[var(--text-primary)]"
                    aria-hidden="true"
                  />
                  <span className="font-mono-code text-[8px] sm:text-[9.5px] leading-tight text-[var(--text-muted)] group-hover:text-[var(--text-primary)]">
                    <span className="sm:hidden">Add</span>
                    <span className="hidden sm:inline">Add favourite</span>
                  </span>
                </button>
              );
            }

            const posterKey = `${slot.title.trim().toLowerCase()}::${slot.year.trim()}`;
            const posterUrl = favPosters[posterKey];
            const isBroken = Boolean(brokenPosters[`fav:${posterKey}`]);

            return (
              <a
                key={slot.id}
                href={slot.link || feed.profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="Open on Letterboxd"
                data-cursor-icon="external"
                className="group flex flex-col gap-1 sm:gap-1.5"
              >
                <div className="relative aspect-[2/3] w-full overflow-hidden rounded-[5px] sm:rounded-[6px] border border-[var(--border-subtle)] bg-[#141413]">
                  {posterUrl && !isBroken ? (
                    <img
                      src={posterUrl}
                      alt={`${slot.title} poster`}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setBrokenPosters((prev) => ({ ...prev, [`fav:${posterKey}`]: true }))
                      }
                      className="size-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                    />
                  ) : (
                    <div className="flex size-full flex-col justify-between p-2 sm:p-3 text-[#ededeb]">
                      <span className="font-mono-code text-[8px] sm:text-[9px] text-white/45 tabular-nums">
                        {frameNum}
                      </span>
                      <p className="font-serif-editorial text-[13px] sm:text-[19px] leading-[1.08]">
                        {slot.title}
                      </p>
                    </div>
                  )}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-[10.5px] sm:text-[12px] font-medium leading-snug text-[var(--text-primary)] group-hover:underline underline-offset-2">
                    {slot.title}
                  </p>
                  <p className="truncate font-mono-code text-[8.5px] sm:text-[9.5px] text-[var(--text-faint)] tabular-nums">
                    {slot.year || 'Favourite'}
                    {slot.note ? <span className="hidden sm:inline">{` · ${slot.note}`}</span> : null}
                  </p>
                </div>
              </a>
            );
          })}
        </div>
      </section>

      {/* 2. RECENTLY WATCHED — Live Letterboxd Posters */}
      <section aria-labelledby="cinema-watched-heading" className="space-y-3.5 border-t border-[var(--border-subtle)] pt-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            <Film className="size-3 text-[var(--text-muted)]" aria-hidden="true" />
            <h4
              id="cinema-watched-heading"
              className="font-mono-code text-[10.5px] uppercase tracking-[0.11em] text-[var(--text-muted)]"
            >
              Recently watched
            </h4>
            <span className="font-mono-code text-[10px] text-[var(--text-faint)] tabular-nums">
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
                className="h-8 w-44 sm:w-48 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-7 pr-3 text-[12px] text-[var(--text-primary)] placeholder:text-[var(--text-faint)] focus:border-[var(--border-strong)] focus:outline-none"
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
                className="inline-flex h-8 items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 font-mono-code text-[10.5px] text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] cursor-pointer"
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
            className="font-mono-code text-[10.5px] uppercase tracking-[0.11em] text-[var(--text-muted)]"
          >
            Curated lists · {feed.lists.length}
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

      {/* Edit Letterboxd Details Modal with Live Film Search Picker */}
      {profileModalOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Edit Letterboxd profile details"
            className="ak-modal-backdrop fixed inset-0 z-[95] flex items-center justify-center bg-black/55 backdrop-blur-sm p-3 sm:p-6"
            onClick={(e) => {
              if (e.target === e.currentTarget) setProfileModalOpen(false);
            }}
          >
            <form
              onSubmit={handleSaveProfile}
              className="ak-modal-panel flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] shadow-2xl"
            >
              <div className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-5 py-4">
                <div>
                  <h3 className="font-serif-editorial text-[22px] leading-none">
                    Letterboxd details
                  </h3>
                  <p className="mt-1 font-mono-code text-[10px] text-[var(--text-faint)]">
                    Letterboxd blocks auto-sync of profile totals and Top 4 — add yours once.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setProfileModalOpen(false)}
                  aria-label="Close"
                  className="inline-flex size-8 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
                <label className="block space-y-1">
                  <span className="font-mono-code text-[10px] uppercase tracking-[0.08em] text-[var(--text-muted)]">
                    Total films watched
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={draftTotal}
                    onChange={(e) => setDraftTotal(e.target.value.replace(/\D/g, ''))}
                    placeholder="Enter your Letterboxd Films count"
                    className="w-full rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 font-mono-code text-[13.5px] text-[var(--text-primary)] placeholder:text-[var(--text-faint)] focus:border-[var(--border-strong)] focus:outline-none tabular-nums"
                  />
                </label>

                <div className="space-y-3">
                  <div className="flex items-baseline justify-between">
                    <span className="font-mono-code text-[10px] uppercase tracking-[0.08em] text-[var(--text-muted)]">
                      Favourite four slots
                    </span>
                    <span className="font-mono-code text-[9.5px] text-[var(--text-faint)]">
                      Editing slot {String(activeSlotIdx + 1).padStart(2, '0')}
                    </span>
                  </div>

                  {/* Visual 4-slot picker */}
                  <div className="grid grid-cols-4 gap-2">
                    {draftFavs.map((slot, idx) => {
                      const active = idx === activeSlotIdx;
                      const key = `${slot.title.trim().toLowerCase()}::${slot.year.trim()}`;
                      const poster = slot.title ? favPosters[key] : '';
                      return (
                        <div key={slot.id} className="relative">
                          <button
                            type="button"
                            onClick={() => setActiveSlotIdx(idx)}
                            className={`flex aspect-[2/3] w-full flex-col items-center justify-center overflow-hidden rounded-[6px] border text-center transition-colors cursor-pointer ${
                              active
                                ? 'border-[var(--text-primary)] ring-1 ring-[var(--text-primary)]'
                                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
                            }`}
                          >
                            {poster ? (
                              <img
                                src={poster}
                                alt={slot.title}
                                referrerPolicy="no-referrer"
                                className="size-full object-cover"
                              />
                            ) : slot.title ? (
                              <span className="p-1.5 font-serif-editorial text-[12px] leading-tight text-[var(--text-primary)]">
                                {slot.title}
                              </span>
                            ) : (
                              <span className="font-mono-code text-[10px] text-[var(--text-faint)]">
                                0{idx + 1}
                              </span>
                            )}
                          </button>
                          {slot.title && (
                            <button
                              type="button"
                              onClick={() => clearDraftSlot(idx)}
                              aria-label={`Remove ${slot.title}`}
                              className="absolute -top-1.5 -right-1.5 inline-flex size-5 items-center justify-center rounded-full bg-[var(--text-primary)] text-[var(--bg-canvas)] shadow cursor-pointer"
                            >
                              <X className="size-3" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Live film search bar with real poster results */}
                  <div className="space-y-2">
                    <label className="relative flex items-center">
                      <Search
                        className="pointer-events-none absolute left-3 size-3.5 text-[var(--text-faint)]"
                        aria-hidden="true"
                      />
                      <input
                        type="text"
                        value={filmSearchQuery}
                        onChange={(e) => setFilmSearchQuery(e.target.value)}
                        placeholder={`Search film for slot 0${activeSlotIdx + 1}...`}
                        className="w-full rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2 pl-9 pr-3 text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-faint)] focus:border-[var(--border-strong)] focus:outline-none"
                      />
                    </label>

                    {filmSearching && (
                      <p className="font-mono-code text-[10px] text-[var(--text-faint)]">
                        Searching films...
                      </p>
                    )}

                    {filmSearchResults.length > 0 && (
                      <div className="divide-y divide-[var(--border-subtle)] rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
                        {filmSearchResults.map((hit) => (
                          <button
                            key={`${hit.title}-${hit.year}`}
                            type="button"
                            onClick={() => applySearchPick(hit)}
                            className="flex w-full items-center gap-3 px-3 py-2 text-left transition-colors hover:bg-[var(--bg-secondary)] cursor-pointer"
                          >
                            {hit.poster ? (
                              <img
                                src={hit.poster}
                                alt=""
                                referrerPolicy="no-referrer"
                                className="h-10 w-7 shrink-0 rounded-[3px] object-cover"
                              />
                            ) : (
                              <span className="h-10 w-7 shrink-0 rounded-[3px] bg-[var(--bg-secondary)]" />
                            )}
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[13px] font-medium text-[var(--text-primary)]">
                                {hit.title}
                              </p>
                              <p className="font-mono-code text-[10px] text-[var(--text-faint)] tabular-nums">
                                {hit.year || 'Film'}
                              </p>
                            </div>
                            <Plus className="size-3.5 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-[var(--border-subtle)] px-5 py-3">
                <button
                  type="button"
                  onClick={() => setProfileModalOpen(false)}
                  className="h-8 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-[12px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-8 rounded-full bg-[var(--text-primary)] px-4 text-[12px] font-medium text-[var(--bg-canvas)] hover:opacity-90 cursor-pointer"
                >
                  Save locally
                </button>
              </div>
            </form>
          </div>,
          document.body
        )}
    </div>
  );
};
