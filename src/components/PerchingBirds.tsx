import React, { useEffect, useRef } from 'react';

interface PerchingBirdsProps {
  /** Container ref the birds live inside and perch across. */
  containerRef: React.RefObject<HTMLElement | null>;
  /** Ref to the first letter ('V') of the signature that falls and gets rescued by the small bird. */
  letterRef?: React.RefObject<HTMLSpanElement | null>;
  /** Increment to trigger / replay the letter-fall & bird-rescue sequence. */
  rescueTrigger?: number;
  /** Respects global navbar sound switch for synthesized birdsong chirps. */
  soundEnabled?: boolean;
}

// Singleton shared AudioContext for zero-latency acoustic birdsong synthesis
let sharedBirdAudioCtx: AudioContext | null = null;

function playBirdChirp(
  enabled: boolean,
  variant: 'big' | 'small',
  kind: 'poke' | 'grab' | 'land' | 'rescue'
): void {
  if (!enabled || typeof window === 'undefined') return;
  try {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    if (!sharedBirdAudioCtx) sharedBirdAudioCtx = new Ctx();
    const ctx = sharedBirdAudioCtx;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    const now = ctx.currentTime;
    const base = variant === 'small' ? 2850 : 2150;
    const notes: Array<{ offset: number; f0: number; f1: number; dur: number; peak: number }> =
      kind === 'rescue'
        ? [
            { offset: 0, f0: base * 0.95, f1: base * 1.38, dur: 0.065, peak: 0.036 },
            { offset: 0.08, f0: base * 1.12, f1: base * 1.56, dur: 0.075, peak: 0.042 },
            { offset: 0.175, f0: base * 1.05, f1: base * 1.65, dur: 0.085, peak: 0.038 },
          ]
        : kind === 'poke'
          ? [
              { offset: 0, f0: base, f1: base * 1.44, dur: 0.06, peak: 0.038 },
              { offset: 0.075, f0: base * 1.1, f1: base * 1.32, dur: 0.055, peak: 0.03 },
            ]
          : kind === 'grab'
            ? [{ offset: 0, f0: base * 0.9, f1: base * 1.52, dur: 0.08, peak: 0.034 }]
            : [{ offset: 0, f0: base * 1.08, f1: base * 0.86, dur: 0.045, peak: 0.02 }];

    for (const n of notes) {
      const t0 = now + n.offset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(n.f0, t0);
      osc.frequency.exponentialRampToValueAtTime(n.f1, t0 + n.dur);

      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(n.peak, t0 + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + n.dur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + n.dur + 0.01);
    }
  } catch {
    // Ignore browser autoplay restrictions
  }
}

type BirdMode = 'perched' | 'grabbed' | 'falling' | 'flying' | 'hopping';
type RescuePhase =
  | 'idle'
  | 'wobble'
  | 'drop'
  | 'bird-to-letter'
  | 'grab-pause'
  | 'carry-home'
  | 'settle'
  | 'bird-return';

interface BirdState {
  id: 'big' | 'small';
  size: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  mode: BirdMode;
  homeRatioX: number;
  homeY: number;
  wingPhase: number;
  breathPhase: number;
  blinkTimer: number;
  blinkLeft: number;
  hopTimer: number;
  roamTimer: number;
  returnTimer: number;
  chirpLeft: number;
  squash: number;
  tailFlick: number;
  tailTimer: number;
  dragOffX: number;
  dragOffY: number;
  lastDragX: number;
  lastDragY: number;
  lastDragT: number;
  movedDuringDrag: boolean;
  hovered: boolean;
}

interface RescueState {
  phase: RescuePhase;
  t: number;
  // Letter offset relative to its natural inline resting spot
  lx: number;
  ly: number;
  lvy: number;
  lrot: number;
  // Targets measured inside containerRef coordinate space
  letterHomeX: number;
  letterHomeY: number;
  sectionTopY: number;
  sectionBottomY: number;
  dropFloorDelta: number;
  bounces: number;
  lastTrigger: number;
}

// Foot baseline inside the 48x48 viewBox — aligns bird claws flush on the 1px section seam
const FOOT_BASELINE_RATIO = 42 / 48;

