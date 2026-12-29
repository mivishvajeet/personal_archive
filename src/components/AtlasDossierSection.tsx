import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, CodeXml, Sparkles } from 'lucide-react';

interface AtlasDossierSectionProps {
  techCount: number;
  visualsCount: number;
  onOpenTech: () => void;
  onOpenVisuals: () => void;
}

interface SpringChannel {
  value: number;
  velocity: number;
}

interface SpringConfig {
  stiffness: number;
  damping: number;
  mass: number;
}

const SPRING_PRESETS = {
  folderOpen: { stiffness: 250, damping: 24, mass: 0.9 },
  folderClose: { stiffness: 320, damping: 30, mass: 0.85 },
  flapOpen: { stiffness: 270, damping: 22, mass: 0.88 },
  flapClose: { stiffness: 340, damping: 29, mass: 0.82 },
  card2Open: { stiffness: 205, damping: 18, mass: 1.0 },
  card2Close: { stiffness: 310, damping: 29, mass: 0.88 },
  card1Open: { stiffness: 215, damping: 19, mass: 0.96 },
  card1Close: { stiffness: 325, damping: 30, mass: 0.86 },
  hoverIn: { stiffness: 340, damping: 23, mass: 0.82 },
  hoverOut: { stiffness: 260, damping: 24, mass: 0.88 },
} as const satisfies Record<string, SpringConfig>;

