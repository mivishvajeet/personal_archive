import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Disc3,
  Pause,
  Play,
  RotateCcw,
  Volume2,
} from 'lucide-react';
import type { FavoriteAlbum } from '../data/portfolioData';
import {
  AlbumTrack,
  fetchAlbumWithTracks,
  formatTrackDuration,
  getCachedAlbum,
  preloadAlbumCovers,
  ResolvedAlbumData,
} from '../utils/musicCatalog';

type AlbumFilter = 'all' | FavoriteAlbum['shelf'];

const ALBUM_TABS: Array<{ id: AlbumFilter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'Hip-Hop', label: 'Hip-Hop' },
  { id: 'Rock & Pop', label: 'Rock & Pop' },
  { id: 'Indian & Marathi', label: 'Indian & Marathi' },
];

interface SleeveArtworkProps {
  album: FavoriteAlbum;
  artworkUrl?: string | null;
  className?: string;
  showTextFallback?: boolean;
}

/** Resilient square sleeve jacket displaying 600px artwork or editorial monochrome/tint jacket */
const SleeveArtwork: React.FC<SleeveArtworkProps> = ({
  album,
  artworkUrl,
  className = '',
  showTextFallback = true,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [artworkUrl]);

  const showImg = Boolean(artworkUrl) && !imgFailed;

  return (
    <div
      style={{ backgroundColor: album.bg, color: album.fg }}
      className={`relative overflow-hidden ${className}`}
    >
      {showImg ? (
        <img
          src={artworkUrl!}
          alt={`${album.title} by ${album.artist}`}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          draggable={false}
          onError={() => setImgFailed(true)}
          className="size-full object-cover select-none"
        />
      ) : (
        <div className="flex size-full flex-col justify-between p-4 text-left bg-[radial-gradient(circle_at_80%_20%,rgba(255,255,255,0.12),transparent_60%)]">
          {showTextFallback ? (
            <>
              <span className="font-sans text-[10px] font-medium opacity-65 tabular-nums">
                {album.year}
              </span>
              <div className="space-y-1">
                <p className="font-serif-editorial text-[20px] leading-[1.1] line-clamp-2">
                  {album.title}
                </p>
                <p className="font-sans text-[10.5px] opacity-70 truncate">
                  {album.artist.split('·')[0]?.trim()}
                </p>
              </div>
            </>
          ) : (
            <div className="flex size-full items-center justify-center">
              <Disc3 className="size-4 opacity-50" aria-hidden="true" />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

interface VinylCrateProps {
  albums: FavoriteAlbum[];
  activeAlbumId: string | null;
  onOpenAlbum: (albumId: string) => void;
  onCloseAlbum: () => void;
}

export const VinylCrate: React.FC<VinylCrateProps> = ({
  albums,
  activeAlbumId,
  onOpenAlbum,
}) => {
  const [filter, setFilter] = useState<AlbumFilter>('all');
  const [crateIndex, setCrateIndex] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const [catalogMap, setCatalogMap] = useState<Record<string, ResolvedAlbumData>>(() => {
    const seed: Record<string, ResolvedAlbumData> = {};
    for (const album of albums) {
      const c = getCachedAlbum(album.id);
      if (c) seed[album.id] = c;
    }
    return seed;
  });

  const [tracklistLoading, setTracklistLoading] = useState(false);
  const [tracklistError, setTracklistError] = useState<string | null>(null);
  const [playingTrackKey, setPlayingTrackKey] = useState<string | null>(null);
  const [playingTrackName, setPlayingTrackName] = useState<string | null>(null);
  const [audioProgress, setAudioProgress] = useState(0);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const dragStartRef = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const stripRef = useRef<HTMLDivElement | null>(null);

  const filteredAlbums = useMemo(() => {
    if (filter === 'all') return albums;
    return albums.filter((a) => a.shelf === filter);
  }, [albums, filter]);

  const safeIndex =
    filteredAlbums.length > 0 ? Math.min(crateIndex, filteredAlbums.length - 1) : 0;
  const frontAlbum = filteredAlbums[safeIndex] ?? null;

  const selectedAlbum = useMemo(
    () => (activeAlbumId ? albums.find((a) => a.id === activeAlbumId) ?? null : null),
    [activeAlbumId, albums]
  );

  const stopPreview = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
    }
    setPlayingTrackKey(null);
    setPlayingTrackName(null);
    setAudioProgress(0);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const ordered = [
      ...albums.slice(safeIndex, safeIndex + 5),
      ...albums.slice(0, safeIndex),
      ...albums.slice(safeIndex + 5),
    ];
    preloadAlbumCovers(
      ordered,
      (albumId, data) => {
        if (cancelled) return;
        setCatalogMap((prev) => ({ ...prev, [albumId]: data }));
      },
      () => cancelled
    );
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [albums]);

  useEffect(() => {
    const onOtherAudio = (e: Event) => {
      const detail = (e as CustomEvent<{ id?: string }>).detail;
      if (detail?.id && detail.id !== 'vinyl-preview') {
        stopPreview();
      }
    };
    window.addEventListener('portfolio:audio-play', onOtherAudio);
    return () => {
      window.removeEventListener('portfolio:audio-play', onOtherAudio);
      stopPreview();
    };
  }, [stopPreview]);

  useEffect(() => {
    stopPreview();
  }, [activeAlbumId, stopPreview]);

  const loadTracksForAlbum = useCallback(async (album: FavoriteAlbum) => {
    setTracklistError(null);
    const cached = getCachedAlbum(album.id);
    if (cached && cached.tracks.length > 0) {
      setCatalogMap((prev) => ({ ...prev, [album.id]: cached }));
      setTracklistLoading(false);
      return;
    }

    setTracklistLoading(true);
    try {
      const resolved = await fetchAlbumWithTracks(album);
      if (resolved) {
        setCatalogMap((prev) => ({ ...prev, [album.id]: resolved }));
        if (resolved.tracks.length === 0) {
          setTracklistError('Tracklist unavailable for this edition.');
        }
      } else {
        setTracklistError('Could not load tracks right now.');
      }
    } catch {
      setTracklistError('Could not load tracks right now.');
    } finally {
      setTracklistLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!selectedAlbum) return;
    void loadTracksForAlbum(selectedAlbum);
  }, [selectedAlbum, loadTracksForAlbum]);

  useEffect(() => {
    if (!selectedAlbum) return;
    const idx = filteredAlbums.findIndex((a) => a.id === selectedAlbum.id);
    if (idx >= 0) setCrateIndex(idx);
  }, [selectedAlbum, filteredAlbums]);

  useEffect(() => {
    if (activeAlbumId || !stripRef.current) return;
    const el = stripRef.current.querySelector<HTMLButtonElement>('[data-current="true"]');
    el?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  }, [safeIndex, filter, activeAlbumId]);

  const stepCrate = useCallback(
    (delta: number) => {
      if (filteredAlbums.length <= 1) return;
      setCrateIndex((prev) => (prev + delta + filteredAlbums.length) % filteredAlbums.length);
    },
    [filteredAlbums.length]
  );

  const handleTogglePreview = useCallback(
    (albumId: string, track: AlbumTrack) => {
      if (!track.previewUrl) return;
      const key = `${albumId}-${track.discNumber}-${track.number}`;

      if (playingTrackKey === key) {
        stopPreview();
        return;
      }

      stopPreview();
      window.dispatchEvent(
        new CustomEvent('portfolio:audio-play', { detail: { id: 'vinyl-preview' } })
      );

      if (!audioRef.current) {
        const audio = new Audio();
        audio.addEventListener('ended', () => {
          setPlayingTrackKey(null);
          setPlayingTrackName(null);
          setAudioProgress(0);
        });
        audio.addEventListener('error', () => {
          setPlayingTrackKey(null);
          setPlayingTrackName(null);
          setAudioProgress(0);
        });
        audio.addEventListener('timeupdate', () => {
          if (audio.duration && Number.isFinite(audio.duration)) {
            setAudioProgress(Math.min(1, Math.max(0, audio.currentTime / audio.duration)));
          }
        });
        audioRef.current = audio;
      }

      audioRef.current.src = track.previewUrl;
      audioRef.current.currentTime = 0;
      setPlayingTrackKey(key);
      setPlayingTrackName(track.name);
      setAudioProgress(0);
      audioRef.current.play().catch(() => {
        setPlayingTrackKey(null);
        setPlayingTrackName(null);
        setAudioProgress(0);
      });
    },
    [playingTrackKey, stopPreview]
  );

  // Keyboard shortcuts: Left/Right flip records; Spacebar toggles preview inside tracklist
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.isContentEditable ||
          target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }
      if (!activeAlbumId) {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          stepCrate(1);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          stepCrate(-1);
        }
      } else if (e.key === ' ' && selectedAlbum && target?.tagName !== 'BUTTON') {
        const tracks = catalogMap[selectedAlbum.id]?.tracks ?? [];
        const firstPlayable = tracks.find((t) => Boolean(t.previewUrl));
        if (playingTrackKey) {
          e.preventDefault();
          stopPreview();
        } else if (firstPlayable) {
          e.preventDefault();
          handleTogglePreview(selectedAlbum.id, firstPlayable);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeAlbumId, catalogMap, handleTogglePreview, playingTrackKey, selectedAlbum, stepCrate, stopPreview]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    dragStartRef.current = { x: e.clientX, y: e.clientY, moved: false };
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    const primary = Math.abs(dx) >= Math.abs(dy) ? dx : dy * 0.85;
    if (Math.abs(primary) > 6) dragStartRef.current.moved = true;
    setDragOffset(Math.max(-140, Math.min(140, primary)));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    const primary = Math.abs(dx) >= Math.abs(dy) ? dx : dy;
    const { moved } = dragStartRef.current;
    dragStartRef.current = null;
    setIsDragging(false);
    setDragOffset(0);

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    if (primary < -52) {
      stepCrate(1);
    } else if (primary > 52) {
      stepCrate(-1);
    } else if (!moved && frontAlbum) {
      onOpenAlbum(frontAlbum.id);
    }
  };

  // =========================================================================
  // SUB-VIEW: TURNTABLE DECK & HAIRLINE TRACKLIST
  // =========================================================================
  if (selectedAlbum) {
    const meta = catalogMap[selectedAlbum.id];
    const tracks = meta?.tracks ?? [];
    const isAnyPreviewPlaying = Boolean(playingTrackKey?.startsWith(`${selectedAlbum.id}-`));
    const firstPlayable = tracks.find((t) => Boolean(t.previewUrl));
    const currentAlbumIdx = albums.findIndex((a) => a.id === selectedAlbum.id);
    const prevAlbum = albums[(currentAlbumIdx - 1 + albums.length) % albums.length];
    const nextAlbum = albums[(currentAlbumIdx + 1) % albums.length];

    return (
      <div className="folder-room-stage space-y-8">
        {/* Clean Turntable Header & Record Switcher */}
        <div className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="font-sans text-[11px] font-medium text-[var(--text-muted)] tabular-nums shrink-0">
              Record {String(currentAlbumIdx + 1).padStart(2, '0')} / {String(albums.length).padStart(2, '0')}
            </span>
            {isAnyPreviewPlaying && playingTrackName && (
              <span className="hidden sm:inline-flex items-center gap-1.5 truncate font-sans text-[11px] font-medium text-[var(--text-primary)]">
                <Volume2 className="size-3 text-[var(--accent)] shrink-0 animate-pulse" aria-hidden="true" />
                <span className="truncate">{playingTrackName}</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onOpenAlbum(prevAlbum.id)}
              aria-label={`Previous album: ${prevAlbum.title}`}
              className="inline-flex size-10 items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-secondary)] cursor-pointer"
            >
              <ArrowLeft className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => onOpenAlbum(nextAlbum.id)}
              aria-label={`Next album: ${nextAlbum.title}`}
              className="inline-flex size-10 items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-secondary)] cursor-pointer"
            >
              <ArrowRight className="size-4" />
            </button>
          </div>
        </div>

        {/* Asymmetric Split: Sleeve + Spinning Turntable Record | Full Tracklist */}
        <div className="grid grid-cols-1 md:grid-cols-[minmax(260px,340px)_1fr] gap-8 md:gap-12 items-start">
          {/* Left Stage: Jacket + Sliding Grooved Disc + Subtle Tonearm */}
          <div className="mx-auto w-full max-w-[340px] space-y-5">
            <div className="relative pr-[23%] pt-2">
              {/* Protruding Grooved Record */}
              <div
                aria-hidden="true"
                className={`absolute top-[6%] right-0 aspect-square w-[76%] rounded-full vinyl-disc flex items-center justify-center overflow-hidden transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isAnyPreviewPlaying ? 'translate-x-1 scale-[1.015]' : 'translate-x-0'
                }`}
              >
                <div
                  className={`relative size-full rounded-full flex items-center justify-center ${
                    isAnyPreviewPlaying ? 'vinyl-spin' : 'vinyl-spin-paused'
                  }`}
                >
                  <div className="absolute inset-0 vinyl-disc-sheen rounded-full" />
                  <div
                    style={{ backgroundColor: selectedAlbum.bg, color: selectedAlbum.fg }}
                    className="relative size-[33%] rounded-full flex flex-col items-center justify-center border border-white/20 shadow-inner"
                  >
                    <span className="size-2.5 rounded-full bg-[var(--bg-canvas)] border border-black/30" />
                  </div>
                </div>
              </div>

              {/* Minimal Pivoted Tonearm Cue (Desktop/Tablet visual needle engagement) */}
              <div
                aria-hidden="true"
                className="pointer-events-none hidden sm:block absolute top-1 right-1.5 z-20 origin-top-right transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  transform: isAnyPreviewPlaying ? 'rotate(16deg)' : 'rotate(-8deg)',
                }}
              >
                <div className="size-3 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-sm ml-auto" />
                <div className="w-[1.5px] h-16 bg-[var(--text-muted)]/60 mx-auto -mt-0.5 rounded-full" />
                <div className="w-2 h-2.5 rounded-[1px] bg-[var(--text-primary)]/85 mx-auto -mt-0.5" />
              </div>

              {/* Real Album Sleeve Button */}
              <button
                type="button"
                onClick={() => {
                  if (isAnyPreviewPlaying) {
                    stopPreview();
                  } else if (firstPlayable) {
                    handleTogglePreview(selectedAlbum.id, firstPlayable);
                  }
                }}
                aria-label={
                  isAnyPreviewPlaying
                    ? 'Pause preview'
                    : firstPlayable
                      ? `Play preview of ${firstPlayable.name}`
                      : selectedAlbum.title
                }
                className="group relative z-10 block aspect-square w-full overflow-hidden rounded-[8px] shadow-[0_24px_46px_-18px_rgba(0,0,0,0.48),inset_0_0_0_0.5px_rgba(255,255,255,0.16)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-x-1 cursor-pointer"
              >
                <SleeveArtwork
                  album={selectedAlbum}
                  artworkUrl={meta?.artworkUrl}
                  className="size-full"
                />
                {firstPlayable && (
                  <span
                    aria-hidden="true"
                    className="absolute right-3 bottom-3 inline-flex size-10 items-center justify-center rounded-full bg-black/75 text-white backdrop-blur-sm transition-transform duration-200 group-hover:scale-105"
                  >
                    {isAnyPreviewPlaying ? (
                      <Pause className="size-4" />
                    ) : (
                      <Play className="size-4 translate-x-[1px] fill-current" />
                    )}
                  </span>
                )}
              </button>
            </div>

            {/* Minimal Sample Scrub Progress when Playing */}
            {isAnyPreviewPlaying && (
              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between gap-2 font-sans text-[11px] text-[var(--text-secondary)]">
                  <span className="truncate">{playingTrackName}</span>
                  <span className="shrink-0 text-[var(--text-faint)] tabular-nums">30s preview</span>
                </div>
                <div className="h-[2px] w-full overflow-hidden rounded-full bg-[var(--border-subtle)]">
                  <div
                    className="h-full bg-[var(--accent)] transition-[width] duration-150 ease-linear"
                    style={{ width: `${Math.round(audioProgress * 100)}%` }}
                  />
                </div>
              </div>
            )}

            {/* Editorial Album Details */}
            <div className="space-y-1.5 border-t border-[var(--border-subtle)] pt-4">
              <h4 className="font-serif-editorial text-[30px] leading-[1.08] tracking-[-0.018em] text-[var(--text-primary)] text-balance">
                {meta?.collectionName ?? selectedAlbum.title}
              </h4>
              <p className="text-[14px] text-[var(--text-secondary)]">
                {selectedAlbum.artist}
              </p>
              <p className="font-sans text-[11.5px] text-[var(--text-faint)] tabular-nums">
                {meta?.releaseYear ?? selectedAlbum.year}
                {' · '}
                {meta?.genre ?? selectedAlbum.shelf}
                {tracks.length > 0 ? ` · ${tracks.length} tracks` : ''}
              </p>
              <a
                href={`https://open.spotify.com/search/${encodeURIComponent(
                  `${meta?.collectionName ?? selectedAlbum.title} ${selectedAlbum.artist.split('·')[0].trim()}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex min-h-[36px] items-center gap-1.5 text-[12.5px] text-[var(--text-muted)] hover:text-[#1DB954] underline decoration-dashed underline-offset-4 transition-colors"
              >
                <span>Open on Spotify</span>
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Right Stage: Hairline Tracklist */}
          <div className="min-w-0 space-y-3">
            <div className="flex items-baseline justify-between gap-2 pb-2.5 border-b border-[var(--border-subtle)]">
              <span className="font-sans text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--text-muted)]">
                Tracklist
              </span>
              {tracks.some((t) => Boolean(t.previewUrl)) && (
                <span className="font-sans text-[11px] text-[var(--text-faint)]">
                  Tap any row to audition
                </span>
              )}
            </div>

            {tracklistLoading ? (
              <div className="divide-y divide-[var(--border-subtle)]" aria-label="Loading tracks">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-3 py-3.5 animate-pulse">
                    <span className="h-3 w-5 rounded bg-[var(--bg-secondary)]" />
                    <span className="h-3.5 flex-1 max-w-[65%] rounded bg-[var(--bg-secondary)]" />
                    <span className="h-3 w-9 rounded bg-[var(--bg-secondary)] ml-auto" />
                  </div>
                ))}
              </div>
            ) : tracks.length > 0 ? (
              <ol className="divide-y divide-[var(--border-subtle)] border-b border-[var(--border-subtle)]">
                {tracks.map((track) => {
                  const key = `${selectedAlbum.id}-${track.discNumber}-${track.number}`;
                  const isPlaying = playingTrackKey === key;
                  const canPlay = Boolean(track.previewUrl);

                  return (
                    <li key={key} className="group/row flex items-center gap-2">
                      <button
                        type="button"
                        disabled={!canPlay}
                        onClick={() => handleTogglePreview(selectedAlbum.id, track)}
                        className={`group flex min-w-0 flex-1 min-h-[46px] items-center gap-3 px-2.5 -mx-2.5 py-2.5 text-left rounded-[6px] transition-colors ${
                          canPlay
                            ? 'cursor-pointer hover:bg-[var(--bg-secondary)]/75'
                            : 'cursor-default opacity-80'
                        } ${isPlaying ? 'bg-[var(--bg-secondary)]' : ''}`}
                      >
                        <span className="relative flex w-6 shrink-0 items-center justify-center font-sans text-[11px] font-medium text-[var(--text-faint)] tabular-nums">
                          {isPlaying ? (
                            <Pause className="size-3.5 text-[var(--accent)]" />
                          ) : canPlay ? (
                            <>
                              <span className="group-hover:hidden">
                                {String(track.number).padStart(2, '0')}
                              </span>
                              <Play className="hidden size-3 fill-current text-[var(--text-primary)] group-hover:block" />
                            </>
                          ) : (
                            <span>{String(track.number).padStart(2, '0')}</span>
                          )}
                        </span>

                        <span
                          className={`min-w-0 flex-1 truncate text-[14px] ${
                            isPlaying
                              ? 'font-medium text-[var(--text-primary)]'
                              : 'text-[var(--text-primary)]'
                          }`}
                        >
                          {track.name}
                        </span>

                        <span className="shrink-0 font-sans text-[11px] text-[var(--text-faint)] tabular-nums">
                          {formatTrackDuration(track.durationMs)}
                        </span>
                      </button>

                      <a
                        href={`https://open.spotify.com/search/${encodeURIComponent(
                          `${track.name} ${selectedAlbum.artist.split('·')[0].trim()}`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open ${track.name} on Spotify`}
                        title="Open on Spotify"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex size-10 sm:size-8 shrink-0 items-center justify-center rounded-full text-[var(--text-faint)] transition-colors hover:bg-[var(--bg-secondary)] hover:text-[#1DB954]"
                      >
                        <ArrowUpRight className="size-3.5" aria-hidden="true" />
                      </a>
                    </li>
                  );
                })}
              </ol>
            ) : (
              <div className="py-10 text-center space-y-3 border-b border-[var(--border-subtle)]">
                <p className="text-[13.5px] text-[var(--text-muted)]">
                  {tracklistError ?? 'Tracklist unavailable right now.'}
                </p>
                <button
                  type="button"
                  onClick={() => void loadTracksForAlbum(selectedAlbum)}
                  className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[var(--border-subtle)] px-4 text-[12.5px] text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
                >
                  <RotateCcw className="size-3.5" aria-hidden="true" />
                  <span>Try again</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // MAIN VIEW: STUDIO CRATE CONSOLE
  // =========================================================================
  const crateSlots: Array<{ album: FavoriteAlbum; depth: number; index: number }> = [];
  const stackCount = Math.min(5, filteredAlbums.length);
  for (let depth = stackCount - 1; depth >= 0; depth -= 1) {
    const idx = (safeIndex + depth) % filteredAlbums.length;
    crateSlots.push({ album: filteredAlbums[idx], depth, index: idx });
  }

  const frontMeta = frontAlbum ? catalogMap[frontAlbum.id] : undefined;

  return (
    <div className="space-y-8">
      {/* Shelf Controls & Underline Genre Switcher */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2 max-w-[58ch]">
          <div className="flex items-baseline gap-2.5">
            <h4 className="font-serif-editorial not-italic text-[30px] sm:text-[34px] leading-tight text-[var(--text-primary)]">
              Favourite albums
            </h4>
            <span className="font-sans text-[11px] text-[var(--text-faint)] tabular-nums">
              {filteredAlbums.length} records
            </span>
          </div>
          <p className="font-sans not-italic text-[14.5px] sm:text-[15.5px] leading-[1.65] text-[var(--text-secondary)]">
            A beautiful thing about music discovery is that you&rsquo;re never late to the party. An album released in 1973 can change your life in 2026.
          </p>
          <p className="font-sans not-italic text-[11.5px] text-[var(--text-faint)]">
            Swipe or arrow-flip the stack · tap a sleeve for the full tracklist
          </p>
        </div>

        <div
          className="flex items-center gap-5 overflow-x-auto no-scrollbar border-b border-[var(--border-subtle)] sm:border-b-0 pb-1 sm:pb-0"
          role="tablist"
          aria-label="Filter albums"
        >
          {ALBUM_TABS.map((tab) => {
            const active = filter === tab.id;
            const count =
              tab.id === 'all'
                ? albums.length
                : albums.filter((a) => a.shelf === tab.id).length;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setFilter(tab.id);
                  setCrateIndex(0);
                }}
                className={`relative inline-flex min-h-[40px] sm:min-h-0 items-center shrink-0 py-2 sm:py-1.5 text-[12.5px] transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'text-[var(--text-primary)] font-medium'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span>{tab.label}</span>
                <span className="ml-1.5 font-sans text-[10.5px] text-[var(--text-faint)] tabular-nums">
                  {count}
                </span>
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[var(--text-primary)]"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Physical 3D Record Crate Console with Subtle Sleeve Mood Wash */}
      <div
        className="relative overflow-hidden rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 sm:px-10 pt-10 pb-8"
        style={
          frontAlbum
            ? {
                backgroundImage: `radial-gradient(ellipse 68% 58% at 50% 44%, color-mix(in oklab, ${frontAlbum.bg} 12%, transparent), transparent 76%)`,
              }
            : undefined
        }
      >
        <div className="crate-perspective relative mx-auto flex h-[320px] sm:h-[410px] w-full max-w-[460px] items-end justify-center">
          {/* Crate Back Support */}
          <div
            aria-hidden="true"
            className="absolute inset-x-4 sm:inset-x-8 bottom-0 h-[28px] rounded-t-[6px] border-t border-x border-[var(--border-subtle)] bg-[var(--bg-secondary)]"
          />

          {crateSlots.map(({ album, depth, index }) => {
            const isFront = depth === 0;
            const meta = catalogMap[album.id];
            const translateY = isFront
              ? -12 + Math.min(0, dragOffset * 0.14)
              : -12 - depth * 28;
            const translateZ = -depth * 42;
            const translateX = isFront
              ? dragOffset
              : (index % 2 === 0 ? -1 : 1) * depth * 5;
            const scale = 1 - depth * 0.068;
            const rotateX = isFront ? 4 : 11 + depth * 2.5;
            const rotateZ = isFront
              ? dragOffset * 0.035
              : (index % 2 === 0 ? -0.9 : 0.9) * depth;
            const opacity = isFront ? 1 : Math.max(0.45, 1 - depth * 0.14);

            return (
              <div
                key={album.id}
                style={{
                  zIndex: 20 - depth,
                  transform: `translate3d(${translateX}px, ${translateY}px, ${translateZ}px) rotateX(${rotateX}deg) rotateZ(${rotateZ}deg) scale(${scale})`,
                  opacity,
                  transformOrigin: '50% 100%',
                  touchAction: isFront ? 'pan-y' : 'auto',
                  transition:
                    isFront && isDragging
                      ? 'none'
                      : 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1), opacity 320ms ease',
                }}
                onPointerDown={isFront ? handlePointerDown : undefined}
                onPointerMove={isFront ? handlePointerMove : undefined}
                onPointerUp={isFront ? handlePointerUp : undefined}
                onPointerCancel={isFront ? handlePointerUp : undefined}
                onClick={!isFront ? () => setCrateIndex(index) : undefined}
                role="button"
                tabIndex={isFront ? 0 : -1}
                aria-label={
                  isFront
                    ? `Open tracklist for ${album.title} by ${album.artist}`
                    : `Bring ${album.title} to front`
                }
                onKeyDown={(e) => {
                  if (isFront && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    onOpenAlbum(album.id);
                  }
                }}
                className={`group absolute bottom-3 w-[min(238px,66vw)] sm:w-[276px] aspect-square select-none will-change-transform focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)] ${
                  isFront
                    ? isDragging
                      ? 'cursor-grabbing'
                      : 'cursor-pointer'
                    : 'cursor-pointer hover:opacity-90'
                }`}
              >
                {/* Peeking Grooved Record on Front Hover / Focus */}
                {isFront && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-[4%] right-0 aspect-square w-[90%] rounded-full vinyl-disc flex items-center justify-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] translate-x-[10%] group-hover:translate-x-[28%] sm:group-hover:translate-x-[40%] group-focus-visible:translate-x-[28%] sm:group-focus-visible:translate-x-[38%]"
                  >
                    <div className="absolute inset-0 rounded-full vinyl-disc-sheen" />
                    <div
                      style={{ backgroundColor: album.bg }}
                      className="relative size-[30%] rounded-full flex items-center justify-center border border-white/20"
                    >
                      <span className="size-2 rounded-full bg-[var(--bg-surface)]" />
                    </div>
                  </div>
                )}

                {/* Sleeve Jacket */}
                <div className="relative z-10 size-full overflow-hidden rounded-[6px] shadow-[0_20px_42px_-14px_rgba(0,0,0,0.48),inset_0_0_0_0.5px_rgba(255,255,255,0.16)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1.5">
                  <SleeveArtwork
                    album={album}
                    artworkUrl={meta?.artworkUrl}
                    className="size-full"
                  />
                  {!isFront && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-white/30"
                    />
                  )}
                </div>
              </div>
            );
          })}

          {/* Crate Front Rail */}
          <div
            aria-hidden="true"
            className="pointer-events-none relative z-30 h-5 w-full rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/95 shadow-[0_-6px_18px_-8px_rgba(0,0,0,0.22)]"
          />
        </div>

        {/* Active Record Typography & Deck Controls */}
        {frontAlbum && (
          <div className="mt-7 flex flex-col items-center gap-4 text-center">
            <div className="space-y-1 max-w-lg">
              <p className="font-serif-editorial text-[28px] sm:text-[34px] leading-[1.08] tracking-[-0.015em] text-[var(--text-primary)]">
                {frontAlbum.title}
              </p>
              <p className="text-[13.5px] text-[var(--text-secondary)]">
                {frontAlbum.artist}
              </p>
              <p className="font-sans text-[11.5px] text-[var(--text-faint)] tabular-nums">
                {frontMeta?.releaseYear ?? frontAlbum.year} · {frontMeta?.genre ?? frontAlbum.shelf}
                <span className="mx-2" aria-hidden="true">·</span>
                {String(safeIndex + 1).padStart(2, '0')} / {String(filteredAlbums.length).padStart(2, '0')}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => stepCrate(-1)}
                aria-label="Previous record"
                className="inline-flex size-10 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/70 text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-secondary)] cursor-pointer"
              >
                <ArrowLeft className="size-4" />
              </button>

              <button
                type="button"
                onClick={() => onOpenAlbum(frontAlbum.id)}
                className="inline-flex h-10 items-center gap-2 rounded-full bg-[var(--text-primary)] px-5 text-[13px] font-medium text-[var(--bg-canvas)] transition-opacity hover:opacity-90 cursor-pointer whitespace-nowrap"
              >
                <span>Open tracklist</span>
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => stepCrate(1)}
                aria-label="Next record"
                className="inline-flex size-10 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/70 text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-secondary)] cursor-pointer"
              >
                <ArrowRight className="size-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Album Index Sleeve Rail */}
      <div
        ref={stripRef}
        className="w-full overflow-x-auto pb-2 pt-1 no-scrollbar"
        aria-label="Album cover index"
      >
        <div className="flex w-fit items-center gap-2.5 px-0.5 mx-auto">
          {filteredAlbums.map((album, idx) => {
            const isCurrent = idx === safeIndex;
            const meta = catalogMap[album.id];
            return (
              <button
                key={album.id}
                type="button"
                data-current={isCurrent ? 'true' : undefined}
                onClick={() => {
                  if (isCurrent) {
                    onOpenAlbum(album.id);
                  } else {
                    setCrateIndex(idx);
                  }
                }}
                aria-label={isCurrent ? `Open ${album.title} tracklist` : `Select ${album.title}`}
                title={`${album.title} — ${album.artist}`}
                className={`relative size-12 sm:size-14 shrink-0 overflow-hidden rounded-[6px] transition-all duration-200 cursor-pointer ${
                  isCurrent
                    ? 'ring-2 ring-[var(--text-primary)] ring-offset-2 ring-offset-[var(--bg-canvas)] opacity-100 scale-[1.04]'
                    : 'opacity-55 hover:opacity-95'
                }`}
              >
                <SleeveArtwork
                  album={album}
                  artworkUrl={meta?.artworkUrl}
                  showTextFallback={false}
                  className="size-full"
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Quiet upright closing statement below the album shelf */}
      <p className="not-italic pt-2 text-center font-serif-editorial text-[24px] sm:text-[28px] leading-[1.2] tracking-[-0.015em] text-[var(--text-primary)]/85">
        Music transcends time
      </p>
    </div>
  );
};
