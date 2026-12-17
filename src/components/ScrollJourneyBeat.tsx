import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';

export type JourneyStageId = 'rock' | 'roll' | 'bloom' | 'grow';

interface StageConfig {
  step: number;
  index: string;
  phrase: string;
}

const STAGE_CONFIG: Record<JourneyStageId, StageConfig> = {
  rock: {
    step: 1,
    index: '01',
    phrase: 'I rock',
  },
  roll: {
    step: 2,
    index: '02',
    phrase: 'I roll',
  },
  bloom: {
    step: 3,
    index: '03',
    phrase: 'I bloom',
  },
  grow: {
    step: 4,
    index: '04',
    phrase: 'I grow',
  },
};

const YOUTUBE_VIDEO_ID = 'oR30PyN0CPg';
const START_SECONDS = 73; // 1:13
const TARGET_VOLUME = 22; // Soft, comfortable listening level

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
  setVolume: (volume: number) => void;
  getVolume: () => number;
  getCurrentTime: () => number;
  getPlayerState: () => number;
  destroy: () => void;
}

interface YTApi {
  Player: new (
    el: HTMLElement | string,
    opts: {
      height?: string | number;
      width?: string | number;
      videoId: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (e: { target: YTPlayerInstance }) => void;
        onStateChange?: (e: { data: number; target: YTPlayerInstance }) => void;
        onError?: () => void;
      };
    }
  ) => YTPlayerInstance;
  PlayerState: {
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
    BUFFERING: number;
  };
}

declare global {
  interface Window {
    YT?: YTApi;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let ytApiPromise: Promise<YTApi> | null = null;

function loadYouTubeIframeApi(): Promise<YTApi> {
  if (typeof window === 'undefined') return Promise.reject(new Error('No window'));
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise<YTApi>((resolve) => {
    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prevReady?.();
      if (window.YT?.Player) resolve(window.YT);
    };

    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://www.youtube.com/iframe_api"]'
    );
    if (!existing) {
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      document.head.appendChild(script);
    }
  });

  return ytApiPromise;
}

interface ScrollJourneyBeatProps {
  stage: JourneyStageId;
}