export const PerchingBirds: React.FC<PerchingBirdsProps> = ({
  containerRef,
  letterRef,
  rescueTrigger = 0,
  soundEnabled = true,
}) => {
  const bigBtnRef = useRef<HTMLButtonElement | null>(null);
  const smallBtnRef = useRef<HTMLButtonElement | null>(null);
  const bigSvgRef = useRef<SVGSVGElement | null>(null);
  const smallSvgRef = useRef<SVGSVGElement | null>(null);
  const bigShadowRef = useRef<HTMLSpanElement | null>(null);
  const smallShadowRef = useRef<HTMLSpanElement | null>(null);
  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;

  const statesRef = useRef<[BirdState, BirdState]>([
    {
      id: 'big',
      size: 38,
      x: 240,
      y: 0,
      vx: 0,
      vy: 0,
      facing: 1,
      mode: 'perched',
      homeRatioX: 0.72,
      homeY: 0,
      wingPhase: 0,
      breathPhase: 0,
      blinkTimer: 2.1,
      blinkLeft: 0,
      hopTimer: 3.6,
      roamTimer: 9.5,
      returnTimer: 0,
      chirpLeft: 0,
      squash: 0,
      tailFlick: 0,
      tailTimer: 1.8,
      dragOffX: 0,
      dragOffY: 0,
      lastDragX: 0,
      lastDragY: 0,
      lastDragT: 0,
      movedDuringDrag: false,
      hovered: false,
    },
    {
      id: 'small',
      size: 27,
      x: 185,
      y: 0,
      vx: 0,
      vy: 0,
      facing: -1,
      mode: 'perched',
      homeRatioX: 0.82,
      homeY: 0,
      wingPhase: 1.5,
      breathPhase: 2.2,
      blinkTimer: 3.4,
      blinkLeft: 0,
      hopTimer: 5.1,
      roamTimer: 13.5,
      returnTimer: 0,
      chirpLeft: 0,
      squash: 0,
      tailFlick: 0,
      tailTimer: 2.9,
      dragOffX: 0,
      dragOffY: 0,
      lastDragX: 0,
      lastDragY: 0,
      lastDragT: 0,
      movedDuringDrag: false,
      hovered: false,
    },
  ]);

  const rescueRef = useRef<RescueState>({
    phase: 'idle',
    t: 0,
    lx: 0,
    ly: 0,
    lvy: 0,
    lrot: -4,
    letterHomeX: 0,
    letterHomeY: 0,
    sectionTopY: 0,
    sectionBottomY: 0,
    dropFloorDelta: 48,
    bounces: 0,
    lastTrigger: 0,
  });

  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  const wakeLoopRef = useRef<(() => void) | null>(null);
  const startRescueRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = mq.matches;
    const states = statesRef.current;
    const rescue = rescueRef.current;

    const getBounds = () => ({
      w: Math.max(240, container.clientWidth),
      h: Math.max(180, container.clientHeight),
    });

    const applyLetterTransform = () => {
      const el = letterRef?.current;
      if (!el) return;
      el.style.transform = `translate3d(${rescue.lx.toFixed(1)}px, ${rescue.ly.toFixed(
        1
      )}px, 0) rotate(${rescue.lrot.toFixed(1)}deg)`;
    };

    const getPerchYs = (): number[] => {
      const containerRect = container.getBoundingClientRect();
      const els = Array.from(container.querySelectorAll<HTMLElement>('[data-bird-perch]'));
      if (els.length === 0) return [0];
      return els
        .map((el) => Math.round(el.getBoundingClientRect().top - containerRect.top))
        .filter((y) => y >= 40 && y <= Math.max(200, container.clientHeight - 40))
        .sort((a, b) => a - b);
    };

    const pickVisiblePerchY = (currentY?: number): number => {
      const ys = getPerchYs();
      if (ys.length === 0) return 0;
      const containerRect = container.getBoundingClientRect();
      const viewTop = -containerRect.top + 80;
      const viewBot = -containerRect.top + window.innerHeight - 90;
      const visible = ys.filter((y) => y >= viewTop && y <= viewBot);
      const pool = visible.length > 0 ? visible : ys;
      const alternatives =
        currentY !== undefined ? pool.filter((y) => Math.abs(y - currentY) > 60) : pool;
      const finalPool = alternatives.length > 0 ? alternatives : pool;
      return finalPool[Math.floor(Math.random() * finalPool.length)];
    };

    const syncHomes = (snap = false) => {
      const { w } = getBounds();
      const ys = getPerchYs();
      const initialY = ys[0] ?? 0;
      if (snap || (states[0].homeY === 0 && initialY > 0)) {
        states[0].homeY = initialY;
        states[1].homeY = initialY;
      }
      const hx0 = Math.min(w - 72, Math.max(44, w * (w < 520 ? 0.68 : 0.75)));
      const hx1 = Math.min(w - 28, Math.max(84, hx0 + (w < 520 ? 38 : 48)));
      if (snap) {
        states[0].x = hx0;
        states[0].y = initialY;
        states[1].x = hx1;
        states[1].y = initialY;
      }
      states[0].homeRatioX = hx0 / w;
      states[1].homeRatioX = hx1 / w;
    };

    const renderBird = (
      b: BirdState,
      btn: HTMLButtonElement | null,
      svg: SVGSVGElement | null,
      shadow: HTMLSpanElement | null
    ) => {
      if (!btn || !svg) return;
      const halfW = b.size / 2;
      const footOffset = b.size * FOOT_BASELINE_RATIO;
      const groundedOnPerch = b.mode === 'perched' && Math.abs(b.y - b.homeY) < 2;

      const tilt =
        b.mode === 'grabbed'
          ? Math.max(-24, Math.min(24, b.vx * 0.032))
          : b.mode === 'flying'
            ? Math.max(-18, Math.min(18, b.vy * 0.048))
            : b.mode === 'falling'
              ? Math.max(-26, Math.min(26, b.vx * 0.04))
              : b.mode === 'hopping'
                ? Math.max(-10, Math.min(10, b.vy * 0.035))
                : 0;

      const breathe =
        groundedOnPerch && !reducedMotion
          ? Math.sin(b.breathPhase * 2.1) * 0.022
          : 0;
      const hoverLift = groundedOnPerch && b.hovered ? -0.8 : 0;

      btn.style.transform = `translate3d(${(b.x - halfW).toFixed(1)}px, ${(
        b.y - footOffset + hoverLift
      ).toFixed(1)}px, 0)`;

      if (shadow) {
        const distFromPerch = Math.max(0, b.homeY - b.y);
        const onFloor = Math.abs(b.y - (getBounds().h - 1)) < 4;
        if (groundedOnPerch || onFloor) {
          shadow.style.opacity = '0.16';
          shadow.style.transform = `translate3d(${(b.x - b.size * 0.24).toFixed(1)}px, ${(
            b.y - 1
          ).toFixed(1)}px, 0) scaleX(${(1 - Math.min(0.4, distFromPerch * 0.01)).toFixed(2)})`;
        } else {
          shadow.style.opacity = '0';
        }
      }

      const inner = svg.querySelector('[data-bird-body]') as SVGGElement | null;
      const tail = svg.querySelector('[data-bird-tail]') as SVGPathElement | null;
      const wing = svg.querySelector('[data-bird-wing]') as SVGPathElement | null;
      const wingOpen = svg.querySelector('[data-bird-wing-open]') as SVGPathElement | null;
      const eye = svg.querySelector('[data-bird-eye]') as SVGCircleElement | null;
      const legs = svg.querySelector('[data-bird-legs]') as SVGGElement | null;
      const chirp = svg.querySelector('[data-bird-chirp]') as SVGGElement | null;
      const beakLow = svg.querySelector('[data-bird-beak-low]') as SVGPathElement | null;

      if (inner) {
        const stretch = b.mode === 'hopping' || b.mode === 'flying' ? Math.max(-0.08, Math.min(0.08, -b.vy * 0.00028)) : 0;
        const scaleY = 1 + breathe - b.squash * 0.16 + stretch;
        const scaleX = (1 - breathe * 0.5 + b.squash * 0.12 - stretch * 0.5) * b.facing;
        inner.setAttribute(
          'transform',
          `translate(24, 42) scale(${scaleX.toFixed(3)}, ${scaleY.toFixed(3)}) translate(0, -18) rotate(${(
            tilt * b.facing
          ).toFixed(1)}) translate(-24, -24)`
        );
      }

      if (tail) {
        const flickDeg = b.tailFlick > 0 ? Math.sin(b.tailFlick * Math.PI * 2) * 8.5 : Math.sin(b.breathPhase * 2.1) * 1.4;
        tail.setAttribute('transform', `rotate(${flickDeg.toFixed(1)} 15 27.5)`);
      }

      const airborne =
        b.mode === 'flying' || b.mode === 'grabbed' || b.mode === 'falling' || b.mode === 'hopping';
      const strokePhase =
        b.wingPhase * (b.mode === 'grabbed' ? 2.6 : b.mode === 'flying' ? 1.95 : 1.55);
      // Asymmetric stroke: brisk power downstroke + graceful lofted upstroke
      const flap = Math.sin(strokePhase) + 0.24 * Math.sin(strokePhase * 2);

      if (wing && wingOpen) {
        if (airborne) {
          wing.style.opacity = '0';
          wingOpen.style.opacity = '1';
          wingOpen.setAttribute(
            'transform',
            `translate(22, 23) rotate(${(flap * 36 - 10).toFixed(1)}) translate(-22, -23)`
          );
        } else {
          wing.style.opacity = '1';
          wingOpen.style.opacity = '0';
        }
      }

      if (legs) {
        if (b.mode === 'flying') {
          legs.style.opacity = '0.28';
          legs.setAttribute('transform', 'translate(0, -3.5) rotate(-18 24 35)');
        } else if (b.mode === 'grabbed') {
          legs.style.opacity = '1';
          legs.setAttribute('transform', `translate(0, ${(Math.sin(b.wingPhase * 2.1) * 1.4).toFixed(1)})`);
        } else {
          legs.style.opacity = '1';
          legs.setAttribute('transform', 'translate(0, 0)');
        }
      }

      if (eye) {
        const blinkScale = b.blinkLeft > 0 ? 0.14 : b.chirpLeft > 0.35 ? 1.15 : 1;
        eye.style.transform = `scaleY(${blinkScale})`;
      }

      if (beakLow) {
        const holdingLetter =
          b.id === 'small' &&
          (rescue.phase === 'grab-pause' || rescue.phase === 'carry-home');
        const openAngle = holdingLetter
          ? 14
          : b.chirpLeft > 0
            ? Math.min(20, b.chirpLeft * 36)
            : 0;
        beakLow.setAttribute('transform', `rotate(${openAngle.toFixed(1)} 36.4 21.8)`);
      }

      if (chirp) {
        const show = b.chirpLeft > 0;
        chirp.style.opacity = show ? `${Math.min(1, b.chirpLeft * 2.2)}` : '0';
        chirp.setAttribute(
          'transform',
          `translate(${show ? (2 * (1 - b.chirpLeft)).toFixed(1) : 0}, ${
            show ? (-3.5 * (1 - b.chirpLeft)).toFixed(1) : 0
          })`
        );
      }
    };

    const renderAll = () => {
      renderBird(states[0], bigBtnRef.current, bigSvgRef.current, bigShadowRef.current);
      renderBird(states[1], smallBtnRef.current, smallSvgRef.current, smallShadowRef.current);
      applyLetterTransform();
    };

    const measureLetterHome = () => {
      const el = letterRef?.current;
      if (!el) return false;
      const cRect = container.getBoundingClientRect();
      // Measure the exact un-transformed resting slot so repeated replays never drift
      const prevTransform = el.style.transform;
      el.style.transform = 'none';
      const lRect = el.getBoundingClientRect();
      el.style.transform = prevTransform;

      const hostSection = el.closest('section') ?? el.closest('[data-bird-perch]') ?? container;
      const sRect = hostSection.getBoundingClientRect();

      const homeLeft = lRect.left - cRect.left;
      const homeTop = lRect.top - cRect.top;
      rescue.letterHomeX = homeLeft + lRect.width * 0.5;
      rescue.letterHomeY = homeTop + lRect.height * 0.52;
      rescue.sectionTopY = sRect.top - cRect.top;
      rescue.sectionBottomY = sRect.bottom - cRect.top;

      // Drop cleanly onto the bottom hairline of the About section (never off-screen to the footer!)
      const rawDrop = rescue.sectionBottomY - (homeTop + lRect.height) - 2;
      rescue.dropFloorDelta = Math.max(24, Math.min(180, rawDrop));
      return true;
    };

    const beginRescue = () => {
      if (reducedMotion) return;
      if (states[1].mode === 'grabbed') return;
      if (!measureLetterHome()) return;
      rescue.phase = 'wobble';
      rescue.t = 0;
      rescue.lx = 0;
      rescue.ly = 0;
      rescue.lvy = 0;
      rescue.lrot = -4;
      rescue.bounces = 0;

      // Wake the small bird early and bring it near the About section if it wandered far away
      const small = states[1];
      const { w } = getBounds();
      if (Math.hypot(small.x - rescue.letterHomeX, small.y - rescue.letterHomeY) > 420) {
        small.x = Math.min(w + 26, rescue.letterHomeX + 190);
        small.y = Math.max(rescue.sectionTopY + 18, rescue.letterHomeY - 170);
        small.facing = -1;
        small.mode = 'flying';
      }
      small.homeY = rescue.sectionTopY;
      small.roamTimer = Math.max(small.roamTimer, 12);
      ensureLoop();
    };

    syncHomes(true);
    renderAll();

    let rafId = 0;
    let lastNow = performance.now();
    let inViewport = true;

    const ensureLoop = () => {
      if (rafId || reducedMotion || !inViewport) return;
      lastNow = performance.now();
      rafId = window.requestAnimationFrame(step);
    };

    wakeLoopRef.current = () => {
      if (reducedMotion) {
        renderAll();
        return;
      }
      ensureLoop();
    };

    startRescueRef.current = beginRescue;

    const onResize = () => {
      syncHomes(false);
      for (const b of states) {
        if (b.mode === 'perched' && Math.abs(b.y - b.homeY) < 2) {
          b.x = Math.min(getBounds().w - 28, Math.max(24, b.x));
        }
      }
      renderAll();
    };
    window.addEventListener('resize', onResize);

    const onMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
      if (reducedMotion) {
        rescue.phase = 'idle';
        rescue.lx = 0;
        rescue.ly = 0;
        rescue.lrot = -4;
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        renderAll();
      } else {
        ensureLoop();
      }
    };
    mq.addEventListener('change', onMotionChange);

    const obs =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            ([entry]) => {
              inViewport = entry.isIntersecting;
              if (inViewport && !reducedMotion) {
                ensureLoop();
              } else if (!inViewport && rafId) {
                window.cancelAnimationFrame(rafId);
                rafId = 0;
              }
            },
            { rootMargin: '120px 0px' }
          )
        : null;
    obs?.observe(container);

    const onPointerMoveWindow = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      pointerRef.current.x = e.clientX - rect.left;
      pointerRef.current.y = e.clientY - rect.top;
      pointerRef.current.active = true;

      let moved = false;
      for (let i = 0; i < states.length; i += 1) {
        const b = states[i];
        if (b.mode !== 'grabbed') continue;
        // Cancel rescue gracefully if the user picks up the small bird mid-flight
        if (i === 1 && rescue.phase !== 'idle') {
          rescue.phase = 'idle';
          rescue.lx = 0;
          rescue.ly = 0;
          rescue.lrot = -4;
        }
        const nx = pointerRef.current.x - b.dragOffX;
        const ny = pointerRef.current.y - b.dragOffY;
        const now = performance.now();
        const dt = Math.max(8, now - b.lastDragT);
        const instVx = ((nx - b.lastDragX) / dt) * 1000;
        const instVy = ((ny - b.lastDragY) / dt) * 1000;
        if (Math.hypot(nx - b.x, ny - b.y) > 2.5) b.movedDuringDrag = true;
        b.vx = Math.max(-960, Math.min(960, instVx * 0.72 + b.vx * 0.28));
        b.vy = Math.max(-860, Math.min(860, instVy * 0.72 + b.vy * 0.28));
        if (Math.abs(b.vx) > 24) b.facing = b.vx >= 0 ? 1 : -1;
        b.x = nx;
        b.y = ny;
        b.lastDragX = nx;
        b.lastDragY = ny;
        b.lastDragT = now;
        moved = true;
      }
      if (moved && reducedMotion) renderAll();
    };

    const onPointerUpWindow = () => {
      for (let i = 0; i < states.length; i += 1) {
        const b = states[i];
        if (b.mode !== 'grabbed') continue;
        if (!b.movedDuringDrag) {
          b.mode = 'hopping';
          b.vy = -175;
          b.vx = b.facing * 24;
          b.chirpLeft = 0.75;
          playBirdChirp(soundRef.current, b.id, 'poke');
          const mate = states[i === 0 ? 1 : 0];
          if (mate.mode === 'perched') {
            mate.facing = b.x >= mate.x ? 1 : -1;
          }
        } else {
          b.mode = 'falling';
        }
        b.returnTimer = 0;
        if (reducedMotion) {
          b.mode = 'perched';
          b.vx = 0;
          b.vy = 0;
          b.y = b.homeY;
          renderAll();
        }
      }
    };

    window.addEventListener('pointermove', onPointerMoveWindow, { passive: true });
    window.addEventListener('pointerup', onPointerUpWindow);
    window.addEventListener('pointercancel', onPointerUpWindow);

    const stepRescue = (dt: number) => {
      const small = states[1];
      const big = states[0];
      if (rescue.phase === 'idle') return;

      rescue.t += dt;

      if (rescue.phase === 'wobble') {
        // Gentle loosening tilt before the 'V' slips off
        const wobble = Math.sin(rescue.t * 24) * 5 * (1 + rescue.t);
        rescue.lrot = -4 - rescue.t * 36 + wobble;
        if (rescue.t >= 0.55) {
          rescue.phase = 'drop';
          rescue.t = 0;
          rescue.lvy = -30;
          rescue.bounces = 0;
        }
      } else if (rescue.phase === 'drop') {
        // Gravity fall + playful tumble onto the bottom hairline
        rescue.lvy += 760 * dt;
        rescue.ly += rescue.lvy * dt;
        rescue.lx -= 14 * dt;
        rescue.lrot = Math.max(-72, rescue.lrot - 180 * dt);

        if (rescue.ly >= rescue.dropFloorDelta) {
          rescue.ly = rescue.dropFloorDelta;
          if (rescue.bounces < 1 && Math.abs(rescue.lvy) > 120) {
            rescue.lvy = -rescue.lvy * 0.34;
            rescue.bounces += 1;
          } else {
            rescue.lvy = 0;
            rescue.phase = 'bird-to-letter';
            rescue.t = 0;
            // Ensure the small bird always enters cleanly inside view instead of flying from far off-screen
            const { w } = getBounds();
            if (Math.hypot(small.x - (rescue.letterHomeX + rescue.lx), small.y - (rescue.letterHomeY + rescue.ly)) > 360) {
              small.x = Math.min(w + 20, rescue.letterHomeX + 165);
              small.y = Math.max(rescue.sectionTopY + 12, rescue.letterHomeY - 125);
            }
            small.mode = 'flying';
            small.chirpLeft = 0.65;
            big.facing = rescue.letterHomeX >= big.x ? 1 : -1;
          }
        }
      } else if (rescue.phase === 'bird-to-letter') {
        // Small bird swoops down right beside the fallen 'V'
        const targetX = rescue.letterHomeX + rescue.lx + 11;
        const targetY = rescue.letterHomeY + rescue.ly + 11;
        const dx = targetX - small.x;
        const dy = targetY - small.y;
        const dist = Math.hypot(dx, dy);

        if (dist < 8) {
          small.x = targetX;
          small.y = targetY;
          small.vx = 0;
          small.vy = 0;
          small.facing = -1;
          small.mode = 'perched';
          small.chirpLeft = 0.55;
          rescue.phase = 'grab-pause';
          rescue.t = 0;
        } else {
          const speed = Math.min(420, 190 + dist * 1.9);
          small.vx = (dx / dist) * speed;
          small.vy = (dy / dist) * speed;
          small.x += small.vx * dt;
          small.y += small.vy * dt;
          small.facing = dx >= 0 ? 1 : -1;
        }
      } else if (rescue.phase === 'grab-pause') {
        // Brief cute beat as the small bird leans in and grips the 'V'
        rescue.lrot += (-50 - rescue.lrot) * Math.min(1, dt * 10);
        if (rescue.t >= 0.32) {
          rescue.phase = 'carry-home';
          rescue.t = 0;
          small.mode = 'flying';
          small.chirpLeft = 0.45;
        }
      } else if (rescue.phase === 'carry-home') {
        // Carry the 'V' in a fluttering arc right back into the signature!
        const targetX = rescue.letterHomeX + 10;
        const targetY = rescue.letterHomeY + 10;
        const dx = targetX - small.x;
        const dy = targetY - small.y;
        const dist = Math.hypot(dx, dy);

        if (dist < 5) {
          small.x = targetX;
          small.y = targetY;
          small.vx = 0;
          small.vy = 0;
          small.chirpLeft = 0.8;
          playBirdChirp(soundRef.current, 'small', 'rescue');
          rescue.lx = 0;
          rescue.ly = 0;
          rescue.phase = 'settle';
          rescue.t = 0;
        } else {
          const speed = Math.min(190, 95 + dist * 1.6);
          small.vx = (dx / dist) * speed;
          small.vy = (dy / dist) * speed - Math.sin(Math.min(1, dist / 60) * Math.PI) * 18;
          small.x += small.vx * dt;
          small.y += small.vy * dt;
          small.facing = dx >= 0 ? 1 : -1;

          // Keep the 'V' dangling right below the bird's beak
          rescue.lx = small.x - 10 - rescue.letterHomeX;
          rescue.ly = small.y - 10 - rescue.letterHomeY;
          rescue.lrot += (-4 - rescue.lrot) * Math.min(1, dt * 6);
        }
      } else if (rescue.phase === 'settle') {
        // Spring settle the 'V' neatly upright with a slight playful angle
        const targetRot = -4;
        rescue.lrot += (targetRot - rescue.lrot) * Math.min(1, dt * 14);
        rescue.ly = Math.sin(rescue.t * 22) * -2.5 * Math.max(0, 1 - rescue.t * 3.5);
        if (rescue.t >= 0.36) {
          rescue.lx = 0;
          rescue.ly = 0;
          rescue.lrot = -4;
          rescue.phase = 'bird-return';
          rescue.t = 0;
          small.mode = 'flying';
        }
      } else if (rescue.phase === 'bird-return') {
        const { w } = getBounds();
        const homeX = Math.min(w - 28, Math.max(44, rescue.letterHomeX + 36));
        const homeY = rescue.sectionTopY > 0 ? rescue.sectionTopY : small.homeY;
        const dx = homeX - small.x;
        const dy = homeY - small.y;
        const dist = Math.hypot(dx, dy);

        if (dist < 6) {
          small.x = homeX;
          small.y = homeY;
          small.homeY = homeY;
          small.homeRatioX = homeX / w;
          small.vx = 0;
          small.vy = 0;
          small.mode = 'perched';
          small.facing = -1;
          small.roamTimer = 10 + Math.random() * 6;
          rescue.phase = 'idle';
          rescue.t = 0;
        } else {
          const speed = Math.min(310, 150 + dist * 1.55);
          small.vx = (dx / dist) * speed;
          small.vy = (dy / dist) * speed - Math.sin(Math.min(1, dist / 220) * Math.PI) * 44;
          small.x += small.vx * dt;
          small.y += small.vy * dt;
          small.facing = dx >= 0 ? 1 : -1;
        }
      }
    };

    const step = (now: number) => {
      rafId = 0;
      if (reducedMotion || !inViewport) return;

      const dt = Math.min(0.04, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;
      const { w, h } = getBounds();
      const floorY = h - 1;

      stepRescue(dt);

      for (let i = 0; i < states.length; i += 1) {
        const b = states[i];
        const homeX = b.homeRatioX * w;
        const mate = states[i === 0 ? 1 : 0];
        const smallBusyWithRescue = i === 1 && rescue.phase !== 'idle';

        b.breathPhase += dt;
        b.wingPhase +=
          dt *
          (b.mode === 'grabbed'
            ? 14
            : b.mode === 'flying'
              ? 12.5
              : b.mode === 'hopping'
                ? 9.5
                : 3.0);

        if (b.chirpLeft > 0) b.chirpLeft = Math.max(0, b.chirpLeft - dt);
        if (b.squash > 0) b.squash = Math.max(0, b.squash - dt * 5.2);
        if (b.tailFlick > 0) {
          b.tailFlick = Math.max(0, b.tailFlick - dt * 2.8);
        } else if (b.mode === 'perched') {
          b.tailTimer -= dt;
          if (b.tailTimer <= 0) {
            b.tailFlick = 1;
            b.tailTimer = 2.6 + Math.random() * 4.2;
          }
        }

        if (b.blinkLeft > 0) {
          b.blinkLeft -= dt;
        } else {
          b.blinkTimer -= dt;
          if (b.blinkTimer <= 0) {
            b.blinkLeft = 0.12;
            b.blinkTimer = 2.4 + Math.random() * 4.4;
          }
        }

        if (smallBusyWithRescue) continue;

        if (b.mode === 'perched') {
          if (Math.abs(b.y - b.homeY) > 10) {
            b.returnTimer -= dt;
            if (b.returnTimer <= 0) {
              b.mode = 'flying';
              b.chirpLeft = 0.45;
            }
          } else {
            if (mate.mode !== 'perched') {
              b.facing = mate.x >= b.x ? 1 : -1;
            } else if (pointerRef.current.active) {
              const dx = pointerRef.current.x - b.x;
              if (Math.abs(dx) > 32) b.facing = dx >= 0 ? 1 : -1;
            }

            b.roamTimer -= dt;
            if (b.roamTimer <= 0) {
              b.roamTimer = 11 + Math.random() * 10;
              const nextY = pickVisiblePerchY(b.homeY);
              const nextRatio = Math.max(0.14, Math.min(0.88, 0.16 + Math.random() * 0.7));
              if (Math.abs(nextY - b.homeY) > 40) {
                b.homeY = nextY;
                b.homeRatioX = nextRatio;
                b.mode = 'flying';
                b.chirpLeft = 0.42;
                // Occasionally nudge companion to follow gently after a short beat
                if (mate.mode === 'perched' && Math.random() > 0.35) {
                  mate.homeY = nextY;
                  mate.homeRatioX = Math.max(0.12, Math.min(0.9, nextRatio + (nextRatio > 0.5 ? -0.07 : 0.07)));
                  mate.roamTimer = Math.min(mate.roamTimer, 1.4 + Math.random() * 1.1);
                }
                continue;
              }
            }

            b.hopTimer -= dt;
            if (b.hopTimer <= 0) {
              b.hopTimer = 4.6 + Math.random() * 5.8;
              const offset = (Math.random() - 0.5) * 42;
              let targetX = Math.max(30, Math.min(w - 30, homeX + offset));
              if (Math.abs(targetX - mate.x) < 28) {
                targetX += targetX >= mate.x ? 26 : -26;
                targetX = Math.max(30, Math.min(w - 30, targetX));
              }
              b.vx = (targetX - b.x) * 2.0;
              b.vy = -120;
              b.facing = b.vx >= 0 ? 1 : -1;
              b.mode = 'hopping';
            }
          }
        } else if (b.mode === 'hopping') {
          b.vy += 660 * dt;
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          const targetFloor = b.y > b.homeY + 18 ? floorY : b.homeY;
          if (b.vy > 0 && b.y >= targetFloor) {
            b.y = targetFloor;
            b.vx = 0;
            b.vy = 0;
            b.squash = 0.72;
            b.mode = 'perched';
            if (Math.abs(b.y - b.homeY) > 10) {
              b.returnTimer = 2.0 + i * 0.6;
            }
          }
          if (b.x < 24) {
            b.x = 24;
            b.vx = Math.abs(b.vx) * 0.5;
          } else if (b.x > w - 24) {
            b.x = w - 24;
            b.vx = -Math.abs(b.vx) * 0.5;
          }
        } else if (b.mode === 'falling') {
          b.vy += 980 * dt;
          b.vx *= Math.pow(0.75, dt);
          b.x += b.vx * dt;
          b.y += b.vy * dt;

          if (b.x < 22) {
            b.x = 22;
            b.vx = Math.abs(b.vx) * 0.62;
            b.facing = 1;
          } else if (b.x > w - 22) {
            b.x = w - 22;
            b.vx = -Math.abs(b.vx) * 0.62;
            b.facing = -1;
          }

          if (b.y >= floorY) {
            b.y = floorY;
            if (Math.abs(b.vy) > 155) {
              b.vy = -b.vy * 0.34;
              b.vx *= 0.66;
              b.squash = 0.65;
            } else {
              b.vy = 0;
              b.vx = 0;
              b.squash = 0.85;
              b.mode = 'perched';
              b.returnTimer = 2.1 + i * 0.65;
            }
          } else if (b.y < -52) {
            b.y = -52;
            b.vy = Math.abs(b.vy) * 0.35;
          }
        } else if (b.mode === 'flying') {
          const dx = homeX - b.x;
          const dy = b.homeY - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 5) {
            b.x = homeX;
            b.y = b.homeY;
            b.vx = 0;
            b.vy = 0;
            b.squash = 0.78;
            b.mode = 'perched';
          } else {
            const speed = Math.min(255, 110 + dist * 1.35);
            b.vx = (dx / dist) * speed;
            b.vy = (dy / dist) * speed - Math.sin(Math.min(1, dist / 220) * Math.PI) * 52;
            b.x += b.vx * dt;
            b.y += b.vy * dt;
            b.facing = dx >= 0 ? 1 : -1;
          }
        }
      }

      renderAll();
      rafId = window.requestAnimationFrame(step);
    };

    if (!reducedMotion) {
      ensureLoop();
    }

    return () => {
      wakeLoopRef.current = null;
      startRescueRef.current = null;
      if (rafId) window.cancelAnimationFrame(rafId);
      obs?.disconnect();
      mq.removeEventListener('change', onMotionChange);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMoveWindow);
      window.removeEventListener('pointerup', onPointerUpWindow);
      window.removeEventListener('pointercancel', onPointerUpWindow);
    };
  }, [containerRef, letterRef]);

  // Fire rescue animation whenever rescueTrigger increments
  useEffect(() => {
    if (rescueTrigger > 0 && rescueTrigger !== rescueRef.current.lastTrigger) {
      rescueRef.current.lastTrigger = rescueTrigger;
      startRescueRef.current?.();
    }
  }, [rescueTrigger]);

  const handleBirdPointerDown = (idx: 0 | 1, e: React.PointerEvent<HTMLButtonElement>) => {
    const container = containerRef.current;
    if (!container) return;
    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic pointer events
    }
    const rect = container.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const b = statesRef.current[idx];
    b.mode = 'grabbed';
    b.dragOffX = px - b.x;
    b.dragOffY = py - b.y;
    b.lastDragX = b.x;
    b.lastDragY = b.y;
    b.lastDragT = performance.now();
    b.movedDuringDrag = false;
    b.vx = 0;
    b.vy = 0;
    b.chirpLeft = 0.55;
    playBirdChirp(soundRef.current, b.id, 'grab');
    wakeLoopRef.current?.();
  };

  const handleBirdKeyDown = (idx: 0 | 1, e: React.KeyboardEvent<HTMLButtonElement>) => {
    const container = containerRef.current;
    const maxW = container ? container.clientWidth - 28 : 600;
    const b = statesRef.current[idx];
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      b.mode = 'hopping';
      b.vy = -170;
      b.vx = b.facing * 22;
      b.chirpLeft = 0.75;
      playBirdChirp(soundRef.current, b.id, 'poke');
      wakeLoopRef.current?.();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      b.facing = -1;
      b.x = Math.max(24, b.x - 18);
      wakeLoopRef.current?.();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      b.facing = 1;
      b.x = Math.min(maxW, b.x + 18);
      wakeLoopRef.current?.();
    }
  };

  const renderBirdSvg = (
    ref: React.RefObject<SVGSVGElement | null>,
    size: number,
    variant: 'big' | 'small'
  ) => (
    <svg
      ref={ref}
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className="overflow-visible pointer-events-none"
    >
      <g data-bird-body="true">
        <g
          data-bird-legs="true"
          stroke="currentColor"
          strokeWidth={variant === 'small' ? 2.2 : 1.9}
          strokeLinecap="round"
        >
          <path d="M21 34.5 L20.8 41.6 M18.2 42 L22.6 42" />
          <path d="M26.2 34.5 L26.5 41.6 M24.4 42 L28.9 42" />
        </g>

        <path
          data-bird-tail="true"
          d={
            variant === 'small'
              ? 'M14.5 27.5 L5.5 23 L7.4 27.2 L5.8 30.2 L15 30.2 Z'
              : 'M14.8 26.8 L3.2 21.2 L5.8 26.6 L3.6 30.2 L15.2 29.8 Z'
          }
          fill="currentColor"
        />

        <path
          d={
            variant === 'small'
              ? 'M13.8 27.2 C13.8 18.6 20.6 12.6 28.4 13 C34 13.3 37.8 17.3 37.8 22.8 C37.8 30.4 31.8 35.8 23.4 35.8 C17.2 35.8 13.8 32.5 13.8 27.2 Z'
              : 'M13.6 26.8 C13.6 18.8 20.8 12.4 28.6 12.6 C34.2 12.8 37.6 16.8 37.6 22 C37.6 29.6 31.8 35.6 23.2 35.6 C17.4 35.6 13.6 32.2 13.6 26.8 Z'
          }
          fill="currentColor"
        />

        {variant === 'big' && (
          <path d="M25.6 13.2 C24.2 9.8 26.8 8.8 28.2 12.8 Z" fill="currentColor" />
        )}

        <path d="M36.5 19.2 L44.4 21.2 L36.4 21.9 Z" fill="currentColor" />
        <path
          data-bird-beak-low="true"
          d="M36.4 21.8 L42.8 22.4 L36.3 24.4 Z"
          fill="currentColor"
        />

        <path
          data-bird-wing="true"
          d="M17.2 25.2 C20.4 21.2 27.4 21.6 29.6 27.2 C24.8 29.6 19.4 28.8 17.2 25.2 Z"
          fill="var(--bg-canvas)"
          fillOpacity="0.22"
        />

        <path
          data-bird-wing-open="true"
          d="M23 23.2 C18.5 10.6 9.5 7.8 6.4 15.2 C10.6 18.2 14.8 22 19.2 26.2 Z"
          fill="currentColor"
          stroke="var(--bg-canvas)"
          strokeWidth="1.2"
          style={{ opacity: 0 }}
        />

        <circle
          data-bird-eye="true"
          cx="32.4"
          cy="19.2"
          r={variant === 'small' ? 2.1 : 1.85}
          fill="var(--bg-canvas)"
          style={{
            transformBox: 'fill-box',
            transformOrigin: 'center',
            transition: 'transform 90ms ease-out',
          }}
        />

        <g
          data-bird-chirp="true"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          style={{ opacity: 0, transition: 'opacity 140ms ease' }}
        >
          <path d="M43.4 14 Q45.8 16.2 43.8 18.8" />
          <path d="M46 11 Q49.4 14.2 47 17.8" />
        </g>
      </g>
    </svg>
  );

  return (
    <div
      className="pointer-events-none absolute inset-0 z-20 overflow-visible select-none text-[var(--text-primary)] opacity-90"
      data-no-perch=""
    >
      <span
        ref={bigShadowRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 h-[2px] w-[18px] rounded-full bg-[var(--text-primary)] opacity-15 transition-opacity duration-200"
      />
      <span
        ref={smallShadowRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 h-[2px] w-[13px] rounded-full bg-[var(--text-primary)] opacity-15 transition-opacity duration-200"
      />

      <button
        ref={bigBtnRef}
        type="button"
        data-cursor="Pick up the bird"
        aria-label="Bird. Drag to pick up and throw, Enter to poke, arrow keys to move."
        onPointerEnter={() => {
          statesRef.current[0].hovered = true;
          wakeLoopRef.current?.();
        }}
        onPointerLeave={() => {
          statesRef.current[0].hovered = false;
        }}
        onPointerDown={(e) => handleBirdPointerDown(0, e)}
        onKeyDown={(e) => handleBirdKeyDown(0, e)}
        className="pointer-events-auto absolute left-0 top-0 touch-none cursor-grab rounded-[10px] bg-transparent p-0 outline-none active:cursor-grabbing focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        style={{ width: 38, height: 38 }}
      >
        {renderBirdSvg(bigSvgRef, 38, 'big')}
      </button>

      <button
        ref={smallBtnRef}
        type="button"
        data-cursor="Pick up the small one"
        aria-label="Small bird. Drag to pick up and throw, Enter to poke, arrow keys to move."
        onPointerEnter={() => {
          statesRef.current[1].hovered = true;
          wakeLoopRef.current?.();
        }}
        onPointerLeave={() => {
          statesRef.current[1].hovered = false;
        }}
        onPointerDown={(e) => handleBirdPointerDown(1, e)}
        onKeyDown={(e) => handleBirdKeyDown(1, e)}
        className="pointer-events-auto absolute left-0 top-0 touch-none cursor-grab rounded-[10px] bg-transparent p-0 outline-none active:cursor-grabbing focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        style={{ width: 27, height: 27 }}
      >
        {renderBirdSvg(smallSvgRef, 27, 'small')}
      </button>
    </div>
  );
};
