import React, { useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Play } from 'lucide-react';

interface SpotifyPlaylist {
  id: string;
  number: string;
  title: string;
  url: string;
  cover: string;
  songCount: number;
  durationLabel?: string;
  preview: string;
  note?: string;
}

const SPOTIFY_PLAYLISTS: SpotifyPlaylist[] = [
  {
    id: '1ls9fsQTilO9cQiDK9u0El',
    number: '01',
    title: 'मराठी - जुनी गाणी',
    url: 'https://open.spotify.com/playlist/1ls9fsQTilO9cQiDK9u0El?si=0c978f24e9af46ec',
    cover:
      'https://mosaic.scdn.co/300/ab67616d00001e026b82b7fad4e56c4b640f4f31ab67616d00001e02a21782f056823053a1eb72d1ab67616d00001e02f41ec80a858d0fdc0e5f8f5fab67616d00001e02f59d6d2231059288b4fd8313',
    songCount: 38,
    durationLabel: '2h 49m',
    preview: 'Prahlad Shinde · Ajit Kadkade · Sudhir Phadke',
  },
  {
    id: '4Iv4SR3o3KfWSAHocjEqP6',
    number: '02',
    title: 'Hip-Hop',
    url: 'https://open.spotify.com/playlist/4Iv4SR3o3KfWSAHocjEqP6?si=d4d3191007914ba6',
    cover:
      'https://image-cdn-ak.spotifycdn.com/image/ab67706c0000da84dff2eef2ba4bf7b7fbbf22ad',
    songCount: 96,
    durationLabel: '5h 59m',
    preview: 'JAY-Z · Kanye West · Stronger · Heartless',
  },
  {
    id: '42dOLBzs1jgEfyAAKyOVay',
    number: '03',
    title: 'Desi Hip Hop [Hindi]',
    url: 'https://open.spotify.com/playlist/42dOLBzs1jgEfyAAKyOVay?si=cd932bb883624da3',
    cover:
      'https://mosaic.scdn.co/300/ab67616d00001e024f5466b4ba9b0c200ece1bd2ab67616d00001e026aa62177bba4bb05ef0ee971ab67616d00001e02a73a5dbd0074d594facf93aaab67616d00001e02ac2c70ea82ff332aeaf6c798',
    songCount: 146,
    preview: 'Jokhay · Talhah Yunus · JJ47 · Rawal · Calm',
  },
  {
    id: '1a2FO2oLdc9BBY9UYKmrh7',
    number: '04',
    title: 'दिल अभी भरा नहीं',
    url: 'https://open.spotify.com/playlist/1a2FO2oLdc9BBY9UYKmrh7?si=e8e36f4923ff4de4',
    cover:
      'https://image-cdn-fa.spotifycdn.com/image/ab67706c0000da8420d97cfb21cdd78616153ace',
    songCount: 64,
    durationLabel: '4h 49m',
    preview: 'Lata Mangeshkar · Kishore & R. D. Burman · Asha Bhosle · Rafi',
    note: 'आज तक न बिखरे हो, ख्वाबों की राहों में, आज तक तुम्हारे इंतज़ार में, दिल अधूरा रहा है',
  },
  {
    id: '3Z79t9dgp4Gpz6D169frEo',
    number: '05',
    title: 'Warm Hug 🤗',
    url: 'https://open.spotify.com/playlist/3Z79t9dgp4Gpz6D169frEo?si=946d4ed5e8dd4fb3',
    cover:
      'https://mosaic.scdn.co/300/ab67616d00001e0261694f071d402a10931d671eab67616d00001e0269a161580355f33d5342dc5cab67616d00001e02c82a4c10b28c394a59f70c0cab67616d00001e02f7c6e0a439f01c38bac5730c',
    songCount: 63,
    durationLabel: '4h 30m',
    preview: 'A.R. Rahman · Amit Trivedi · Javed Ali · Kailash Kher',
  },
];

interface PlaylistRackProps {
  theme: 'light' | 'dark';
}

