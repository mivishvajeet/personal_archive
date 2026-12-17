import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pause, Play, X } from 'lucide-react';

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
const DESKTOP_VOLUME = 28; // Soft, clear desktop listening level
const MOBILE_VOLUME = 56; // Clear, smooth, non-harsh mobile speaker level
const PRE_FADE_VOLUME = 3; // Silent-safe baseline to eliminate digital click/pop transients

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
  cueVideoById?: (opts: { videoId: string; startSeconds?: number }) => void;
  setVolume: (volume: number) => void;
  getVolume: () => number;
  unMute?: () => void;
  mute?: () => void;
  isMuted?: () => boolean;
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
    UNSTARTED?: number;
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

function getTargetVolume(): number {
  if (typeof window === 'undefined') return DESKTOP_VOLUME;
  return window.matchMedia('(pointer: coarse)').matches ? MOBILE_VOLUME : DESKTOP_VOLUME;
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
  const hasFadedInRef = useRef<boolean>(false);
  const fadeRafRef = useRef<number>(0);
  const watchdogTimerRef = useRef<number>(0);
  const settleTimerRef = useRef<number>(0);

  const [entered, setEntered] = useState(false);
  const [cycle, setCycle] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [showInlineEmbed, setShowInlineEmbed] = useState(false);

  const config = STAGE_CONFIG[stage];
  const letters = config.phrase.split('');
  const isRock = stage === 'rock';

  const clearTimers = useCallback(() => {
    if (watchdogTimerRef.current) {
      window.clearTimeout(watchdogTimerRef.current);
      watchdogTimerRef.current = 0;
    }
    if (settleTimerRef.current) {
      window.clearTimeout(settleTimerRef.current);
      settleTimerRef.current = 0;
    }
  }, []);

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
      if (fadeRafRef.current) window.clearInterval(fadeRafRef.current);
      const stepMs = 45;
      const totalSteps = Math.max(1, Math.round(durationMs / stepMs));
      let currentStep = 0;

      try {
        player.setVolume(Math.round(from));
      } catch {
        onDone?.();
        return;
      }

      fadeRafRef.current = window.setInterval(() => {
        currentStep += 1;
        const progress = Math.min(1, currentStep / totalSteps);
        // Smooth S-curve (ease-in-out sine) with low postMessage frequency so mobile audio never stutters
        const eased = 0.5 - 0.5 * Math.cos(Math.PI * progress);
        const vol = Math.round(Math.max(0, Math.min(100, from + (to - from) * eased)));
        try {
          player.setVolume(vol);
        } catch {
          // Ignore mobile hardware-volume restrictions
        }
        if (progress >= 1) {
          window.clearInterval(fadeRafRef.current);
          fadeRafRef.current = 0;
          onDone?.();
        }
      }, stepMs);
    },
    []
  );

  const armMobilePlaybackWatchdog = useCallback(() => {
    clearTimers();
    watchdogTimerRef.current = window.setTimeout(() => {
      watchdogTimerRef.current = 0;
      if (!isPlayingRef.current) {
        // Reveal pre-cued player directly if strict mobile browser blocks JS autoplay
        setIsConnecting(false);
        setShowInlineEmbed(true);
      }
    }, 1500);
  }, [clearTimers]);

  const startFromClip = useCallback(
    (player: YTPlayerInstance) => {
      pendingPlayRef.current = false;
      hasFadedInRef.current = false;
      setIsConnecting(true);
      armMobilePlaybackWatchdog();

      try {
        player.unMute?.();
        // Start softly at PRE_FADE_VOLUME and bloom only after PLAYING stabilizes
        player.setVolume(PRE_FADE_VOLUME);
        const t = player.getCurrentTime?.() ?? START_SECONDS;
        if (t > 0 && t < START_SECONDS - 0.5) {
          player.seekTo(START_SECONDS, true);
        }
        player.playVideo();
      } catch {
        setIsConnecting(false);
        setShowInlineEmbed(true);
      }
    },
    [armMobilePlaybackWatchdog]
  );

  // Eagerly initialize & pre-cue YouTube IFrame Player API at 1:13 so playback never hits 0:00
  useEffect(() => {
    if (!isRock) return;
    let cancelled = false;

    loadYouTubeIframeApi()
      .then((YT) => {
        if (cancelled || !ytMountRef.current || playerRef.current) return;
        playerRef.current = new YT.Player(ytMountRef.current, {
          width: 240,
          height: 135,
          videoId: YOUTUBE_VIDEO_ID,
          playerVars: {
            autoplay: 0,
            controls: 1,
            disablekb: 0,
            enablejsapi: 1,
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
              try {
                target.unMute?.();
                target.setVolume(PRE_FADE_VOLUME);
              } catch {
                // Ignore mobile OS volume limits
              }
              if (pendingPlayRef.current) {
                startFromClip(target);
              }
            },
            onStateChange: ({ data, target }) => {
              if (cancelled) return;
              const { PLAYING, PAUSED, ENDED, BUFFERING } = YT.PlayerState;
              if (data === PLAYING) {
                clearTimers();
                setIsConnecting(false);

                isPlayingRef.current = true;
                setIsPlaying(true);

                const currentTime = target.getCurrentTime?.() ?? START_SECONDS;
                if (currentTime < START_SECONDS - 0.5) {
                  // Keep volume whisper-low during re-seek so no 0:00 glitch leaks out
                  try {
                    target.setVolume(PRE_FADE_VOLUME);
                    target.seekTo(START_SECONDS, true);
                  } catch {
                    // Ignore
                  }
                  settleTimerRef.current = window.setTimeout(() => {
                    if (cancelled || !isPlayingRef.current || hasFadedInRef.current) return;
                    hasFadedInRef.current = true;
                    fadeVolume(target, PRE_FADE_VOLUME, getTargetVolume(), 480);
                  }, 140);
                } else if (!hasFadedInRef.current) {
                  // Delay volume ramp slightly after decoder lock so mobile speaker pop never hits
                  settleTimerRef.current = window.setTimeout(() => {
                    if (cancelled || !isPlayingRef.current || hasFadedInRef.current) return;
                    hasFadedInRef.current = true;
                    try {
                      target.unMute?.();
                    } catch {
                      // Ignore
                    }
                    fadeVolume(target, PRE_FADE_VOLUME, getTargetVolume(), 480);
                  }, 100);
                }
              } else if (data === BUFFERING) {
                if (settleTimerRef.current) {
                  window.clearTimeout(settleTimerRef.current);
                  settleTimerRef.current = 0;
                }
                setIsConnecting(true);
              } else if (data === PAUSED) {
                isPlayingRef.current = false;
                hasFadedInRef.current = false;
                setIsPlaying(false);
                setIsConnecting(false);
              } else if (data === ENDED) {
                clearTimers();
                isPlayingRef.current = false;
                hasFadedInRef.current = false;
                setIsPlaying(false);
                setIsConnecting(false);
                try {
                  target.setVolume(PRE_FADE_VOLUME);
                  target.cueVideoById?.({
                    videoId: YOUTUBE_VIDEO_ID,
                    startSeconds: START_SECONDS,
                  });
                } catch {
                  target.seekTo(START_SECONDS, true);
                  target.pauseVideo();
                }
              }
            },
            onError: () => {
              clearTimers();
              isPlayingRef.current = false;
              hasFadedInRef.current = false;
              pendingPlayRef.current = false;
              setIsPlaying(false);
              setIsConnecting(false);
            },
          },
        });
      })
      .catch(() => {
        // Ignore network errors cleanly
      });

    return () => {
      cancelled = true;
      clearTimers();
      if (fadeRafRef.current) window.clearInterval(fadeRafRef.current);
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
  }, [clearTimers, fadeVolume, isRock, startFromClip]);

  const handleClick = () => {
    setCycle((c) => c + 1);

    try {
      navigator.vibrate?.(10);
    } catch {
      // Ignore unsupported haptic APIs
    }

    if (!isRock) return;

    const player = playerRef.current;
    if (!player || !playerReadyRef.current) {
      pendingPlayRef.current = true;
      setIsConnecting(true);
      armMobilePlaybackWatchdog();
      return;
    }

    if (isPlayingRef.current) {
      clearTimers();
      isPlayingRef.current = false;
      hasFadedInRef.current = false;
      setIsPlaying(false);
      setIsConnecting(false);
      const currentVol = player.getVolume?.() ?? getTargetVolume();
      fadeVolume(player, currentVol, PRE_FADE_VOLUME, 180, () => {
        player.pauseVideo();
        try {
          player.cueVideoById?.({
            videoId: YOUTUBE_VIDEO_ID,
            startSeconds: START_SECONDS,
          });
        } catch {
          player.seekTo(START_SECONDS, true);
        }
      });
    } else {
      startFromClip(player);
    }
  };

  return (
    <div
      ref={hostRef}
      data-stage={stage}
      data-entered={entered ? 'true' : 'false'}
      data-playing={isPlaying ? 'true' : 'false'}
      className="sj-beat border-t border-dashed border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
    >
      <div
        role="button"
        tabIndex={0}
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
            ? `${config.phrase} — ${isPlaying ? 'Pause' : 'Play'} Vintage Vuitton`
            : `${config.phrase} — click to replay animation`
        }
        className="group relative overflow-hidden px-5 sm:px-6 py-3 select-none cursor-pointer transition-[background-color,transform] duration-200 active:scale-[0.994] hover:bg-[var(--bg-section-bar)]/70 focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent)]"
      >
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
              className="inline-flex h-7 w-11 items-center justify-center shrink-0"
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
                  width="38"
                  height="26"
                  viewBox="0 0 38 26"
                  fill="none"
                  className="overflow-visible text-[var(--accent-mint)]"
                >
                  {/* Soil horizon & germinating seed pulse */}
                  <path
                    d="M5 23H33"
                    stroke="var(--border-strong)"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                  />
                  <circle
                    cx="18"
                    cy="23"
                    r="2.2"
                    fill="currentColor"
                    className="sj-grow-seed"
                  />

                  <g className="sj-grow-sway">
                    {/* Main curved botanical stem */}
                    <path
                      d="M18 23 C18 17.5, 16.2 13, 18.4 6.5"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      className="sj-grow-stem"
                    />
                    {/* Secondary side shoot */}
                    <path
                      d="M17.8 15.5 C21.8 14.4, 24.8 12.2, 27.2 9.2"
                      stroke="currentColor"
                      strokeWidth="1.25"
                      strokeLinecap="round"
                      className="sj-grow-branch"
                    />

                    {/* Lower-left veined leaf */}
                    <g className="sj-grow-leaf-l">
                      <path
                        d="M17.4 16.5 C12.6 16.6, 8.6 14.2, 7.6 10.6 C11.4 10.3, 15.2 12.6, 17.4 16.5 Z"
                        fill="currentColor"
                        fillOpacity="0.2"
                        stroke="currentColor"
                        strokeWidth="1.15"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M17 16 C14.2 14.4, 11.4 12.8, 9.2 11.6"
                        stroke="currentColor"
                        strokeWidth="0.9"
                        strokeLinecap="round"
                        opacity="0.7"
                      />
                    </g>

                    {/* Mid-right veined leaf */}
                    <g className="sj-grow-leaf-r">
                      <path
                        d="M17.8 12.2 C22.2 11.6, 25.4 8.6, 25.6 4.8 C21.8 5.2, 18.8 8.2, 17.8 12.2 Z"
                        fill="currentColor"
                        fillOpacity="0.28"
                        stroke="currentColor"
                        strokeWidth="1.15"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M18.1 11.6 C20.4 9.6, 22.4 7.8, 24.1 6.2"
                        stroke="currentColor"
                        strokeWidth="0.9"
                        strokeLinecap="round"
                        opacity="0.7"
                      />
                    </g>

                    {/* Branch tip leaf */}
                    <g className="sj-grow-leaf-tip">
                      <path
                        d="M27.2 9.2 C30 9.1, 32.1 7.6, 32.5 5.4 C30.1 5.4, 28.2 7, 27.2 9.2 Z"
                        fill="currentColor"
                        fillOpacity="0.25"
                        stroke="currentColor"
                        strokeWidth="1.05"
                        strokeLinejoin="round"
                      />
                    </g>

                    {/* Expanding canopy aura & vibrant apex bud */}
                    <circle
                      cx="18.4"
                      cy="5.8"
                      r="4.2"
                      fill="currentColor"
                      fillOpacity="0.16"
                      className="sj-grow-halo"
                    />
                    <circle
                      cx="18.4"
                      cy="5.8"
                      r="2.6"
                      stroke="currentColor"
                      strokeWidth="0.95"
                      className="sj-grow-ring"
                    />
                    <circle
                      cx="18.4"
                      cy="5.8"
                      r="1.7"
                      fill="currentColor"
                      className="sj-grow-bud"
                    />
                  </g>

                  {/* Continuous upward growth sparks */}
                  <circle cx="12" cy="8" r="0.95" fill="currentColor" className="sj-grow-spark sj-spark-1" />
                  <circle cx="24" cy="4.5" r="0.9" fill="currentColor" className="sj-grow-spark sj-spark-2" />
                  <circle cx="29.5" cy="11" r="0.85" fill="currentColor" className="sj-grow-spark sj-spark-3" />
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

            {/* Always-steady track label ("Vintage Vuitton") with zero timestamp text flicker */}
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
                    <Play
                      className={`w-2.5 h-2.5 shrink-0 fill-current ${
                        isConnecting ? 'animate-pulse opacity-65' : ''
                      }`}
                      aria-hidden="true"
                    />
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

      {/* Persistent in-viewport YouTube player host */}
      {isRock && (
        <div
          className={
            showInlineEmbed
              ? 'px-5 sm:px-6 pb-3 pt-1 flex flex-col gap-2 border-t border-dashed border-[var(--border-subtle)] bg-[var(--bg-section-bar)]/45'
              : 'pointer-events-none fixed bottom-2 right-2 z-0 h-[135px] w-[240px] overflow-hidden opacity-[0.004]'
          }
          aria-hidden={!showInlineEmbed}
        >
          {showInlineEmbed && (
            <div className="flex items-center justify-between gap-2 text-[11px] font-mono-code text-[var(--text-muted)]">
              <span>Tap play below — Vintage Vuitton</span>
              <button
                type="button"
                onClick={() => setShowInlineEmbed(false)}
                className="inline-flex h-5 w-5 items-center justify-center rounded text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                aria-label="Hide player"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
          <div
            className={
              showInlineEmbed
                ? 'w-[240px] h-[135px] overflow-hidden rounded-[6px] border border-[var(--border-subtle)] bg-black'
                : 'h-[135px] w-[240px]'
            }
          >
            <div ref={ytMountRef} />
          </div>
        </div>
      )}
    </div>
  );
};