export const ScrollJourneyBeat: React.FC<ScrollJourneyBeatProps> = ({ stage }) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const ytMountRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const playerReadyRef = useRef<boolean>(false);
  const pendingPlayRef = useRef<boolean>(false);
  const isPlayingRef = useRef<boolean>(false);
  const fadeRafRef = useRef<number>(0);

  const [entered, setEntered] = useState(false);
  const [cycle, setCycle] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const config = STAGE_CONFIG[stage];
  const letters = config.phrase.split('');
  const isRock = stage === 'rock';

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || typeof IntersectionObserver === 'undefined') {
      setEntered(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setEntered(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.2, rootMargin: '80px 0px -20px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const fadeVolume = useCallback(
    (
      player: YTPlayerInstance,
      from: number,
      to: number,
      durationMs: number,
      onDone?: () => void
    ) => {
      if (fadeRafRef.current) window.cancelAnimationFrame(fadeRafRef.current);
      const start = performance.now();
      player.setVolume(Math.round(from));

      const step = (now: number) => {
        const progress = Math.min(1, (now - start) / durationMs);
        const eased = progress * (2 - progress);
        const vol = Math.round(Math.max(0, Math.min(100, from + (to - from) * eased)));
        player.setVolume(vol);
        if (progress < 1) {
          fadeRafRef.current = window.requestAnimationFrame(step);
        } else {
          fadeRafRef.current = 0;
          onDone?.();
        }
      };
      fadeRafRef.current = window.requestAnimationFrame(step);
    },
    []
  );

  const startFromClip = useCallback(
    (player: YTPlayerInstance) => {
      pendingPlayRef.current = false;
      player.setVolume(0);
      player.seekTo(START_SECONDS, true);
      player.playVideo();
      isPlayingRef.current = true;
      setIsPlaying(true);
      fadeVolume(player, 0, TARGET_VOLUME, 480);
    },
    [fadeVolume]
  );

  // Warm hidden YouTube IFrame Player API when the I rock stage approaches viewport (never autoplays)
  useEffect(() => {
    if (!isRock) return;
    let cancelled = false;
    let initStarted = false;

    const ensurePlayer = () => {
      if (initStarted || cancelled || !ytMountRef.current) return;
      initStarted = true;

      loadYouTubeIframeApi()
        .then((YT) => {
          if (cancelled || !ytMountRef.current || playerRef.current) return;
          playerRef.current = new YT.Player(ytMountRef.current, {
            width: 1,
            height: 1,
            videoId: YOUTUBE_VIDEO_ID,
            playerVars: {
              autoplay: 0,
              controls: 0,
              disablekb: 1,
              fs: 0,
              iv_load_policy: 3,
              modestbranding: 1,
              playsinline: 1,
              rel: 0,
              start: START_SECONDS,
              origin: window.location.origin,
            },
            events: {
              onReady: ({ target }) => {
                if (cancelled) return;
                playerReadyRef.current = true;
                target.setVolume(TARGET_VOLUME);
                target.seekTo(START_SECONDS, true);
                if (pendingPlayRef.current) {
                  startFromClip(target);
                }
              },
              onStateChange: ({ data, target }) => {
                if (cancelled) return;
                const { PLAYING, PAUSED, ENDED } = YT.PlayerState;
                if (data === PLAYING) {
                  // Guard against seeking earlier than 1:13
                  if (target.getCurrentTime() < START_SECONDS - 1) {
                    target.seekTo(START_SECONDS, true);
                  }
                  isPlayingRef.current = true;
                  setIsPlaying(true);
                } else if (data === PAUSED) {
                  isPlayingRef.current = false;
                  setIsPlaying(false);
                } else if (data === ENDED) {
                  // Reset cleanly back to 1:13 so only the 1:13+ section ever plays
                  isPlayingRef.current = false;
                  setIsPlaying(false);
                  target.seekTo(START_SECONDS, true);
                  target.pauseVideo();
                }
              },
              onError: () => {
                isPlayingRef.current = false;
                pendingPlayRef.current = false;
                setIsPlaying(false);
              },
            },
          });
        })
        .catch(() => {
          // Ignore network errors cleanly
        });
    };

    const el = hostRef.current;
    const io =
      el && typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            ([entry]) => {
              if (entry.isIntersecting) {
                ensurePlayer();
                io?.disconnect();
              }
            },
            { rootMargin: '360px 0px' }
          )
        : null;

    if (io && el) {
      io.observe(el);
    } else {
      ensurePlayer();
    }

    return () => {
      cancelled = true;
      io?.disconnect();
      if (fadeRafRef.current) window.cancelAnimationFrame(fadeRafRef.current);
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {
          // Ignore teardown errors
        }
        playerRef.current = null;
      }
      playerReadyRef.current = false;
    };
  }, [isRock, startFromClip]);

  const handleClick = () => {
    setCycle((c) => c + 1);

    if (!isRock) return;

    const player = playerRef.current;
    if (!player || !playerReadyRef.current) {
      pendingPlayRef.current = !pendingPlayRef.current;
      return;
    }

    if (isPlayingRef.current) {
      isPlayingRef.current = false;
      setIsPlaying(false);
      const currentVol = player.getVolume?.() ?? TARGET_VOLUME;
      fadeVolume(player, currentVol, 0, 220, () => {
        player.pauseVideo();
        player.seekTo(START_SECONDS, true);
      });
    } else {
      startFromClip(player);
    }
  };

  return (
    <div
      ref={hostRef}
      role="button"
      tabIndex={0}
      data-stage={stage}
      data-entered={entered ? 'true' : 'false'}
      data-playing={isPlaying ? 'true' : 'false'}
      onClick={handleClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleClick();
        }
      }}
      aria-pressed={isRock ? isPlaying : undefined}
      aria-label={
        isRock
          ? `${config.phrase} — ${isPlaying ? 'Pause' : 'Play'} Vintage Vuitton from 1:13`
          : `${config.phrase} — click to replay animation`
      }
      className="sj-beat group relative overflow-hidden border-t border-dashed border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-5 sm:px-6 py-3 select-none cursor-pointer transition-colors duration-200 hover:bg-[var(--bg-section-bar)]/70 focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent)]"
    >
      {/* Visually hidden YouTube embed host for 1:13+ audio playback */}
      {isRock && (
        <div
          className="pointer-events-none fixed -left-[9999px] -top-[9999px] h-px w-px overflow-hidden opacity-0"
          aria-hidden="true"
        >
          <div ref={ytMountRef} />
        </div>
      )}

      {/* Traveling light pulse along the top dashed boundary */}
      <div
        key={`sweep-${cycle}`}
        className="sj-hairline-sweep pointer-events-none absolute top-0 left-0 h-[1.5px] w-36 opacity-0"
        aria-hidden="true"
      />

      <div
        key={cycle}
        className="relative z-10 flex items-center justify-between gap-3"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          {/* Monospace step index */}
          <span className="font-mono-code text-[10.5px] font-medium text-[var(--accent)] tabular-nums shrink-0">
            {config.index}
          </span>

          {/* Rich animated kinetic micro-scene per stage */}
          <span
            className="inline-flex h-6 w-11 items-center justify-center shrink-0"
            aria-hidden="true"
          >
            {stage === 'rock' && (
              <svg
                width="40"
                height="22"
                viewBox="0 0 40 22"
                fill="none"
                className="overflow-visible text-[var(--accent)]"
              >
                <path
                  d="M2 11 Q 11 11, 20 11 T 38 11"
                  stroke="var(--border-strong)"
                  strokeWidth="1"
                  strokeDasharray="2 2"
                  opacity="0.65"
                />
                <path
                  d="M2 11 Q 11 5.5, 20 11 T 38 11"
                  stroke="currentColor"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                  className="sj-rock-wave"
                />
                <g className="sj-rock-body">
                  <polygon
                    points="20,3 26,10 23.5,18 16.5,18 14,10"
                    fill="currentColor"
                    fillOpacity="0.16"
                    stroke="currentColor"
                    strokeWidth="1.35"
                    strokeLinejoin="round"
                  />
                  <circle cx="20" cy="11" r="1.6" fill="currentColor" />
                </g>
                <path
                  d="M9 7 A 6.5 6.5 0 0 0 9 15"
                  stroke="currentColor"
                  strokeWidth="1.15"
                  strokeLinecap="round"
                  className="sj-rock-arc sj-rock-arc-l"
                />
                <path
                  d="M31 7 A 6.5 6.5 0 0 1 31 15"
                  stroke="currentColor"
                  strokeWidth="1.15"
                  strokeLinecap="round"
                  className="sj-rock-arc sj-rock-arc-r"
                />
              </svg>
            )}

            {stage === 'roll' && (
              <span className="relative block h-5 w-11 overflow-visible">
                <span className="absolute inset-x-0 bottom-[2px] border-b border-dashed border-[var(--border-strong)]" />
                <span className="sj-roll-streak sj-roll-streak-1 absolute bottom-[6px] left-1 h-[1.5px] w-3 rounded-full bg-[var(--accent)]/60" />
                <span className="sj-roll-streak sj-roll-streak-2 absolute bottom-[9px] left-2 h-[1.5px] w-2 rounded-full bg-[var(--accent)]/40" />
                <span className="sj-roll-wheel-wrap absolute bottom-[2px] left-0 inline-flex h-3.5 w-3.5 items-center justify-center">
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 14 14"
                    fill="none"
                    className="sj-roll-wheel text-[var(--accent)]"
                  >
                    <circle
                      cx="7"
                      cy="7"
                      r="5.5"
                      stroke="currentColor"
                      strokeWidth="1.35"
                      fill="currentColor"
                      fillOpacity="0.14"
                    />
                    <path
                      d="M7 2V12M2 7H12M3.5 3.5L10.5 10.5"
                      stroke="currentColor"
                      strokeWidth="1"
                      strokeLinecap="round"
                    />
                    <circle cx="7" cy="7" r="1.4" fill="currentColor" />
                  </svg>
                </span>
              </span>
            )}

            {stage === 'bloom' && (
              <svg
                width="26"
                height="22"
                viewBox="0 0 26 22"
                fill="none"
                className="overflow-visible text-[var(--accent-warm)]"
              >
                <g className="sj-bloom-outer">
                  <path
                    d="M13 2C14.8 6 17.5 8.2 21.5 11C17.5 13.8 14.8 16 13 20C11.2 16 8.5 13.8 4.5 11C8.5 8.2 11.2 6 13 2Z"
                    fill="currentColor"
                    fillOpacity="0.14"
                    stroke="currentColor"
                    strokeWidth="1.15"
                    strokeLinejoin="round"
                  />
                </g>
                <g className="sj-bloom-inner">
                  <path
                    d="M13 4.5C14.1 7.8 16.2 9.9 19.5 11C16.2 12.1 14.1 14.2 13 17.5C11.9 14.2 9.8 12.1 6.5 11C9.8 9.9 11.9 7.8 13 4.5Z"
                    fill="currentColor"
                    fillOpacity="0.24"
                    stroke="currentColor"
                    strokeWidth="1.15"
                    strokeLinejoin="round"
                  />
                </g>
                <circle cx="13" cy="11" r="1.8" fill="currentColor" className="sj-bloom-core" />
                <circle cx="5" cy="5" r="1" fill="currentColor" className="sj-bloom-mote sj-mote-1" />
                <circle cx="21" cy="5.5" r="1" fill="currentColor" className="sj-bloom-mote sj-mote-2" />
                <circle cx="22" cy="16.5" r="0.9" fill="currentColor" className="sj-bloom-mote sj-mote-3" />
              </svg>
            )}

            {stage === 'grow' && (
              <svg
                width="28"
                height="22"
                viewBox="0 0 28 22"
                fill="none"
                className="overflow-visible text-[var(--accent-mint)]"
              >
                <path
                  d="M6 20H22"
                  stroke="var(--border-strong)"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
                <g className="sj-grow-sway">
                  <path
                    d="M14 20 C14 14, 13.5 9, 14 4"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    className="sj-grow-stem"
                  />
                  <path
                    d="M14 14 C10 14, 7 11.5, 6.5 8.5 C9.8 8.5, 12.6 10.5, 14 14 Z"
                    fill="currentColor"
                    fillOpacity="0.22"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeLinejoin="round"
                    className="sj-grow-leaf-l"
                  />
                  <path
                    d="M14 11 C18 11, 21 8.5, 21.5 5.5 C18.2 5.5, 15.4 7.5, 14 11 Z"
                    fill="currentColor"
                    fillOpacity="0.28"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeLinejoin="round"
                    className="sj-grow-leaf-r"
                  />
                  <circle cx="14" cy="3.5" r="3.4" fill="currentColor" fillOpacity="0.16" className="sj-grow-halo" />
                  <circle cx="14" cy="3.5" r="1.7" fill="currentColor" className="sj-grow-bud" />
                </g>
              </svg>
            )}
          </span>

          {/* Kinetic per-letter animated typography */}
          <span
            className={`sj-phrase sj-phrase-${stage} inline-flex items-baseline font-serif-editorial italic text-[20px] leading-none text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors`}
            aria-label={config.phrase}
          >
            {letters.map((ch, idx) => (
              <span
                key={`${stage}-${idx}`}
                aria-hidden="true"
                className="sj-char inline-block"
                style={{ '--char-i': idx } as React.CSSProperties}
              >
                {ch === ' ' ? '\u00A0' : ch}
              </span>
            ))}
          </span>

          {/* Soft click-to-play track cue only on "I rock" */}
          {isRock && (
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono-code text-[10px] transition-all duration-200 ${
                isPlaying
                  ? 'border-[var(--accent)]/50 bg-[var(--accent)]/12 text-[var(--accent)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)] group-hover:border-[var(--accent)]/40 group-hover:text-[var(--accent)]'
              }`}
            >
              {isPlaying ? (
                <>
                  <Pause className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                  <span>Vintage Vuitton</span>
                  <span className="inline-flex h-2.5 items-end gap-[1.5px]" aria-hidden="true">
                    <span className="sj-eq-bar sj-eq-1 w-[1.5px] h-2 rounded-full bg-current" />
                    <span className="sj-eq-bar sj-eq-2 w-[1.5px] h-2.5 rounded-full bg-current" />
                    <span className="sj-eq-bar sj-eq-3 w-[1.5px] h-1.5 rounded-full bg-current" />
                  </span>
                </>
              ) : (
                <>
                  <Play className="w-2.5 h-2.5 shrink-0 fill-current" aria-hidden="true" />
                  <span>Vintage Vuitton</span>
                </>
              )}
            </span>
          )}
        </div>

        {/* 4-stage journey trail */}
        <div
          className="flex items-center gap-1.5 shrink-0"
          aria-label={`Stage ${config.step} of 4`}
        >
          {[1, 2, 3, 4].map((dot) => {
            const isCurrent = dot === config.step;
            const isPassed = dot < config.step;
            return (
              <span
                key={dot}
                className={`relative block rounded-full transition-all duration-300 ${
                  isCurrent
                    ? 'sj-dot-active h-1.5 w-4 bg-[var(--accent)]'
                    : isPassed
                      ? 'h-1.5 w-1.5 bg-[var(--accent)]/45'
                      : 'h-1.5 w-1.5 border border-[var(--border-strong)] bg-transparent'
                }`}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};