export const PlaylistRack: React.FC<PlaylistRackProps> = ({ theme }) => {
  const [activeId, setActiveId] = useState<string>(SPOTIFY_PLAYLISTS[0].id);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [iframeLoadedId, setIframeLoadedId] = useState<string | null>(null);
  const [embedTheme, setEmbedTheme] = useState<'0' | '1'>(theme === 'dark' ? '0' : '1');
  const playerDockRef = useRef<HTMLDivElement | null>(null);

  const totalSongs = useMemo(
    () => SPOTIFY_PLAYLISTS.reduce((sum, pl) => sum + pl.songCount, 0),
    []
  );

  const activePlaylist =
    SPOTIFY_PLAYLISTS.find((p) => p.id === activeId) ?? SPOTIFY_PLAYLISTS[0];

  const isPlayerOpen = playingId === activePlaylist.id;
  const isIframeLoaded = iframeLoadedId === activePlaylist.id;

  const startPlayback = (id: string) => {
    setActiveId(id);
    if (playingId !== id) {
      // Capture theme only when launching the embed so Dark/Light toggles never reload the player
      setEmbedTheme(theme === 'dark' ? '0' : '1');
      setIframeLoadedId(null);
      setPlayingId(id);
    }
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      window.setTimeout(() => {
        playerDockRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 60);
    }
  };

  const handleSelect = (id: string) => {
    if (id === activeId) return;
    setActiveId(id);
    setPlayingId(null);
    setIframeLoadedId(null);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      window.setTimeout(() => {
        playerDockRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 60);
    }
  };

  return (
    <section
      aria-labelledby="playlists-heading"
      className="mt-12 pt-10 border-t border-[var(--border-subtle)]"
    >
      {/* Header with total song count */}
      <div className="mb-7 flex flex-wrap items-baseline justify-between gap-3">
        <div className="space-y-1">
          <h4
            id="playlists-heading"
            className="font-serif-editorial text-[32px] sm:text-[38px] font-normal leading-[1.04] tracking-[-0.02em] text-[var(--text-primary)]"
          >
            Playlists
          </h4>
          <p className="font-mono-code text-[11px] text-[var(--text-faint)] tabular-nums">
            {totalSongs} songs · {SPOTIFY_PLAYLISTS.length} Spotify mixes
          </p>
        </div>

        <div className="flex items-baseline gap-1.5 font-mono-code tabular-nums">
          <span className="text-[22px] sm:text-[26px] font-medium leading-none tracking-[-0.03em] text-[var(--text-primary)]">
            {totalSongs}
          </span>
          <span className="text-[11px] text-[var(--text-faint)]">total tracks</span>
        </div>
      </div>

      {/* Asymmetric Console: Tracklist Left + Instant Facade / On-Demand Spotify Player Right */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,370px)] gap-7 lg:gap-8 items-start">
        {/* Left: Numbered Editorial Playlist Index */}
        <ul className="divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
          {SPOTIFY_PLAYLISTS.map((pl) => {
            const isActive = activeId === pl.id;
            const isPlaying = playingId === pl.id;
            return (
              <li
                key={pl.id}
                className={`group relative transition-colors duration-200 ${
                  isActive ? 'bg-[var(--bg-surface)]/80' : 'hover:bg-[var(--bg-surface)]/45'
                }`}
              >
                {/* Crisp active vertical spine indicator */}
                <span
                  aria-hidden="true"
                  className={`absolute inset-y-0 left-0 w-[2px] bg-[var(--text-primary)] transition-opacity duration-200 ${
                    isActive ? 'opacity-100' : 'opacity-0'
                  }`}
                />

                <div className="flex items-center gap-3 sm:gap-4 px-3 sm:px-3.5 py-3.5">
                  {/* Cover thumb: clicking plays directly */}
                  <button
                    type="button"
                    onClick={() => startPlayback(pl.id)}
                    aria-label={`Play ${pl.title}`}
                    className="relative block size-12 sm:size-13 shrink-0 overflow-hidden rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-secondary)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  >
                    <img
                      src={pl.cover}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                    />
                    <span
                      aria-hidden="true"
                      className={`absolute inset-0 flex items-center justify-center bg-black/45 transition-opacity duration-200 ${
                        isPlaying || isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                      }`}
                    >
                      <Play
                        className="size-4 fill-white text-white translate-x-[0.5px]"
                        aria-hidden="true"
                      />
                    </span>
                  </button>

                  {/* Row select: instant preview switch */}
                  <button
                    type="button"
                    onClick={() => handleSelect(pl.id)}
                    aria-pressed={isActive}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] rounded-[6px]"
                  >
                    {/* Title + artist/track preview */}
                    <span className="min-w-0 flex-1 space-y-0.5">
                      <span className="flex items-baseline gap-2 min-w-0">
                        <span className="font-mono-code text-[10.5px] tabular-nums text-[var(--text-faint)] shrink-0">
                          {pl.number}
                        </span>
                        <span
                          className={`truncate text-[15px] sm:text-[15.5px] leading-[1.3] ${
                            isActive
                              ? 'font-medium text-[var(--text-primary)]'
                              : 'font-normal text-[var(--text-primary)]'
                          }`}
                        >
                          {pl.title}
                        </span>
                      </span>
                      <span className="block truncate pl-[22px] text-[12px] text-[var(--text-muted)]">
                        {pl.preview}
                      </span>
                    </span>

                    {/* Prominent exact song count & duration */}
                    <span className="flex shrink-0 flex-col items-end font-mono-code tabular-nums">
                      <span
                        className={`text-[12.5px] leading-tight ${
                          isActive
                            ? 'font-medium text-[var(--text-primary)]'
                            : 'text-[var(--text-secondary)]'
                        }`}
                      >
                        {pl.songCount}
                        <span className="ml-1 text-[10.5px] font-normal text-[var(--text-faint)]">
                          songs
                        </span>
                      </span>
                      {pl.durationLabel && (
                        <span className="text-[10px] text-[var(--text-faint)]">
                          {pl.durationLabel}
                        </span>
                      )}
                    </span>
                  </button>

                  {/* External Spotify link */}
                  <a
                    href={pl.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open ${pl.title} on Spotify`}
                    title="Open in Spotify"
                    className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-[var(--text-faint)] transition-colors hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]"
                  >
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </a>
                </div>
              </li>
            );
          })}
        </ul>

        {/* Right: Sticky On-Demand Spotify Player Dock */}
        <div
          ref={playerDockRef}
          className="lg:sticky lg:top-6 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5"
        >
          <div className="mb-3 flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <img
                src={activePlaylist.cover}
                alt=""
                className="size-9 shrink-0 rounded-[5px] border border-[var(--border-subtle)] object-cover"
              />
              <div className="min-w-0">
                <p className="truncate text-[14px] font-medium leading-tight text-[var(--text-primary)]">
                  {activePlaylist.title}
                </p>
                <p className="font-mono-code text-[10.5px] tabular-nums text-[var(--text-faint)]">
                  {activePlaylist.songCount} songs
                  {activePlaylist.durationLabel ? ` · ${activePlaylist.durationLabel}` : ''}
                </p>
              </div>
            </div>

            <a
              href={activePlaylist.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[var(--border-subtle)] px-2.5 py-1 font-mono-code text-[10.5px] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
            >
              <span>Spotify</span>
              <ArrowUpRight className="size-3" aria-hidden="true" />
            </a>
          </div>

          {activePlaylist.note && (
            <p className="mb-3 px-0.5 text-[12px] leading-[1.55] text-[var(--text-muted)]">
              {activePlaylist.note}
            </p>
          )}

          {/* Fixed-height player stage: zero layout shift, instant facade, smooth iframe fade-in */}
          <div className="relative h-[380px] w-full overflow-hidden rounded-[8px] bg-[var(--bg-secondary)]">
            {!isPlayerOpen ? (
              <button
                type="button"
                onClick={() => startPlayback(activePlaylist.id)}
                className="group/play relative flex h-full w-full flex-col items-center justify-center gap-5 px-6 text-center cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                {/* Soft cover art backdrop */}
                <img
                  src={activePlaylist.cover}
                  alt=""
                  decoding="async"
                  className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-30 blur-2xl transition-opacity duration-300 group-hover/play:opacity-40"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[var(--bg-canvas)]/90 via-[var(--bg-surface)]/55 to-[var(--bg-surface)]/45"
                />

                {/* Crisp square cover + center Play control */}
                <div className="relative size-36 sm:size-40 overflow-hidden rounded-[10px] border border-[var(--border-strong)]/60 shadow-[0_18px_40px_-18px_rgba(0,0,0,0.45)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/play:scale-[1.03]">
                  <img
                    src={activePlaylist.cover}
                    alt={activePlaylist.title}
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 flex items-center justify-center bg-black/28 transition-colors duration-200 group-hover/play:bg-black/38"
                  >
                    <span className="flex size-12 items-center justify-center rounded-full bg-white text-[#141413] shadow-md transition-transform duration-200 group-hover/play:scale-105">
                      <Play className="size-5 fill-current translate-x-[1px]" aria-hidden="true" />
                    </span>
                  </span>
                </div>

                {/* Minimal info & call-to-action */}
                <div className="relative space-y-1.5 max-w-[260px]">
                  <p className="truncate text-[16px] font-medium tracking-[-0.015em] text-[var(--text-primary)]">
                    {activePlaylist.title}
                  </p>
                  <p className="line-clamp-1 text-[12px] text-[var(--text-muted)]">
                    {activePlaylist.preview}
                  </p>
                  <p className="pt-1 font-mono-code text-[10.5px] tabular-nums text-[var(--text-secondary)]">
                    Play on Spotify · {activePlaylist.songCount} songs
                  </p>
                </div>
              </button>
            ) : (
              <>
                {/* Subtle shimmer backdrop while Spotify embed initializes */}
                <div
                  aria-hidden={isIframeLoaded}
                  className={`pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-3 transition-opacity duration-300 ${
                    isIframeLoaded ? 'opacity-0' : 'opacity-100'
                  }`}
                >
                  <img
                    src={activePlaylist.cover}
                    alt=""
                    className="absolute inset-0 h-full w-full scale-110 object-cover opacity-20 blur-2xl"
                  />
                  <div className="relative size-14 overflow-hidden rounded-[8px] border border-[var(--border-subtle)] animate-pulse">
                    <img
                      src={activePlaylist.cover}
                      alt=""
                      className="h-full w-full object-cover opacity-80"
                    />
                  </div>
                  <p className="relative font-mono-code text-[11px] text-[var(--text-muted)]">
                    Loading Spotify player…
                  </p>
                </div>

                <iframe
                  key={activePlaylist.id}
                  title={`Spotify playlist: ${activePlaylist.title}`}
                  src={`https://open.spotify.com/embed/playlist/${activePlaylist.id}?utm_source=generator&theme=${embedTheme}`}
                  width="100%"
                  height="380"
                  allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                  onLoad={() => setIframeLoadedId(activePlaylist.id)}
                  className={`relative block h-full w-full rounded-[8px] border-0 transition-opacity duration-300 ${
                    isIframeLoaded ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
