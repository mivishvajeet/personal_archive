import React, { useCallback, useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { RotatingEarthCanvas } from './RotatingEarthCanvas';
import { loadYouTubeIframeApi, type YTPlayerInstance } from '../utils/youtubeApi';

interface EditorialFooterProps {
  personal: {
    name: string;
    location: string;
    email: string;
    github: string;
    linkedin: string;
  };
  theme: 'dark' | 'light';
  minimal?: boolean;
  paused?: boolean;
}

interface FooterStar {
  left: string;
  top: string;
  xPct: number;
  yPct: number;
  size: number;
  kind: 'sparkle' | 'dot';
  dur: string;
  delay: string;
}

interface IsroSatellite {
  name: string;
  orbit: string;
}

const QUOTE_WORDS = [
  'The',
  'soul',
  'becomes',
  'dyed',
  'with',
  'the',
  'color',
  'of',
  'its',
  'thoughts.',
];

// Minimal, quiet stars across the outer footer margins (both dark & light themes)
const FOOTER_STARS: FooterStar[] = [
  { left: '8%', top: '14%', xPct: 0.08, yPct: 0.14, size: 6.5, kind: 'sparkle', dur: '5.2s', delay: '0.3s' },
  { left: '16%', top: '42%', xPct: 0.16, yPct: 0.42, size: 2.2, kind: 'dot', dur: '4.4s', delay: '1.2s' },
  { left: '26%', top: '18%', xPct: 0.26, yPct: 0.18, size: 2.2, kind: 'dot', dur: '4.8s', delay: '0.6s' },
  { left: '76%', top: '16%', xPct: 0.76, yPct: 0.16, size: 2.2, kind: 'dot', dur: '4.5s', delay: '1.5s' },
  { left: '88%', top: '28%', xPct: 0.88, yPct: 0.28, size: 6.5, kind: 'sparkle', dur: '5.4s', delay: '0.9s' },
];

const ISRO_SATELLITES: IsroSatellite[] = [
  { name: 'Cartosat-3', orbit: 'LEO · 505 km' },
  { name: 'NISAR', orbit: 'LEO · 747 km' },
  { name: 'Resourcesat-2A', orbit: 'SSO · 817 km' },
  { name: 'Oceansat-3', orbit: 'SSO · 742 km' },
];

const DREAM_VIDEO_ID = 'P-X-iHTe5PI';
const DREAM_START_SEC = 16; // 0:16
const DREAM_END_SEC = 110; // 1:50
const DREAM_FADE_OUT_AT = 108.4;
const DREAM_PRE_FADE_VOL = 3;
const DREAM_DESKTOP_VOL = 28;
const DREAM_MOBILE_VOL = 56;

function getDreamTargetVolume(): number {
  if (typeof window === 'undefined') return DREAM_DESKTOP_VOL;
  return window.matchMedia('(pointer: coarse)').matches ? DREAM_MOBILE_VOL : DREAM_DESKTOP_VOL;
}

export const EditorialFooter: React.FC<EditorialFooterProps> = ({
  personal,
  theme,
  minimal = false,
  paused = false,
}) => {
  const footerRef = useRef<HTMLElement | null>(null);
  const orbitSvgRef = useRef<SVGSVGElement | null>(null);
  const sparkleCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const ytMountRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const playerReadyRef = useRef(false);
  const pendingPlayRef = useRef(false);
  const isPlayingRef = useRef(false);
  const hasFadedInRef = useRef(false);
  const isFadingOutRef = useRef(false);
  const fadeIntervalRef = useRef<number>(0);
  const watchdogTimerRef = useRef<number>(0);
  const settleTimerRef = useRef<number>(0);
  const endMonitorRef = useRef<number>(0);
  const burstTriggerRef = useRef<(() => void) | null>(null);

  const [isVisible, setIsVisible] = useState(false);
  const [inViewport, setInViewport] = useState(false);
  const [ytRequested, setYtRequested] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [satHovered, setSatHovered] = useState(false);
  const [satIndex, setSatIndex] = useState(0);
  const [isPlayingSong, setIsPlayingSong] = useState(false);
  const [showInlineEmbed, setShowInlineEmbed] = useState(false);

  const clearAudioTimers = useCallback(() => {
    if (watchdogTimerRef.current) {
      window.clearTimeout(watchdogTimerRef.current);
      watchdogTimerRef.current = 0;
    }
    if (settleTimerRef.current) {
      window.clearTimeout(settleTimerRef.current);
      settleTimerRef.current = 0;
    }
    if (endMonitorRef.current) {
      window.clearInterval(endMonitorRef.current);
      endMonitorRef.current = 0;
    }
  }, []);

  const fadeVolume = useCallback(
    (
      player: YTPlayerInstance,
      from: number,
      to: number,
      durationMs: number,
      onDone?: () => void
    ) => {
      if (fadeIntervalRef.current) window.clearInterval(fadeIntervalRef.current);
      const stepMs = 45;
      const totalSteps = Math.max(1, Math.round(durationMs / stepMs));
      let step = 0;

      try {
        player.setVolume(Math.round(from));
      } catch {
        onDone?.();
        return;
      }

      fadeIntervalRef.current = window.setInterval(() => {
        step += 1;
        const progress = Math.min(1, step / totalSteps);
        const eased = 0.5 - 0.5 * Math.cos(Math.PI * progress);
        const vol = Math.round(Math.max(0, Math.min(100, from + (to - from) * eased)));
        try {
          player.setVolume(vol);
        } catch {
          // Ignore mobile hardware volume lock
        }
        if (progress >= 1) {
          window.clearInterval(fadeIntervalRef.current);
          fadeIntervalRef.current = 0;
          onDone?.();
        }
      }, stepMs);
    },
    []
  );

  const resetToClipStart = useCallback(
    (player: YTPlayerInstance) => {
      clearAudioTimers();
      isPlayingRef.current = false;
      hasFadedInRef.current = false;
      isFadingOutRef.current = false;
      setIsPlayingSong(false);
      const currentVol = player.getVolume?.() ?? getDreamTargetVolume();
      fadeVolume(player, currentVol, DREAM_PRE_FADE_VOL, 180, () => {
        player.pauseVideo();
        try {
          player.cueVideoById?.({
            videoId: DREAM_VIDEO_ID,
            startSeconds: DREAM_START_SEC,
            endSeconds: DREAM_END_SEC,
          });
        } catch {
          player.seekTo(DREAM_START_SEC, true);
        }
      });
    },
    [clearAudioTimers, fadeVolume]
  );

  const armMobileWatchdog = useCallback(() => {
    if (watchdogTimerRef.current) window.clearTimeout(watchdogTimerRef.current);
    watchdogTimerRef.current = window.setTimeout(() => {
      watchdogTimerRef.current = 0;
      if (!isPlayingRef.current) {
        setShowInlineEmbed(true);
      }
    }, 1500);
  }, []);

  const startDreamClip = useCallback(
    (player: YTPlayerInstance) => {
      pendingPlayRef.current = false;
      hasFadedInRef.current = false;
      isFadingOutRef.current = false;
      armMobileWatchdog();

      window.dispatchEvent(
        new CustomEvent('portfolio:audio-play', { detail: { id: 'am-i-dreaming' } })
      );

      try {
        player.unMute?.();
        player.setVolume(DREAM_PRE_FADE_VOL);
        const cur = player.getCurrentTime?.() ?? DREAM_START_SEC;
        if (cur > 0 && (cur < DREAM_START_SEC - 0.5 || cur >= DREAM_END_SEC - 0.5)) {
          player.seekTo(DREAM_START_SEC, true);
        }
        player.playVideo();
      } catch {
        setShowInlineEmbed(true);
      }
    },
    [armMobileWatchdog]
  );

  // Listen for other portfolio track playing so only one track plays at a time
  useEffect(() => {
    const onOtherAudioPlay = (e: Event) => {
      const detail = (e as CustomEvent<{ id?: string }>).detail;
      if (detail?.id && detail.id !== 'am-i-dreaming' && isPlayingRef.current && playerRef.current) {
        resetToClipStart(playerRef.current);
      }
    };
    window.addEventListener('portfolio:audio-play', onOtherAudioPlay);
    return () => window.removeEventListener('portfolio:audio-play', onOtherAudioPlay);
  }, [resetToClipStart]);

  // Pause active audio cleanly when user opens a full-screen subpage
  useEffect(() => {
    if (paused && isPlayingRef.current && playerRef.current) {
      resetToClipStart(playerRef.current);
    }
  }, [paused, resetToClipStart]);

  // Lazy-initialize YouTube player only when footer nears viewport or user clicks Play
  useEffect(() => {
    if (!ytRequested || paused) return;
    if (playerRef.current) return;
    let cancelled = false;

    loadYouTubeIframeApi()
      .then((YT) => {
        if (cancelled || !ytMountRef.current || playerRef.current) return;
        playerRef.current = new YT.Player(ytMountRef.current, {
          width: 240,
          height: 135,
          videoId: DREAM_VIDEO_ID,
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
            start: DREAM_START_SEC,
            end: DREAM_END_SEC,
            origin: window.location.origin,
          },
          events: {
            onReady: ({ target }) => {
              if (cancelled) return;
              playerReadyRef.current = true;
              try {
                target.unMute?.();
                target.setVolume(DREAM_PRE_FADE_VOL);
              } catch {
                // Ignore mobile volume lock
              }
              if (pendingPlayRef.current) {
                startDreamClip(target);
              }
            },
            onStateChange: ({ data, target }) => {
              if (cancelled) return;
              const { PLAYING, PAUSED, ENDED, BUFFERING } = YT.PlayerState;
              if (data === PLAYING) {
                if (watchdogTimerRef.current) {
                  window.clearTimeout(watchdogTimerRef.current);
                  watchdogTimerRef.current = 0;
                }
                isPlayingRef.current = true;
                setIsPlayingSong(true);

                const cur = target.getCurrentTime?.() ?? DREAM_START_SEC;
                if (cur < DREAM_START_SEC - 0.5) {
                  try {
                    target.setVolume(DREAM_PRE_FADE_VOL);
                    target.seekTo(DREAM_START_SEC, true);
                  } catch {
                    // Ignore
                  }
                  settleTimerRef.current = window.setTimeout(() => {
                    if (cancelled || !isPlayingRef.current || hasFadedInRef.current) return;
                    hasFadedInRef.current = true;
                    fadeVolume(target, DREAM_PRE_FADE_VOL, getDreamTargetVolume(), 480);
                  }, 140);
                } else if (!hasFadedInRef.current) {
                  settleTimerRef.current = window.setTimeout(() => {
                    if (cancelled || !isPlayingRef.current || hasFadedInRef.current) return;
                    hasFadedInRef.current = true;
                    try {
                      target.unMute?.();
                    } catch {
                      // Ignore
                    }
                    fadeVolume(target, DREAM_PRE_FADE_VOL, getDreamTargetVolume(), 480);
                  }, 100);
                }

                // Monitor playback window strictly (0:16 -> 1:50) with smooth fade-out before 1:50
                if (!endMonitorRef.current) {
                  endMonitorRef.current = window.setInterval(() => {
                    if (!isPlayingRef.current || !playerRef.current) return;
                    const t = playerRef.current.getCurrentTime?.() ?? DREAM_START_SEC;
                    if (t >= DREAM_FADE_OUT_AT && !isFadingOutRef.current) {
                      isFadingOutRef.current = true;
                      const currentVol = playerRef.current.getVolume?.() ?? getDreamTargetVolume();
                      fadeVolume(playerRef.current, currentVol, DREAM_PRE_FADE_VOL, 1200, () => {
                        if (playerRef.current && isPlayingRef.current) {
                          resetToClipStart(playerRef.current);
                        }
                      });
                    } else if (t >= DREAM_END_SEC) {
                      resetToClipStart(playerRef.current);
                    }
                  }, 250);
                }
              } else if (data === BUFFERING) {
                if (settleTimerRef.current) {
                  window.clearTimeout(settleTimerRef.current);
                  settleTimerRef.current = 0;
                }
              } else if (data === PAUSED) {
                clearAudioTimers();
                isPlayingRef.current = false;
                hasFadedInRef.current = false;
                isFadingOutRef.current = false;
                setIsPlayingSong(false);
              } else if (data === ENDED) {
                clearAudioTimers();
                isPlayingRef.current = false;
                hasFadedInRef.current = false;
                isFadingOutRef.current = false;
                setIsPlayingSong(false);
                try {
                  target.setVolume(DREAM_PRE_FADE_VOL);
                  target.cueVideoById?.({
                    videoId: DREAM_VIDEO_ID,
                    startSeconds: DREAM_START_SEC,
                    endSeconds: DREAM_END_SEC,
                  });
                } catch {
                  target.seekTo(DREAM_START_SEC, true);
                  target.pauseVideo();
                }
              }
            },
            onError: () => {
              clearAudioTimers();
              isPlayingRef.current = false;
              pendingPlayRef.current = false;
              hasFadedInRef.current = false;
              setIsPlayingSong(false);
            },
          },
        });
      })
      .catch(() => {
        // Ignore network errors cleanly
      });

    return () => {
      cancelled = true;
      clearAudioTimers();
      if (fadeIntervalRef.current) window.clearInterval(fadeIntervalRef.current);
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
  }, [clearAudioTimers, fadeVolume, paused, resetToClipStart, startDreamClip, ytRequested]);

  const handleToggleDreamingSong = () => {
    try {
      navigator.vibrate?.(10);
    } catch {
      // Ignore unsupported haptics
    }

    if (!ytRequested) {
      setYtRequested(true);
    }

    const player = playerRef.current;
    if (!player || !playerReadyRef.current) {
      pendingPlayRef.current = true;
      armMobileWatchdog();
      return;
    }

    if (isPlayingRef.current) {
      resetToClipStart(player);
    } else {
      startDreamClip(player);
      window.setTimeout(() => burstTriggerRef.current?.(), 40);
    }
  };

  useEffect(() => {
    if (paused) return;
    setReducedMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    const el = footerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      setInViewport(true);
      setYtRequested(true);
      return;
    }

    const revealObs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          revealObs.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    revealObs.observe(el);

    const activeObs = new IntersectionObserver(
      ([entry]) => {
        setInViewport(entry.isIntersecting);
        if (entry.isIntersecting) {
          setYtRequested(true);
        }
      },
      { rootMargin: '420px 0px' }
    );
    activeObs.observe(el);

    return () => {
      revealObs.disconnect();
      activeObs.disconnect();
    };
  }, [paused]);

  // Interactive cursor sparkles (desktop) + autonomous well-behaved collapsing stars (mobile & idle)
  useEffect(() => {
    const canvas = sparkleCanvasRef.current;
    const footerEl = footerRef.current;
    if (!canvas || !footerEl || !isPlayingSong || !inViewport || paused || reducedMotion) {
      burstTriggerRef.current = null;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        ctx?.clearRect(0, 0, canvas.width, canvas.height);
      }
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    interface SparkleParticle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      alpha: number;
      life: number;
      maxLife: number;
      color: string;
      star: boolean;
      rot: number;
      vRot: number;
    }

    interface FallingStar {
      x: number;
      y: number;
      vx: number;
      vy: number;
      gravity: number;
      life: number;
      maxLife: number;
      color: string;
      emberTick: number;
      trail: Array<{ x: number; y: number }>;
    }

    interface DreamMote {
      x: number;
      y: number;
      baseX: number;
      vy: number;
      phase: number;
      swayAmp: number;
      radius: number;
      life: number;
      maxLife: number;
      alpha: number;
      color: string;
    }

    const palette =
      theme === 'dark'
        ? ['#ffffff', '#ededeb', '#c9c8c3', '#a3a29c']
        : ['#141413', '#3f3f46', '#52525b', '#71717a'];

    const particles: SparkleParticle[] = [];
    const fallingStars: FallingStar[] = [];
    const motes: DreamMote[] = [];
    let rafId = 0;
    let lastEmitX = -999;
    let lastEmitY = -999;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = footerEl.clientWidth;
    let height = footerEl.clientHeight;
    let fallingStarClock = 0;
    let moteClock = 0;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = footerEl.clientWidth;
      height = footerEl.clientHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const ro =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    ro?.observe(footerEl);

    const spawnParticles = (x: number, y: number, count: number, spread = 0.42) => {
      for (let i = 0; i < count; i += 1) {
        if (particles.length >= 10) particles.shift();
        const angle = Math.random() * Math.PI * 2;
        const speed = (0.09 + Math.random() * 0.24) * spread;
        particles.push({
          x: x + (Math.random() - 0.5) * 4,
          y: y + (Math.random() - 0.5) * 4,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (0.14 + Math.random() * 0.18),
          size: 0.9 + Math.random() * 1.0,
          alpha: 0.62 + Math.random() * 0.18,
          life: 0,
          maxLife: 36 + Math.random() * 16,
          color: palette[Math.floor(Math.random() * palette.length)],
          star: Math.random() > 0.35,
          rot: Math.random() * Math.PI,
          vRot: (Math.random() - 0.5) * 0.03,
        });
      }
    };

    const spawnFallingStar = (customX?: number, customY?: number) => {
      if (fallingStars.length >= 2) fallingStars.shift();
      const leftToRight = customX !== undefined ? customX < width * 0.5 : Math.random() > 0.38;
      const startX =
        customX ??
        (leftToRight
          ? width * (0.06 + Math.random() * 0.26)
          : width * (0.68 + Math.random() * 0.26));
      const startY = customY ?? height * (0.06 + Math.random() * 0.22);
      const speedScale = Math.max(0.55, Math.min(1.08, width / 820));
      const speedX = (3.3 + Math.random() * 1.4) * speedScale * (leftToRight ? 1 : -1);
      const speedY = (0.85 + Math.random() * 0.5) * Math.max(0.75, speedScale);

      fallingStars.push({
        x: startX,
        y: startY,
        vx: speedX,
        vy: speedY,
        gravity: 0.022,
        life: 0,
        maxLife: 54 + Math.random() * 16,
        color: palette[Math.floor(Math.random() * palette.length)],
        emberTick: 0,
        trail: [{ x: startX, y: startY }],
      });
    };

    const spawnDreamMote = (initial = false) => {
      if (motes.length >= 7) return;
      const onLeft = Math.random() > 0.5;
      const edgeBand = width < 520 ? 0.18 : 0.26;
      const baseX = onLeft
        ? width * (0.04 + Math.random() * edgeBand)
        : width * (1 - 0.04 - Math.random() * edgeBand);
      const y = initial
        ? height * (0.14 + Math.random() * 0.58)
        : height * (0.55 + Math.random() * 0.22);
      motes.push({
        x: baseX,
        y,
        baseX,
        vy: -(0.12 + Math.random() * 0.14),
        phase: Math.random() * Math.PI * 2,
        swayAmp: 6 + Math.random() * 9,
        radius: 2.2 + Math.random() * 2.8,
        life: initial ? Math.random() * 90 : 0,
        maxLife: 210 + Math.random() * 90,
        alpha: 0.24 + Math.random() * 0.18,
        color: palette[Math.floor(Math.random() * palette.length)],
      });
    };

    // Seed gentle weightless bokeh motes + opening falling star immediately on activation
    for (let i = 0; i < 5; i += 1) spawnDreamMote(true);
    spawnFallingStar(width * 0.16, height * 0.14);

    burstTriggerRef.current = () => {
      spawnFallingStar(width * 0.18, Math.min(height * 0.16, 76));
    };

    const drawSparkleStar = (
      cx: number,
      cy: number,
      r: number,
      rot: number,
      color: string,
      opacity: number,
      withBloom = false
    ) => {
      if (r <= 0.1 || opacity <= 0.01) return;
      ctx.save();
      if (withBloom) {
        const bloomR = r * 3.2;
        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, bloomR);
        grad.addColorStop(0, color);
        grad.addColorStop(1, 'transparent');
        ctx.globalAlpha = opacity * 0.26;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, bloomR, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.globalAlpha = opacity;
      ctx.fillStyle = color;
      ctx.beginPath();
      const inner = r * 0.22;
      for (let i = 0; i < 4; i += 1) {
        const a = (i * Math.PI) / 2;
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        ctx.lineTo(Math.cos(a + Math.PI / 4) * inner, Math.sin(a + Math.PI / 4) * inner);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = footerEl.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const dist = Math.hypot(x - lastEmitX, y - lastEmitY);
      if (dist < 28) return;
      lastEmitX = x;
      lastEmitY = y;
      spawnParticles(x, y, 1, 0.7);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') return;
      const rect = footerEl.getBoundingClientRect();
      spawnFallingStar(e.clientX - rect.left, e.clientY - rect.top);
    };

    footerEl.addEventListener('pointermove', onPointerMove, { passive: true });
    footerEl.addEventListener('pointerdown', onPointerDown, { passive: true });

    let prevTime = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(2.2, (now - prevTime) / 16.67);
      prevTime = now;

      fallingStarClock += dt;
      if (fallingStarClock >= 195) {
        fallingStarClock = 0;
        spawnFallingStar();
      }

      moteClock += dt;
      if (moteClock >= 55) {
        moteClock = 0;
        spawnDreamMote(false);
      }

      ctx.clearRect(0, 0, width, height);

      // 1) Weightless drifting lunar bokeh motes (calm, slow, dreamy)
      for (let i = motes.length - 1; i >= 0; i -= 1) {
        const m = motes[i];
        m.life += dt;
        if (m.life >= m.maxLife) {
          motes.splice(i, 1);
          continue;
        }
        m.y += m.vy * dt;
        m.x = m.baseX + Math.sin(m.life * 0.025 + m.phase) * m.swayAmp;

        const prog = m.life / m.maxLife;
        const env = Math.sin(prog * Math.PI);
        const opacity = m.alpha * env;
        if (opacity <= 0.01) continue;

        ctx.save();
        const grad = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.radius * 2.4);
        grad.addColorStop(0, m.color);
        grad.addColorStop(0.45, m.color);
        grad.addColorStop(1, 'transparent');
        ctx.globalAlpha = opacity;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.radius * 2.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 2) Graceful curved falling stars with silky tapered wake & stardust embers
      for (let i = fallingStars.length - 1; i >= 0; i -= 1) {
        const s = fallingStars[i];
        s.life += dt;
        if (s.life >= s.maxLife) {
          fallingStars.splice(i, 1);
          continue;
        }
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vy += s.gravity * dt;
        s.trail.push({ x: s.x, y: s.y });
        if (s.trail.length > 16) s.trail.shift();

        s.emberTick += dt;
        if (s.emberTick >= 9 && particles.length < 9) {
          s.emberTick = 0;
          spawnParticles(s.x, s.y, 1, 0.25);
        }

        const p = s.life / s.maxLife;
        const env = p < 0.16 ? p / 0.16 : 1 - (p - 0.16) / 0.84;
        const opacity = Math.max(0, Math.min(1, env * 0.9));

        if (s.trail.length > 1) {
          const tailStart = s.trail[0];
          const grad = ctx.createLinearGradient(tailStart.x, tailStart.y, s.x, s.y);
          grad.addColorStop(0, 'transparent');
          grad.addColorStop(0.55, s.color);
          grad.addColorStop(1, theme === 'dark' ? '#ffffff' : s.color);

          ctx.save();
          ctx.globalAlpha = opacity * 0.85;
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.65;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(tailStart.x, tailStart.y);
          for (let j = 1; j < s.trail.length; j += 1) {
            ctx.lineTo(s.trail[j].x, s.trail[j].y);
          }
          ctx.stroke();
          ctx.restore();
        }

        drawSparkleStar(s.x, s.y, 2.8, p * 0.9, theme === 'dark' ? '#ffffff' : s.color, opacity, true);
      }

      // 3) Subtle interactive pointer sparkles & falling-star embers
      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.985;
        p.vy = p.vy * 0.985 - 0.004 * dt;
        p.rot += p.vRot * dt;

        const progress = p.life / p.maxLife;
        const fade = progress < 0.2 ? progress / 0.2 : 1 - (progress - 0.2) / 0.8;
        const opacity = Math.max(0, p.alpha * fade);

        if (p.star) {
          drawSparkleStar(p.x, p.y, p.size * 1.45, p.rot, p.color, opacity, true);
        } else {
          ctx.save();
          ctx.globalAlpha = opacity;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.58, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      burstTriggerRef.current = null;
      window.cancelAnimationFrame(rafId);
      footerEl.removeEventListener('pointermove', onPointerMove);
      footerEl.removeEventListener('pointerdown', onPointerDown);
      ro?.disconnect();
      ctx.clearRect(0, 0, width, height);
    };
  }, [inViewport, isPlayingSong, reducedMotion, theme]);

  const handleSatEnter = () => {
    setSatHovered(true);
    try {
      orbitSvgRef.current?.pauseAnimations();
    } catch {
      // Ignore if SVG SMIL animation control is unavailable
    }
  };

  const handleSatLeave = () => {
    setSatHovered(false);
    try {
      orbitSvgRef.current?.unpauseAnimations();
    } catch {
      // Ignore if SVG SMIL animation control is unavailable
    }
  };

  const handleSatCycle = () => {
    setSatIndex((prev) => (prev + 1) % ISRO_SATELLITES.length);
  };

  const activeSat = ISRO_SATELLITES[satIndex];
  const isDark = theme === 'dark';
  const satStroke = isDark ? '#e5e7eb' : '#18181b';
  const satMetalLight = isDark ? '#d4d4d8' : '#e4e4e7';
  const satMetalDark = isDark ? '#71717a' : '#a1a1aa';
  const satCellGrid = isDark ? 'rgba(147, 197, 253, 0.5)' : 'rgba(219, 234, 254, 0.72)';
  const starColorClass = isDark ? 'text-[#ededeb]/70' : 'text-zinc-700/45';
  const dotColorClass = isDark ? 'bg-[#c9c8c3]/60' : 'bg-zinc-500/45';

  const renderDreamingTrigger = (extraClassName = '') => (
    <button
      type="button"
      onClick={handleToggleDreamingSong}
      aria-pressed={isPlayingSong}
      aria-label={`Just a person interested in everything — ${isPlayingSong ? 'Pause' : 'Play'} Am I Dreaming`}
      className={`vd-footer-item group relative inline-flex min-h-[44px] sm:min-h-0 flex-wrap items-center justify-center gap-2 px-2 py-2 sm:py-1 text-center font-mono-code text-[11px] leading-relaxed tracking-[0.03em] transition-colors duration-300 cursor-pointer touch-manipulation active:scale-[0.99] focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent)] ${
        isPlayingSong
          ? 'text-[var(--text-primary)]'
          : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
      } ${extraClassName}`}
      style={{ '--item-delay': minimal ? '80ms' : '240ms' } as React.CSSProperties}
    >
      <span
        className={`transition-colors duration-300 ${
          isPlayingSong ? 'text-[var(--text-primary)]' : 'group-hover:text-[var(--accent)]'
        }`}
      >
        Just a person interested in everything
      </span>

      {/* Ringed Saturn with dual whisper-soft acoustic waves while dreaming */}
      <span className="relative inline-flex items-center justify-center" aria-hidden="true">
        {isPlayingSong && (
          <>
            <span className="dream-sonic-ring pointer-events-none absolute h-5 w-5 rounded-full border border-[var(--accent)]/45" />
            <span
              className="dream-sonic-ring pointer-events-none absolute h-7 w-7 rounded-full border border-[var(--accent)]/20"
              style={{ animationDelay: '0.9s' }}
            />
          </>
        )}
        <span
          className={`inline-block text-[13.5px] leading-none transition-transform duration-300 ${
            isPlayingSong ? 'dream-planet-active' : 'vd-planet-float'
          }`}
        >
          🪐
        </span>
      </span>

      {/* Ultra-minimal inline song label & dancing equalizer (zero timer/box clutter) */}
      {isPlayingSong && (
        <span className="dream-capsule-in inline-flex items-center gap-1.5 pl-0.5 text-[10.5px] text-[var(--accent)]">
          <span className="inline-flex h-2.5 items-end gap-[1.5px]" aria-hidden="true">
            <span className="sj-eq-bar sj-eq-1 w-[1.5px] h-2 rounded-full bg-current" />
            <span className="sj-eq-bar sj-eq-2 w-[1.5px] h-2.5 rounded-full bg-current" />
            <span className="sj-eq-bar sj-eq-3 w-[1.5px] h-1.5 rounded-full bg-current" />
          </span>
          <span className="tracking-tight opacity-95">Am I Dreaming</span>
        </span>
      )}
    </button>
  );

  return (
    <footer
      ref={footerRef}
      id="contact"
      data-visible={isVisible ? 'true' : 'false'}
      data-dreaming={isPlayingSong ? 'true' : 'false'}
      className={`relative z-10 w-full overflow-hidden border-t border-dashed border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] ${
        inViewport ? '' : 'is-offscreen'
      }`}
      aria-label="Site footer"
    >
      {/* Subtle interactive cursor-following stardust canvas while dreamstate is active */}
      <canvas
        ref={sparkleCanvasRef}
        className="pointer-events-none absolute inset-0 z-20 h-full w-full"
        aria-hidden="true"
      />

      {/* Deep black fade + soft dreamy nebula wash & falling star while "Am I Dreaming" plays */}
      <div
        className={`dream-aurora-wrap pointer-events-none absolute inset-0 z-0 overflow-hidden transition-opacity duration-1000 ${
          isPlayingSong ? 'opacity-100' : 'opacity-0'
        }`}
        aria-hidden="true"
      >
        {/* Velvety black fade gradient across the footer stage */}
        <div
          className="absolute inset-0"
          style={{
            background: isDark
              ? 'radial-gradient(ellipse at 50% 42%, rgba(0, 0, 0, 0.58) 0%, rgba(0, 0, 0, 0.88) 72%, rgba(0, 0, 0, 0.96) 100%)'
              : 'radial-gradient(ellipse at 50% 46%, rgba(10, 12, 20, 0.04) 24%, rgba(6, 8, 15, 0.16) 72%, rgba(0, 0, 0, 0.28) 100%)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background: isDark
              ? 'linear-gradient(180deg, rgba(0, 0, 0, 0.86) 0%, rgba(4, 6, 12, 0.62) 52%, rgba(0, 0, 0, 0.78) 100%)'
              : 'linear-gradient(180deg, rgba(0, 0, 0, 0.18) 0%, rgba(0, 0, 0, 0.03) 48%, rgba(0, 0, 0, 0.16) 100%)',
          }}
        />

        {/* Soft edge-free dreamy nebula clouds suspended inside the black fade (zero blur filter cost) */}
        <div
          className="dream-aurora-a absolute -top-12 left-1/2 h-80 w-[48rem] -translate-x-1/2 rounded-full"
          style={{
            background: isDark
              ? 'radial-gradient(ellipse at 38% 50%, rgba(237, 237, 235, 0.10) 0%, rgba(163, 162, 156, 0.06) 36%, rgba(143, 142, 136, 0.02) 58%, transparent 74%)'
              : 'radial-gradient(ellipse at 38% 50%, rgba(20, 20, 19, 0.08) 0%, rgba(82, 82, 91, 0.05) 38%, rgba(82, 82, 91, 0.015) 60%, transparent 74%)',
          }}
        />
        <div
          className="dream-aurora-b absolute bottom-8 left-1/2 h-64 w-[50rem] -translate-x-1/2 rounded-full"
          style={{
            background: isDark
              ? 'radial-gradient(ellipse at 62% 55%, rgba(52, 211, 153, 0.12) 0%, rgba(143, 142, 136, 0.08) 36%, rgba(143, 142, 136, 0.02) 56%, transparent 72%)'
              : 'radial-gradient(ellipse at 62% 55%, rgba(20, 20, 19, 0.07) 0%, rgba(113, 113, 122, 0.05) 36%, rgba(113, 113, 122, 0.015) 56%, transparent 72%)',
          }}
        />
        {isPlayingSong && !reducedMotion && (
          <span className="dream-shooting-star dream-shoot-1" />
        )}
      </div>

      {/* Tasteful twinkling sparkle stars across the overall footer (both dark & light themes) */}
      <div
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
        aria-hidden="true"
      >
        {FOOTER_STARS.map((star, idx) =>
          star.kind === 'sparkle' ? (
            <svg
              key={idx}
              width={star.size}
              height={star.size}
              viewBox="0 0 12 12"
              fill="currentColor"
              className={`star-twinkle-anim absolute ${starColorClass}`}
              style={
                {
                  left: star.left,
                  top: star.top,
                  '--star-dur': star.dur,
                  '--star-delay': star.delay,
                } as React.CSSProperties
              }
            >
              <path d="M6 0L7.1 4.9L12 6L7.1 7.1L6 12L4.9 7.1L0 6L4.9 4.9L6 0Z" />
            </svg>
          ) : (
            <span
              key={idx}
              className={`star-twinkle-anim absolute rounded-full ${dotColorClass}`}
              style={
                {
                  left: star.left,
                  top: star.top,
                  width: `${star.size}px`,
                  height: `${star.size}px`,
                  '--star-dur': star.dur,
                  '--star-delay': star.delay,
                } as React.CSSProperties
              }
            />
          )
        )}
      </div>

      {/* Centered Colophon Stack (generous breathing room on landing and case study pages) */}
      {minimal ? (
        <div className="vd-footer-stack relative z-10 mx-auto flex max-w-[48rem] flex-col items-center px-6 pt-14 pb-5 sm:pt-16 sm:pb-6">
          {renderDreamingTrigger()}
          <p
            className="vd-footer-item mt-2 font-mono-code text-[10px] text-[var(--text-faint)]"
            style={{ '--item-delay': '180ms' } as React.CSSProperties}
          >
            © {new Date().getFullYear()} {personal.name}
          </p>
        </div>
      ) : (
        <div className="vd-footer-stack relative z-10 mx-auto flex max-w-[48rem] flex-col items-center px-6 pt-16 pb-6 sm:pt-20 sm:pb-8">
          <figure className="max-w-md text-center">
            <blockquote className="dream-quote-lume text-balance font-serif-editorial text-2xl sm:text-[1.7rem] italic leading-snug text-[var(--text-primary)] transition-all duration-700">
              <p>
                {QUOTE_WORDS.map((word, idx) => (
                  <React.Fragment key={idx}>
                    <span
                      className="vd-quote-word inline-block"
                      style={{ '--word-delay': `${idx * 65}ms` } as React.CSSProperties}
                    >
                      {word}
                    </span>
                    {idx < QUOTE_WORDS.length - 1 ? ' ' : ''}
                  </React.Fragment>
                ))}
              </p>
            </blockquote>
            <figcaption
              className="vd-footer-item mt-3.5 font-mono-code text-[10px] tracking-[0.14em] text-[var(--accent)]"
              style={{ '--item-delay': '120ms' } as React.CSSProperties}
            >
              Marcus Aurelius
            </figcaption>
          </figure>

          {renderDreamingTrigger('mt-6')}

          <p
            className="vd-footer-item mt-2 font-mono-code text-[10px] text-[var(--text-faint)]"
            style={{ '--item-delay': '320ms' } as React.CSSProperties}
          >
            © {new Date().getFullYear()} {personal.name}
          </p>
        </div>
      )}

      {/* Persistent in-viewport YouTube player host (cued 0:16 -> 1:50; reveals cleanly if strict mobile OS blocks autoplay) */}
      <div
        className={
          showInlineEmbed
            ? 'relative z-20 mx-auto mt-3 flex max-w-[260px] flex-col items-center gap-1.5 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2'
            : 'pointer-events-none fixed bottom-2 left-2 z-0 h-[90px] w-[160px] sm:h-[135px] sm:w-[240px] overflow-hidden opacity-[0.004]'
        }
        aria-hidden={!showInlineEmbed}
      >
        {showInlineEmbed && (
          <div className="flex w-full items-center justify-between gap-2 text-[10.5px] font-mono-code text-[var(--text-muted)]">
            <span>Tap play — Am I Dreaming</span>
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
              ? 'h-[135px] w-[240px] overflow-hidden rounded-[6px] bg-black'
              : 'h-full w-full'
          }
        >
          <div ref={ytMountRef} />
        </div>
      </div>

      {/* Bayer-Dithered 3D Rotating Earth + Concentric ISRO Satellite Orbit (unified 1000×330 stage) */}
      <div
        className="vd-horizon-stage relative z-10 mx-auto mt-6 sm:mt-8 w-full max-w-[1120px] aspect-[1000/330] overflow-visible select-none"
        onPointerMove={(e) => {
          if (e.pointerType === 'touch') return;
          const target = e.currentTarget;
          const rect = target.getBoundingClientRect();
          const ax = (e.clientX - rect.left) / rect.width - 0.5;
          const ay = (e.clientY - rect.top) / rect.height - 0.5;
          target.style.setProperty('--earth-x', `${(14 * ax).toFixed(2)}px`);
          target.style.setProperty('--earth-y', `${(7 * ay).toFixed(2)}px`);
          target.style.setProperty('--earth-r', `${(1.0 * ax).toFixed(2)}deg`);
        }}
        onPointerLeave={(e) => {
          const target = e.currentTarget;
          target.style.setProperty('--earth-x', '0px');
          target.style.setProperty('--earth-y', '0px');
          target.style.setProperty('--earth-r', '0deg');
        }}
      >
        {/* Soft atmospheric glow behind Earth while dreamstate is active (no extra border lines) */}
        <div
          className={`pointer-events-none absolute inset-x-[6%] bottom-0 z-0 h-[88%] rounded-t-full transition-opacity duration-700 ${
            isPlayingSong ? 'opacity-100' : 'opacity-0'
          }`}
          style={{
            background: isDark
              ? 'radial-gradient(ellipse at 50% 92%, rgba(237, 237, 235, 0.12), rgba(201, 200, 195, 0.06) 42%, rgba(143, 142, 136, 0.03) 62%, transparent 76%)'
              : 'radial-gradient(ellipse at 50% 92%, rgba(20, 20, 19, 0.09), rgba(82, 82, 91, 0.05) 44%, transparent 74%)',
          }}
          aria-hidden="true"
        />

        {/* ISRO Satellite Hover Badge */}
        <div
          role="status"
          aria-live="polite"
          className={`pointer-events-none absolute -top-2 sm:top-0 left-1/2 -translate-x-1/2 z-30 inline-flex items-center gap-1.5 whitespace-nowrap rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1 font-mono-code text-[10px] text-[var(--text-primary)] shadow-md transition-all duration-200 ${
            satHovered
              ? 'opacity-100 translate-y-0'
              : 'opacity-0 translate-y-1'
          }`}
        >
          <span className="font-medium text-[var(--accent)]">ISRO</span>
          <span className="text-[var(--text-faint)]" aria-hidden="true">·</span>
          <span>{activeSat.name}</span>
          <span className="text-[var(--text-muted)]">({activeSat.orbit})</span>
        </div>

        {/* Exact Concentric Orbital Track (center=(500,790.87), R_orbit=742 vs R_earth=680 => constant 62-unit clearance everywhere) */}
        <svg
          ref={orbitSvgRef}
          viewBox="0 0 1000 330"
          fill="none"
          className="pointer-events-none absolute inset-0 z-20 h-full w-full overflow-visible"
        >
          <defs>
            {/* Glowing orbital telemetry stream gradient */}
            <linearGradient id="orbit-telemetry-grad" x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stopColor={isDark ? '#ededeb' : '#52525b'} stopOpacity="0" />
              <stop offset="28%" stopColor={isDark ? '#c9c8c3' : '#27272a'} stopOpacity="0.82" />
              <stop offset="50%" stopColor={isDark ? '#ffffff' : '#141413'} stopOpacity="0.95" />
              <stop offset="72%" stopColor={isDark ? '#c9c8c3' : '#27272a'} stopOpacity="0.82" />
              <stop offset="100%" stopColor={isDark ? '#ededeb' : '#52525b'} stopOpacity="0" />
            </linearGradient>

            {/* Tapered wake trail behind the moving spacecraft */}
            <linearGradient id="sat-wake-grad" x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stopColor={isDark ? '#ededeb' : '#52525b'} stopOpacity="0" />
              <stop offset="55%" stopColor={isDark ? '#c9c8c3' : '#3f3f46'} stopOpacity="0.45" />
              <stop offset="100%" stopColor={isDark ? '#ffffff' : '#141413'} stopOpacity="0.9" />
            </linearGradient>

            {/* Realistic metallic photovoltaic solar array gradient */}
            <linearGradient id="solar-array-grad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={isDark ? '#1e3a8a' : '#2563eb'} />
              <stop offset="52%" stopColor={isDark ? '#172554' : '#1d4ed8'} />
              <stop offset="100%" stopColor={isDark ? '#0f172a' : '#1e3a8a'} />
            </linearGradient>

            {/* Gold Kapton MLI thermal blanket shading for spacecraft bus */}
            <linearGradient id="mli-gold-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fde68a" />
              <stop offset="48%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#92400e" />
            </linearGradient>
          </defs>

          {/* True circular arc concentric with the Earth sphere — never touches Earth on desktop or mobile */}
          <path
            id="earth-orbit-arc"
            d="M 36 211.9 A 742 742 0 0 1 964 211.9"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeDasharray="5 7"
            className={`transition-opacity duration-300 ${
              satHovered ? 'text-[var(--text-muted)] opacity-60' : 'text-[var(--text-faint)] opacity-35'
            }`}
          />

          {/* Flowing orbital telemetry stream revealed on spacecraft hover */}
          <path
            d="M 36 211.9 A 742 742 0 0 1 964 211.9"
            stroke="url(#orbit-telemetry-grad)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray="11 15"
            className={`telemetry-flow-anim transition-opacity duration-300 ${
              satHovered ? 'opacity-90' : 'opacity-0'
            }`}
          />

          <g
            transform={reducedMotion ? 'translate(500, 48.9)' : undefined}
            role="button"
            tabIndex={0}
            aria-label={`ISRO ${activeSat.name} satellite (${activeSat.orbit}). Click to cycle ISRO satellites.`}
            onMouseEnter={handleSatEnter}
            onMouseLeave={handleSatLeave}
            onFocus={handleSatEnter}
            onBlur={handleSatLeave}
            onClick={handleSatCycle}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleSatCycle();
              }
            }}
            className="pointer-events-auto cursor-pointer drop-shadow-[0_4px_12px_rgba(0,0,0,0.45)] focus:outline-none"
          >
            <title>{`ISRO · ${activeSat.name} (${activeSat.orbit})`}</title>
            {!reducedMotion && (
              <>
                <animateMotion
                  dur="26s"
                  repeatCount="indefinite"
                  rotate="auto"
                >
                  <mpath href="#earth-orbit-arc" />
                </animateMotion>
                <animate
                  attributeName="opacity"
                  values="0;1;1;1;0"
                  keyTimes="0;0.08;0.5;0.92;1"
                  dur="26s"
                  repeatCount="indefinite"
                />
              </>
            )}

            {/* Generous transparent hit target for effortless hovering */}
            <circle cx="0" cy="0" r="46" fill="transparent" />

            {/* Subtle tapered telemetry contrail + downlink signal waves on hover */}
            <g
              className={`pointer-events-none transition-opacity duration-300 ${
                satHovered ? 'opacity-100' : 'opacity-0'
              }`}
              aria-hidden="true"
            >
              <path
                d="M -112 -1.4 L -44 -3.6 L -44 3.2 L -112 1.4 Z"
                fill="url(#sat-wake-grad)"
                opacity="0.38"
              />
              <line
                x1="-106"
                y1="0"
                x2="-44"
                y2="0"
                stroke="url(#sat-wake-grad)"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeDasharray="4 4"
              />
              <circle cx="-54" cy="0" r="1.8" fill={isDark ? '#ffffff' : '#141413'} opacity="0.9" />
              <circle cx="-70" cy="0" r="1.4" fill={isDark ? '#ededeb' : '#3f3f46'} opacity="0.68" />
              <circle cx="-86" cy="0" r="1.05" fill={isDark ? '#c9c8c3' : '#71717a'} opacity="0.42" />

              {/* Downlink telemetry wave arcs radiating from the parabolic dish toward Earth */}
              <path
                d="M -6 22 C -2 26 2 26 6 22"
                stroke={isDark ? '#ededeb' : '#27272a'}
                strokeWidth="1.35"
                strokeLinecap="round"
                className="telemetry-ping-anim"
              />
              <path
                d="M -11 28 C -3.5 34 3.5 34 11 28"
                stroke={isDark ? '#c9c8c3' : '#52525b'}
                strokeWidth="1.25"
                strokeLinecap="round"
                className="telemetry-ping-anim"
                style={{ animationDelay: '0.45s' }}
              />
            </g>

            {/* Detailed Aerospace-Grade ISRO Earth-Observation Spacecraft (centered cleanly at 0,0) */}
            <g transform="scale(1.12) translate(-44, -20)">
              {/* === LEFT MULTI-PANEL DEPLOYABLE SOLAR ARRAY (3 hinged segments) === */}
              <rect x="2" y="13" width="9.5" height="12" rx="0.8" fill="url(#solar-array-grad)" stroke={satStroke} strokeWidth="0.9" />
              <path d="M5.2 13V25M8.4 13V25M2 16H11.5M2 19H11.5M2 22H11.5" stroke={satCellGrid} strokeWidth="0.55" />
              <rect x="13" y="13" width="9.5" height="12" rx="0.8" fill="url(#solar-array-grad)" stroke={satStroke} strokeWidth="0.9" />
              <path d="M16.2 13V25M19.4 13V25M13 16H22.5M13 19H22.5M13 22H22.5" stroke={satCellGrid} strokeWidth="0.55" />
              <rect x="24" y="13" width="9" height="12" rx="0.8" fill="url(#solar-array-grad)" stroke={satStroke} strokeWidth="0.9" />
              <path d="M27 13V25M30 13V25M24 16H33M24 19H33M24 22H33" stroke={satCellGrid} strokeWidth="0.55" />
              <path d="M11.5 16H13M11.5 22H13M22.5 16H24M22.5 22H24" stroke={satStroke} strokeWidth="1.1" />
              <path d="M33 15.5L36.5 18.2L33 22.5M33 19H37" stroke={satStroke} strokeWidth="0.95" strokeLinejoin="round" />

              {/* === RIGHT MULTI-PANEL DEPLOYABLE SOLAR ARRAY (3 hinged segments) === */}
              <rect x="55" y="13" width="9" height="12" rx="0.8" fill="url(#solar-array-grad)" stroke={satStroke} strokeWidth="0.9" />
              <path d="M58 13V25M61 13V25M55 16H64M55 19H64M55 22H64" stroke={satCellGrid} strokeWidth="0.55" />
              <rect x="65.5" y="13" width="9.5" height="12" rx="0.8" fill="url(#solar-array-grad)" stroke={satStroke} strokeWidth="0.9" />
              <path d="M68.7 13V25M71.9 13V25M65.5 16H75M65.5 19H75M65.5 22H75" stroke={satCellGrid} strokeWidth="0.55" />
              <rect x="76.5" y="13" width="9.5" height="12" rx="0.8" fill="url(#solar-array-grad)" stroke={satStroke} strokeWidth="0.9" />
              <path d="M79.7 13V25M82.9 13V25M76.5 16H86M76.5 19H86M76.5 22H86" stroke={satCellGrid} strokeWidth="0.55" />
              <path d="M64 16H65.5M64 22H65.5M75 16H76.5M75 22H76.5" stroke={satStroke} strokeWidth="1.1" />
              <path d="M55 15.5L51.5 18.2L55 22.5M55 19H51" stroke={satStroke} strokeWidth="0.95" strokeLinejoin="round" />

              {/* === CENTRAL OCTAGONAL SPACECRAFT BUS & PAYLOAD MODULE === */}
              <rect x="35.8" y="17.2" width="2" height="3.6" rx="0.5" fill={satMetalDark} stroke={satStroke} strokeWidth="0.7" />
              <rect x="50.2" y="17.2" width="2" height="3.6" rx="0.5" fill={satMetalDark} stroke={satStroke} strokeWidth="0.7" />

              <polygon
                points="39.5,10 48.5,10 50.5,12.5 37.5,12.5"
                fill={satMetalLight}
                stroke={satStroke}
                strokeWidth="0.85"
                strokeLinejoin="round"
              />
              <path d="M40.5 10L39.2 6.8H42.2L42.6 10" fill={satMetalDark} stroke={satStroke} strokeWidth="0.75" strokeLinejoin="round" />
              <path d="M46.5 10V5.2" stroke={satStroke} strokeWidth="0.85" strokeLinecap="round" />
              <circle cx="46.5" cy="4.4" r="1.45" fill="#ededeb" className="satellite-beacon-anim" />

              <polygon
                points="37.5,12.5 50.5,12.5 51,24.2 48.5,26.2 39.5,26.2 37,24.2"
                fill="url(#mli-gold-grad)"
                stroke={satStroke}
                strokeWidth="0.95"
                strokeLinejoin="round"
              />
              <path d="M40.5 12.5V26.2M47.5 12.5V26.2" stroke="rgba(120,53,15,0.45)" strokeWidth="0.75" />
              <rect x="41.4" y="14.5" width="5.2" height="6.2" rx="0.6" fill={satMetalLight} stroke={satStroke} strokeWidth="0.7" />
              <path d="M41.8 16.5H46.2M41.8 18.6H46.2" stroke={satStroke} strokeWidth="0.55" opacity="0.7" />
              <circle cx="44" cy="23.2" r="1.8" fill="#0f172a" stroke={satStroke} strokeWidth="0.75" />
              <circle cx="43.5" cy="22.7" r="0.55" fill="#7dd3fc" />

              {/* === EARTH-FACING HIGH-GAIN PARABOLIC DISH + FEED HORN === */}
              <path d="M44 26.2V29.2" stroke={satStroke} strokeWidth="1.0" />
              <path
                d="M38.8 29.2 C 41.2 32.4, 46.8 32.4, 49.2 29.2"
                fill={satMetalLight}
                stroke={satStroke}
                strokeWidth="0.95"
                strokeLinecap="round"
              />
              <path d="M41 30.6L44 33.4L47 30.6" stroke={satStroke} strokeWidth="0.7" strokeLinejoin="round" />
              <circle cx="44" cy="33.5" r="0.9" fill="#f59e0b" stroke={satStroke} strokeWidth="0.55" />
            </g>
          </g>
        </svg>

        {/* Smooth parallax wrapper for cursor hover tilt */}
        <div
          className="absolute inset-0 z-10 origin-bottom transition-transform duration-300 ease-out"
          style={{
            transform:
              'translate3d(var(--earth-x, 0px), var(--earth-y, 0px), 0) rotate(var(--earth-r, 0deg))',
          }}
        >
          <RotatingEarthCanvas theme={theme} paused={paused} />
        </div>
      </div>
    </footer>
  );
};