function stepSpring(channel: SpringChannel, target: number, cfg: SpringConfig, dt: number): boolean {
  const displacement = channel.value - target;
  const force = -cfg.stiffness * displacement - cfg.damping * channel.velocity;
  const acceleration = force / cfg.mass;
  channel.velocity += acceleration * dt;
  channel.value += channel.velocity * dt;

  if (Math.abs(channel.value - target) < 0.0005 && Math.abs(channel.velocity) < 0.0005) {
    channel.value = target;
    channel.velocity = 0;
    return true;
  }
  return false;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp01(t: number): number {
  return t < 0 ? 0 : t > 1 ? 1 : t;
}

/**
 * Exact reference Selected Work composition:
 * Deep oxblood crimson (#570b0b) folder perched proportionally on the kneeling
 * classical figure's raised hands. Open/close and card-hover motion are driven by
 * coupled damped harmonic oscillator springs (zero per-frame React re-renders)
 * so reversals mid-flight preserve velocity and feel like heavy archival paper.
 */
export const AtlasDossierSection: React.FC<AtlasDossierSectionProps> = ({
  techCount,
  visualsCount,
  onOpenTech,
  onOpenVisuals,
}) => {
  const [folderOpen, setFolderOpen] = useState(false);
  const [hoveredCard, setHoveredCard] = useState<'tech' | 'visuals' | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const folderRef = useRef<HTMLDivElement | null>(null);
  const backSvgRef = useRef<SVGSVGElement | null>(null);
  const flapRef = useRef<HTMLButtonElement | null>(null);
  const flapSheenRef = useRef<HTMLSpanElement | null>(null);
  const card2Ref = useRef<HTMLButtonElement | null>(null);
  const card1Ref = useRef<HTMLButtonElement | null>(null);
  const sparkleRef = useRef<SVGSVGElement | null>(null);

  const closeTimerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);
  const toggleTimeRef = useRef<number>(0);

  const isOpenRef = useRef(false);
  const hoveredRef = useRef<'tech' | 'visuals' | null>(null);

  const springsRef = useRef({
    folderLift: { value: 0, velocity: 0 },
    flap: { value: 0, velocity: 0 },
    card2: { value: 0, velocity: 0 },
    card1: { value: 0, velocity: 0 },
    hover2: { value: 0, velocity: 0 },
    hover1: { value: 0, velocity: 0 },
  });

  const clearCloseTimer = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const applyFrame = () => {
    const s = springsRef.current;
    const lift = s.folderLift.value;
    const flap = s.flap.value;
    const c2 = s.card2.value;
    const c1 = s.card1.value;
    const h2 = s.hover2.value;
    const h1 = s.hover1.value;

    const liftClamped = clamp01(lift);
    const flapClamped = clamp01(flap);
    const c2Clamped = clamp01(c2);
    const c1Clamped = clamp01(c1);
    const h2Clamped = clamp01(h2);
    const h1Clamped = clamp01(h1);

    // Subtle pocket breathe — keeps foreground fingers locked to the folder edges
    if (folderRef.current) {
      const yPct = lerp(0, -0.65, lift);
      const scale = lerp(1, 1.007, lift);
      folderRef.current.style.transform = `translate3d(0, ${yPct.toFixed(3)}%, 0) scale(${scale.toFixed(4)})`;
    }

    // Back plate stays crisp without per-frame SVG filter repaints on mobile WebKit

    // Card 02 — Off the Rack (back-left, fans smoothly up-left; yields subtly when card 01 is hovered)
    if (card2Ref.current) {
      const x = lerp(-85, -91, c2) + lerp(0, -4.5, h2) + lerp(0, -1.6, h1 * c2Clamped);
      const y = lerp(0, -54, c2) + lerp(0, -10.5, h2) + lerp(0, 2.2, h1 * c2Clamped);
      const rot = lerp(-3, -8.2, c2) + lerp(0, 3.6, h2) + lerp(0, -1.6, h1 * c2Clamped);
      const sc = 1 + lerp(0, 0.055, h2) + lerp(0, -0.016, h1 * c2Clamped);

      const shY = lerp(4, 14, c2Clamped) + lerp(0, 9, h2Clamped);
      const shBlur = lerp(12, 26, c2Clamped) + lerp(0, 12, h2Clamped);
      const shAlpha = lerp(0.24, 0.3, c2Clamped) + lerp(0, 0.1, h2Clamped);

      card2Ref.current.style.transform = `translate3d(${x.toFixed(3)}%, ${y.toFixed(3)}%, 0) rotate(${rot.toFixed(3)}deg) scale(${sc.toFixed(4)})`;
      card2Ref.current.style.boxShadow = `0 ${shY.toFixed(1)}px ${shBlur.toFixed(1)}px -12px rgba(33, 28, 23, ${shAlpha.toFixed(3)})`;
      card2Ref.current.style.zIndex = h2 > 0.25 ? '14' : '6';
    }

    if (sparkleRef.current) {
      sparkleRef.current.style.opacity = clamp01((c2 - 0.18) / 0.55).toFixed(3);
    }

    // Card 01 — Tech (front-right, fans smoothly up-right; yields subtly when card 02 is hovered)
    if (card1Ref.current) {
      const x = lerp(-15, -9, c1) + lerp(0, 4.5, h1) + lerp(0, 1.6, h2 * c1Clamped);
      const y = lerp(0, -50, c1) + lerp(0, -10.5, h1) + lerp(0, 2.2, h2 * c1Clamped);
      const rot = lerp(2.2, 7.2, c1) + lerp(0, -3.1, h1) + lerp(0, 1.6, h2 * c1Clamped);
      const sc = 1 + lerp(0, 0.055, h1) + lerp(0, -0.016, h2 * c1Clamped);

      const shY = lerp(4, 14, c1Clamped) + lerp(0, 9, h1Clamped);
      const shBlur = lerp(12, 26, c1Clamped) + lerp(0, 12, h1Clamped);
      const shAlpha = lerp(0.24, 0.3, c1Clamped) + lerp(0, 0.1, h1Clamped);

      card1Ref.current.style.transform = `translate3d(${x.toFixed(3)}%, ${y.toFixed(3)}%, 0) rotate(${rot.toFixed(3)}deg) scale(${sc.toFixed(4)})`;
      card1Ref.current.style.boxShadow = `0 ${shY.toFixed(1)}px ${shBlur.toFixed(1)}px -12px rgba(33, 28, 23, ${shAlpha.toFixed(3)})`;
      card1Ref.current.style.zIndex = h1 > 0.25 ? '14' : '7';
    }

    // Front oxblood flap hinged cleanly on its bottom crease (perspective inline prevents mobile preserve-3d clipping)
    if (flapRef.current) {
      const deg = lerp(0, -40, flap);
      const shY = lerp(12, 22, flapClamped);
      const shBlur = lerp(24, 36, flapClamped);
      const shAlpha = lerp(0.5, 0.58, flapClamped);
      const rimAlpha = lerp(0.14, 0.22, flapClamped);

      flapRef.current.style.transform = `perspective(1050px) rotateX(${deg.toFixed(3)}deg)`;
      flapRef.current.style.boxShadow = `0 ${shY.toFixed(1)}px ${shBlur.toFixed(1)}px -12px rgba(24, 10, 10, ${shAlpha.toFixed(3)}), inset 0 1px 0 rgba(255, 255, 255, ${rimAlpha.toFixed(3)})`;
    }

    // Subtle specular crease light shifting as the flap tilts forward
    if (flapSheenRef.current) {
      flapSheenRef.current.style.opacity = lerp(0, 0.26, flapClamped).toFixed(3);
      flapSheenRef.current.style.transform = `translate3d(0, ${lerp(18, -8, flap).toFixed(2)}%, 0)`;
    }
  };

  const stopLoop = () => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  };

  const startLoop = () => {
    if (rafRef.current !== null) return;

    // Instant settled state for users who prefer reduced motion
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      const open = isOpenRef.current ? 1 : 0;
      const s = springsRef.current;
      s.folderLift.value = open;
      s.folderLift.velocity = 0;
      s.flap.value = open;
      s.flap.velocity = 0;
      s.card2.value = open;
      s.card2.velocity = 0;
      s.card1.value = open;
      s.card1.velocity = 0;
      s.hover2.value = open && hoveredRef.current === 'visuals' ? 1 : 0;
      s.hover2.velocity = 0;
      s.hover1.value = open && hoveredRef.current === 'tech' ? 1 : 0;
      s.hover1.velocity = 0;
      applyFrame();
      return;
    }

    lastTimeRef.current = performance.now();

    const tick = (now: number) => {
      const rawDt = (now - lastTimeRef.current) / 1000;
      lastTimeRef.current = now;
      const dt = Math.min(Math.max(rawDt, 0.001), 0.032);
      const elapsedMs = now - toggleTimeRef.current;
      const opening = isOpenRef.current;
      const s = springsRef.current;

      // Choreographed stagger that still preserves live velocity on mid-flight reversal:
      // Open:  flap & pocket lead (0ms) → card 02 (45ms) → card 01 (95ms)
      // Close: card 01 tucks (0ms) → card 02 tucks (40ms) → pocket (70ms) → flap closes (95ms)
      const tFolder = opening ? 1 : elapsedMs >= 70 || s.folderLift.value < 0.15 ? 0 : 1;
      const tFlap = opening ? 1 : elapsedMs >= 95 || s.flap.value < 0.15 ? 0 : 1;
      const tCard2 = opening
        ? elapsedMs >= 45
          ? 1
          : 0
        : elapsedMs >= 40 || s.card2.value < 0.2
          ? 0
          : 1;
      const tCard1 = opening ? (elapsedMs >= 95 ? 1 : 0) : 0;

      const tHover2 = opening && hoveredRef.current === 'visuals' ? 1 : 0;
      const tHover1 = opening && hoveredRef.current === 'tech' ? 1 : 0;

      const subSteps = 2;
      const subDt = dt / subSteps;
      let done1 = true;
      let done2 = true;
      let done3 = true;
      let done4 = true;
      let done5 = true;
      let done6 = true;

      for (let i = 0; i < subSteps; i += 1) {
        done1 = stepSpring(
          s.folderLift,
          tFolder,
          opening ? SPRING_PRESETS.folderOpen : SPRING_PRESETS.folderClose,
          subDt
        );
        done2 = stepSpring(
          s.flap,
          tFlap,
          opening ? SPRING_PRESETS.flapOpen : SPRING_PRESETS.flapClose,
          subDt
        );
        done3 = stepSpring(
          s.card2,
          tCard2,
          opening ? SPRING_PRESETS.card2Open : SPRING_PRESETS.card2Close,
          subDt
        );
        done4 = stepSpring(
          s.card1,
          tCard1,
          opening ? SPRING_PRESETS.card1Open : SPRING_PRESETS.card1Close,
          subDt
        );
        done5 = stepSpring(
          s.hover2,
          tHover2,
          tHover2 > 0 ? SPRING_PRESETS.hoverIn : SPRING_PRESETS.hoverOut,
          subDt
        );
        done6 = stepSpring(
          s.hover1,
          tHover1,
          tHover1 > 0 ? SPRING_PRESETS.hoverIn : SPRING_PRESETS.hoverOut,
          subDt
        );
      }

      applyFrame();

      const staggerPending = elapsedMs < 110;
      if (staggerPending || !(done1 && done2 && done3 && done4 && done5 && done6)) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);
  };

  const setOpenWithSpring = (nextOpen: boolean) => {
    if (isOpenRef.current === nextOpen) return;
    isOpenRef.current = nextOpen;
    toggleTimeRef.current = performance.now();
    if (!nextOpen) {
      hoveredRef.current = null;
      setHoveredCard(null);
    }
    setFolderOpen(nextOpen);
    startLoop();
  };

  const setHoverWithSpring = (card: 'tech' | 'visuals' | null) => {
    if (hoveredRef.current === card) return;
    hoveredRef.current = card;
    setHoveredCard(card);
    startLoop();
  };

  const handlePointerEnter = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    clearCloseTimer();
    setOpenWithSpring(true);
  };

  const handlePointerLeave = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    clearCloseTimer();
    setHoverWithSpring(null);
    closeTimerRef.current = window.setTimeout(() => {
      setOpenWithSpring(false);
      closeTimerRef.current = null;
    }, 115);
  };

  const handleCardPointerEnter = (e: React.PointerEvent, card: 'tech' | 'visuals') => {
    if (e.pointerType !== 'mouse') return;
    setHoverWithSpring(card);
  };

  const handleCardPointerLeave = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    setHoverWithSpring(null);
  };

  const handleCardFocus = (e: React.FocusEvent<HTMLButtonElement>, card: 'tech' | 'visuals') => {
    // Only auto-open/lift for real keyboard focus-visible, never synthetic mobile tap focus
    if (!e.currentTarget.matches(':focus-visible')) return;
    clearCloseTimer();
    setOpenWithSpring(true);
    setHoverWithSpring(card);
  };

  const handleCardClick = (card: 'tech' | 'visuals') => {
    clearCloseTimer();
    // On touch devices (or whenever the folder is still closed), first tap opens the dossier cleanly
    if (!isOpenRef.current || springsRef.current.card1.value < 0.35) {
      setOpenWithSpring(true);
      return;
    }
    if (card === 'tech') onOpenTech();
    else onOpenVisuals();
  };

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    clearCloseTimer();
    setOpenWithSpring(!isOpenRef.current);
  };

  // Paint initial exact resting geometry once and clean up timers/rAF on unmount
  useEffect(() => {
    applyFrame();
    return () => {
      clearCloseTimer();
      stopLoop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Close gracefully with spring physics on Escape or tapping outside the folder on touch/desktop
  useEffect(() => {
    if (!folderOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenWithSpring(false);
    };

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (stageRef.current && target && !stageRef.current.contains(target)) {
        setOpenWithSpring(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [folderOpen]);

  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="relative z-20 w-full overflow-x-clip bg-[var(--bg-canvas)] pt-20 pb-0 text-[var(--text-primary)] md:pt-28 scroll-mt-16"
    >
      {/* Centered Header — Exact Match to Reference */}
      <div className="mx-auto flex w-full max-w-5xl flex-col items-center px-5 md:px-12">
        <header className="w-full text-center">
          <div className="mb-5 flex items-center justify-center gap-2.5">
            <span className="h-2 w-2 rounded-full bg-[var(--accent)]" aria-hidden="true" />
            <span className="font-sans text-[11px] font-medium uppercase tracking-[0.1em] text-[var(--text-primary)]/60">
              Archive · Work
            </span>
          </div>

          <h2
            id="work-heading"
            className="font-sans text-[40px] font-medium leading-[1.02] tracking-[-0.035em] text-[var(--text-primary)] sm:text-[52px] lg:text-[62px]"
          >
            Selected{' '}
            <span className="font-serif-editorial italic font-normal tracking-[-0.015em] underline decoration-[var(--accent)]/60 decoration-[1.5px] underline-offset-[6px]">
              Work
            </span>
          </h2>

          <p className="mx-auto mt-4 max-w-md font-sans text-sm font-normal leading-relaxed text-[var(--text-primary)]/65 sm:text-[15px]">
            Open the dossier he holds to explore Tech and Off the Rack.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-primary)]/65">
            <button
              type="button"
              onClick={onOpenTech}
              className="group inline-flex items-center gap-1.5 transition-colors hover:text-[var(--accent)] cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--focus-ring)]"
            >
              <span className="text-[var(--accent)]/75 tabular-nums">01</span>
              <span className="underline decoration-[var(--text-primary)]/25 underline-offset-4 transition-colors group-hover:decoration-[var(--accent)]">
                Tech
              </span>
              <ArrowUpRight
                className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              onClick={onOpenVisuals}
              className="group inline-flex items-center gap-1.5 transition-colors hover:text-[var(--accent)] cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--focus-ring)]"
            >
              <span className="text-[var(--accent)]/75 tabular-nums">02</span>
              <span className="underline decoration-[var(--text-primary)]/25 underline-offset-4 transition-colors group-hover:decoration-[var(--accent)]">
                Off the Rack
              </span>
              <ArrowUpRight
                className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </button>
          </div>
        </header>
      </div>

      {/* Kneeling Classical Figure + Folder Gripped Between Foreground Fingers (matching reference) */}
      <div className="relative flex w-full justify-center px-0 sm:px-6 pt-[52%] sm:pt-[34%] md:pt-[225px] lg:pt-[255px] -mb-3 sm:-mb-6">
        <div
          ref={stageRef}
          className="relative w-[124%] min-w-[490px] sm:w-full sm:min-w-0 sm:max-w-[540px] md:max-w-[660px] lg:max-w-[780px] shrink-0 aspect-[1024/682]"
          onPointerEnter={handlePointerEnter}
          onPointerLeave={handlePointerLeave}
        >
          {/* Layer 0: Full Classical Kneeling Figure (/art/atlas-plinth.webp — 1024x682) */}
          <img
            src="/art/atlas-plinth.webp"
            alt="Kneeling classical figure raising both hands to hold the work archive folder"
            width={1024}
            height={682}
            loading="lazy"
            decoding="async"
            className="archival-plinth-art pointer-events-none select-none absolute inset-0 z-0 h-full w-full object-contain opacity-95"
          />

          {/* Layer 10: Deep Oxblood Crimson Folder Gripped Between Both Hands (exact 1.207 reference aspect) */}
          <div
            ref={folderRef}
            className="absolute left-[50.1%] bottom-[87.2%] z-10 w-[35.8%] -translate-x-1/2 aspect-[210/174] will-change-transform"
          >
            {/* Back Plate + Tab ("Work") — Exact Oxblood Crimson */}
            <button
              type="button"
              aria-expanded={folderOpen}
              aria-label={folderOpen ? 'Close work dossier folder' : 'Open work dossier folder'}
              onClick={handleToggle}
              className="absolute inset-0 z-[4] cursor-pointer touch-manipulation bg-transparent border-0 p-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--focus-ring)]"
              style={{ WebkitTapHighlightColor: 'transparent' }}
            >
              <svg
                ref={backSvgRef}
                viewBox="0 0 210 174"
                className="h-full w-full"
                style={{
                  filter: 'drop-shadow(0 10px 20px rgba(24, 18, 16, 0.24))',
                }}
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="atlasCrimsonBack" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--folder-inside-top)" />
                    <stop offset="100%" stopColor="var(--folder-inside-bottom)" />
                  </linearGradient>
                </defs>
                <path
                  d="M 0 30 Q 0 18 12 18 L 106 18 C 120 18 120 0 134 0 L 166 0 C 180 0 180 18 194 18 L 198 18 Q 210 18 210 30 L 210 162 Q 210 174 198 174 L 12 174 Q 0 174 0 162 Z"
                  fill="url(#atlasCrimsonBack)"
                />
              </svg>
              <span
                className="pointer-events-none absolute top-[2.4%] left-[57%] w-[28.5%] text-center font-sans font-semibold leading-none tracking-[-0.01em] text-[clamp(8px,1.05vw,12px)]"
                style={{ color: 'var(--folder-tab-ink)' }}
              >
                Work
              </span>
            </button>

            {/* Cream Paper Card 02 — Off the Rack (Back-Left: peeks higher showing "02", fans smoothly left-up when open) */}
            <button
              ref={card2Ref}
              type="button"
              onClick={() => handleCardClick('visuals')}
              onPointerEnter={(e) => handleCardPointerEnter(e, 'visuals')}
              onPointerLeave={handleCardPointerLeave}
              onFocus={(e) => handleCardFocus(e, 'visuals')}
              onBlur={() => setHoverWithSpring(null)}
              aria-label={folderOpen ? 'Open Off the Rack archive' : 'Open work dossier to view Off the Rack'}
              className={`absolute left-1/2 bottom-[13%] flex h-[71%] w-[54%] flex-col justify-between rounded-[clamp(5px,0.65vw,8px)] border bg-[#f5f1e6] p-[6%] text-left text-[#211c17] cursor-pointer touch-manipulation transition-colors duration-200 will-change-transform ${
                hoveredCard === 'visuals'
                  ? 'border-[#570b0b]/45'
                  : 'border-[#211c17]/10'
              }`}
              style={{
                transformOrigin: '65% 90%',
                transform: 'translate3d(-85%, 0%, 0) rotate(-3deg) scale(1)',
                zIndex: 6,
                WebkitTapHighlightColor: 'transparent',
              }}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="font-mono-code font-medium tracking-[0.06em] text-[#211c17]/80 tabular-nums text-[clamp(7px,0.85vw,10.5px)]">
                  02
                </span>
                <Sparkles
                  ref={sparkleRef}
                  className="h-[clamp(9px,1.05vw,12px)] w-[clamp(9px,1.05vw,12px)] text-[#570b0b]/65 shrink-0"
                  style={{ opacity: 0 }}
                  strokeWidth={1.65}
                  aria-hidden="true"
                />
              </div>

              <div className="space-y-[3%]">
                <span className="block h-px w-full bg-[#211c17]/14" aria-hidden="true" />
                <span className="block font-serif-editorial italic leading-[1.05] text-[#211c17] text-[clamp(9px,1.3vw,15px)]">
                  Off the Rack
                </span>
                <span className="hidden sm:block font-sans leading-[1.2] text-[#211c17]/60 text-[clamp(6.5px,0.75vw,9px)]">
                  {visualsCount} frames &amp; rooms
                </span>
              </div>
            </button>

            {/* Cream Paper Card 01 — Tech (Front-Right: peeks showing "01" + "</>", fans smoothly right-up when open) */}
            <button
              ref={card1Ref}
              type="button"
              onClick={() => handleCardClick('tech')}
              onPointerEnter={(e) => handleCardPointerEnter(e, 'tech')}
              onPointerLeave={handleCardPointerLeave}
              onFocus={(e) => handleCardFocus(e, 'tech')}
              onBlur={() => setHoverWithSpring(null)}
              aria-label={folderOpen ? 'Open Tech Archive' : 'Open work dossier to view Tech Archive'}
              className={`absolute left-1/2 bottom-[11%] flex h-[68%] w-[54%] flex-col justify-between rounded-[clamp(5px,0.65vw,8px)] border bg-[#f1ede0] p-[6%] text-left text-[#211c17] cursor-pointer touch-manipulation transition-colors duration-200 will-change-transform ${
                hoveredCard === 'tech'
                  ? 'border-[#570b0b]/45'
                  : 'border-[#211c17]/10'
              }`}
              style={{
                transformOrigin: '35% 90%',
                transform: 'translate3d(-15%, 0%, 0) rotate(2.2deg) scale(1)',
                zIndex: 7,
                WebkitTapHighlightColor: 'transparent',
              }}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="font-mono-code font-medium tracking-[0.06em] text-[#211c17]/80 tabular-nums text-[clamp(7px,0.85vw,10.5px)]">
                  01
                </span>
                <CodeXml
                  className="h-[clamp(9px,1.15vw,13px)] w-[clamp(9px,1.15vw,13px)] text-[#211c17]/70 shrink-0"
                  strokeWidth={1.65}
                  aria-hidden="true"
                />
              </div>

              <div className="space-y-[3%]">
                <span className="block h-px w-full bg-[#211c17]/14" aria-hidden="true" />
                <span className="block font-serif-editorial italic leading-[1.05] text-[#211c17] text-[clamp(9.5px,1.45vw,16px)]">
                  Tech
                </span>
                <span className="hidden sm:block font-sans leading-[1.2] text-[#211c17]/60 text-[clamp(6.5px,0.75vw,9px)]">
                  {techCount} featured builds
                </span>
              </div>
            </button>

            {/* Front Flap — Clean Deep Oxblood Crimson Pocket (exact 63.8% reference height, zero clutter text) */}
            <button
              ref={flapRef}
              type="button"
              aria-hidden="true"
              tabIndex={-1}
              onClick={handleToggle}
              className="pointer-events-auto absolute inset-x-0 bottom-0 z-[15] h-[63.8%] origin-bottom overflow-hidden rounded-[clamp(7px,1vw,12px)] border border-white/8 cursor-pointer touch-manipulation will-change-transform"
              style={{
                background:
                  'linear-gradient(180deg, var(--folder-front-top), var(--folder-front-bottom))',
                transform: 'perspective(1050px) rotateX(0deg)',
                boxShadow:
                  '0 12px 24px -12px rgba(33, 12, 12, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.14)',
                WebkitTapHighlightColor: 'transparent',
              }}
            >
              {/* Soft specular sheen sliding across the flap as it tilts forward */}
              <span
                ref={flapSheenRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  opacity: 0,
                  background:
                    'linear-gradient(168deg, rgba(255, 244, 224, 0.34) 0%, rgba(255, 244, 224, 0.08) 34%, transparent 62%)',
                }}
              />
            </button>
          </div>

          {/* Layer 20: Foreground Sculpted Hands & Gripping Fingers Overlay (/art/atlas-hands-front.webp) */}
          <img
            src="/art/atlas-hands-front.webp"
            alt=""
            width={1024}
            height={682}
            loading="lazy"
            decoding="async"
            aria-hidden="true"
            className="archival-plinth-art pointer-events-none select-none absolute inset-0 z-[20] h-full w-full object-contain opacity-95"
          />
        </div>
      </div>
    </section>
  );
};
