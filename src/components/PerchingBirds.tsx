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
  /** Pause simulation & listeners when home column is hidden behind a subpage. */
  paused?: boolean;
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

interface BirdPathSet {
  legs: Path2D;
  tail: Path2D;
  body: Path2D;
  crest: Path2D | null;
  beakUp: Path2D;
  beakLow: Path2D;
  wing: Path2D;
  wingOpen: Path2D;
  chirp1: Path2D;
  chirp2: Path2D;
}

let cachedBirdPaths: { big: BirdPathSet; small: BirdPathSet } | null = null;

function getBirdPaths(): { big: BirdPathSet; small: BirdPathSet } | null {
  if (typeof Path2D === 'undefined') return null;
  if (cachedBirdPaths) return cachedBirdPaths;

  const legs = new Path2D('M21 34.5 L20.8 41.6 M18.2 42 L22.6 42 M26.2 34.5 L26.5 41.6 M24.4 42 L28.9 42');
  const beakUp = new Path2D('M36.5 19.2 L44.4 21.2 L36.4 21.9 Z');
  const beakLow = new Path2D('M36.4 21.8 L42.8 22.4 L36.3 24.4 Z');
  const wing = new Path2D('M17.2 25.2 C20.4 21.2 27.4 21.6 29.6 27.2 C24.8 29.6 19.4 28.8 17.2 25.2 Z');
  const wingOpen = new Path2D('M23 23.2 C18.5 10.6 9.5 7.8 6.4 15.2 C10.6 18.2 14.8 22 19.2 26.2 Z');
  const chirp1 = new Path2D('M43.4 14 Q45.8 16.2 43.8 18.8');
  const chirp2 = new Path2D('M46 11 Q49.4 14.2 47 17.8');

  cachedBirdPaths = {
    big: {
      legs,
      tail: new Path2D('M14.8 26.8 L3.2 21.2 L5.8 26.6 L3.6 30.2 L15.2 29.8 Z'),
      body: new Path2D(
        'M13.6 26.8 C13.6 18.8 20.8 12.4 28.6 12.6 C34.2 12.8 37.6 16.8 37.6 22 C37.6 29.6 31.8 35.6 23.2 35.6 C17.4 35.6 13.6 32.2 13.6 26.8 Z'
      ),
      crest: new Path2D('M25.6 13.2 C24.2 9.8 26.8 8.8 28.2 12.8 Z'),
      beakUp,
      beakLow,
      wing,
      wingOpen,
      chirp1,
      chirp2,
    },
    small: {
      legs,
      tail: new Path2D('M14.5 27.5 L5.5 23 L7.4 27.2 L5.8 30.2 L15 30.2 Z'),
      body: new Path2D(
        'M13.8 27.2 C13.8 18.6 20.6 12.6 28.4 13 C34 13.3 37.8 17.3 37.8 22.8 C37.8 30.4 31.8 35.8 23.4 35.8 C17.2 35.8 13.8 32.5 13.8 27.2 Z'
      ),
      crest: null,
      beakUp,
      beakLow,
      wing,
      wingOpen,
      chirp1,
      chirp2,
    },
  };
  return cachedBirdPaths;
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
  flapCycle: number;
  flapBurstRate: number;
  glideAmt: number;
  tiltAngle: number;
  noiseSeed: number;
  arcSign: 1 | -1;
  wanderAmp: number;
  takeoffBoost: number;
  landingFlare: boolean;
  scrollDelay: number;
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
  lastBtnX: number;
  lastBtnY: number;
  lastBtnVisible: boolean;
}

interface RescueState {
  phase: RescuePhase;
  t: number;
  lx: number;
  ly: number;
  lvy: number;
  lrot: number;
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
const DEG_TO_RAD = Math.PI / 180;
const IDLE_FRAME_INTERVAL_MS = 42; // ~24fps gentle chest breathing while parked idle onscreen

export const PerchingBirds: React.FC<PerchingBirdsProps> = ({
  containerRef,
  letterRef,
  rescueTrigger = 0,
  soundEnabled = true,
  paused = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bigBtnRef = useRef<HTMLButtonElement | null>(null);
  const smallBtnRef = useRef<HTMLButtonElement | null>(null);
  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const onPauseChangeRef = useRef<((isPaused: boolean) => void) | null>(null);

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
      flapCycle: 0.4,
      flapBurstRate: 2.9,
      glideAmt: 0,
      tiltAngle: 0,
      noiseSeed: 1.73,
      arcSign: 1,
      wanderAmp: 34,
      takeoffBoost: 0,
      landingFlare: false,
      scrollDelay: -1,
      blinkTimer: 2.1,
      blinkLeft: 0,
      hopTimer: 3.4,
      roamTimer: 7.5,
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
      lastBtnX: Number.NaN,
      lastBtnY: Number.NaN,
      lastBtnVisible: true,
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
      flapCycle: 1.9,
      flapBurstRate: 3.8,
      glideAmt: 0,
      tiltAngle: 0,
      noiseSeed: 4.31,
      arcSign: -1,
      wanderAmp: 28,
      takeoffBoost: 0,
      landingFlare: false,
      scrollDelay: -1,
      blinkTimer: 3.4,
      blinkLeft: 0,
      hopTimer: 4.8,
      roamTimer: 10.5,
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
      lastBtnX: Number.NaN,
      lastBtnY: Number.NaN,
      lastBtnVisible: true,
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
    onPauseChangeRef.current?.(paused);
  }, [paused]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = mq.matches;
    const states = statesRef.current;
    const rescue = rescueRef.current;

    const vpMetrics = {
      w: window.innerWidth,
      h: window.visualViewport?.height ?? window.innerHeight,
      dpr: Math.min(window.devicePixelRatio || 1, 2),
    };

    const colors = {
      ink: '#ededeb',
      bgCanvas: '#0e0e0d',
    };

    const refreshThemeColors = () => {
      const cs = window.getComputedStyle(document.documentElement);
      const ink = cs.getPropertyValue('--text-primary').trim();
      const bg = cs.getPropertyValue('--bg-canvas').trim();
      colors.ink = ink || (document.documentElement.classList.contains('dark') ? '#ededeb' : '#0a0a0a');
      colors.bgCanvas = bg || (document.documentElement.classList.contains('dark') ? '#0e0e0d' : '#ffffff');
    };

    const resizeCanvas = () => {
      vpMetrics.w = window.innerWidth;
      vpMetrics.h = window.visualViewport?.height ?? window.innerHeight;
      vpMetrics.dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.max(1, Math.round(vpMetrics.w * vpMetrics.dpr));
      const targetH = Math.max(1, Math.round(vpMetrics.h * vpMetrics.dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
        canvas.style.width = `${vpMetrics.w}px`;
        canvas.style.height = `${vpMetrics.h}px`;
      }
    };

    const layoutCache = {
      w: Math.max(240, container.clientWidth),
      h: Math.max(180, container.clientHeight),
      docTop: container.getBoundingClientRect().top + window.scrollY,
      docLeft: container.getBoundingClientRect().left + window.scrollX,
      ys: [0] as number[],
    };

    const computePerchYs = (rect: DOMRect, maxH: number): number[] => {
      const primaryEls = Array.from(container.querySelectorAll<HTMLElement>('[data-bird-perch]'));
      if (primaryEls.length === 0) return [0];

      const rawPrimary: number[] = [];
      for (const el of primaryEls) {
        const r = el.getBoundingClientRect();
        const topY = Math.round(r.top - rect.top);
        const botY = Math.round(r.bottom - rect.top);
        if (topY >= 36 && topY <= maxH) rawPrimary.push(topY);
        if (botY >= 44 && botY <= maxH) rawPrimary.push(botY);
      }
      rawPrimary.sort((a, b) => a - b);

      const deduped: number[] = [];
      for (const y of rawPrimary) {
        if (deduped.length === 0 || y - deduped[deduped.length - 1] > 42) {
          deduped.push(y);
        }
      }

      // Fill tall spans (>240px, common on mobile) using real internal hairline dividers
      const dividerEls = Array.from(
        container.querySelectorAll<HTMLElement>('[data-bird-perch] .divide-y > *:not(:first-child)')
      );
      for (const el of dividerEls) {
        const y = Math.round(el.getBoundingClientRect().top - rect.top);
        if (y < 44 || y > maxH) continue;
        if (deduped.every((p) => Math.abs(p - y) > 72)) {
          deduped.push(y);
        }
      }

      deduped.sort((a, b) => a - b);
      return deduped.length > 0 ? deduped : [Math.min(260, maxH)];
    };

    const refreshLayoutCache = () => {
      if (pausedRef.current) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w === 0 && h === 0) return;
      const rect = container.getBoundingClientRect();
      layoutCache.w = Math.max(240, w);
      layoutCache.h = Math.max(180, h);
      layoutCache.docTop = rect.top + window.scrollY;
      layoutCache.docLeft = rect.left + window.scrollX;
      layoutCache.ys = computePerchYs(rect, Math.max(200, layoutCache.h - 36));
    };

    const getBounds = () => ({ w: layoutCache.w, h: layoutCache.h });
    const getContainerViewportTop = () => layoutCache.docTop - window.scrollY;
    const getContainerViewportLeft = () => layoutCache.docLeft - window.scrollX;
    const getPerchYs = (): number[] => layoutCache.ys;

    const getSafeMargin = (b: BirdState, w: number) =>
      Math.min(w * 0.22, Math.max(20, b.size * 0.56 + 6));

    const clampX = (b: BirdState, rawX: number, w: number) => {
      const m = getSafeMargin(b, w);
      return Math.max(m, Math.min(w - m, rawX));
    };

    const applyLetterTransform = () => {
      const el = letterRef?.current;
      if (!el) return;
      el.style.transform = `translate3d(${rescue.lx.toFixed(1)}px, ${rescue.ly.toFixed(
        1
      )}px, 0) rotate(${rescue.lrot.toFixed(1)}deg)`;
    };

    const getVisibleBand = (w: number, cTop?: number) => {
      const top = cTop ?? getContainerViewportTop();
      const vpH = vpMetrics.h;
      const topInset = w < 640 ? 58 : 34; // Clear fixed top bar on mobile/tablet
      const botInset = w < 640 ? 30 : 34;
      const viewTop = Math.max(36, -top + topInset);
      const viewBot = Math.min(layoutCache.h - 24, -top + vpH - botInset);
      return { viewTop, viewBot: Math.max(viewTop + 40, viewBot), vpH };
    };

    const pickVisiblePerchY = (
      currentY?: number,
      scrollDir: -1 | 0 | 1 = 0,
      cTop?: number
    ): number => {
      const { w } = getBounds();
      const ys = getPerchYs();
      const { viewTop, viewBot } = getVisibleBand(w, cTop);

      const inView = ys.filter((y) => y >= viewTop && y <= viewBot);
      const wideInView =
        inView.length > 0
          ? inView
          : ys.filter((y) => y >= viewTop - 32 && y <= viewBot + 32);

      let pool = wideInView.length > 0 ? wideInView : ys;

      // Bias ahead in the direction the user is scrolling so birds travel WITH them
      if (scrollDir !== 0 && pool.length > 1) {
        const span = viewBot - viewTop;
        const favored = pool.filter((y) =>
          scrollDir > 0 ? y >= viewTop + span * 0.24 : y <= viewBot - span * 0.24
        );
        if (favored.length > 0) pool = favored;
      }

      if (pool.length > 1 && currentY !== undefined) {
        const diff = pool.filter((y) => Math.abs(y - currentY) > 48);
        if (diff.length > 0) pool = diff;
      }

      if (pool.length === 0) {
        const center = (viewTop + viewBot) * 0.5;
        return ys.reduce(
          (best, y) => (Math.abs(y - center) < Math.abs(best - center) ? y : best),
          ys[0]
        );
      }

      return pool[Math.floor(Math.random() * pool.length)];
    };

    const pickSpreadRatioX = (avoidX: number | null, w: number): number => {
      const minR = w < 440 ? 0.16 : 0.14;
      const maxR = w < 440 ? 0.84 : 0.88;
      for (let tries = 0; tries < 5; tries += 1) {
        const candidate = minR + Math.random() * (maxR - minR);
        if (avoidX === null || Math.abs(candidate * w - avoidX) > (w < 440 ? 46 : 64)) {
          return candidate;
        }
      }
      return avoidX !== null && avoidX > w * 0.5 ? 0.24 : 0.76;
    };

    const launchFlight = (
      b: BirdState,
      targetY: number,
      targetRatioX: number,
      scrollBoost = 0
    ) => {
      const { w } = getBounds();
      const targetX = clampX(b, targetRatioX * w, w);
      const dx = targetX - b.x;
      b.homeY = targetY;
      b.homeRatioX = targetX / w;
      b.mode = 'flying';
      b.scrollDelay = -1;
      b.takeoffBoost = 1;
      b.landingFlare = false;
      b.flapCycle = Math.random() * 0.8;
      b.flapBurstRate = (b.id === 'small' ? 3.5 : 2.75) + Math.random() * 1.1;
      b.arcSign = Math.random() < 0.5 ? 1 : -1;
      b.wanderAmp = (w < 520 ? 22 : 34) + Math.random() * (w < 520 ? 20 : 32);
      b.squash = 0.48;

      const horizDir = Math.abs(dx) > 12 ? (dx >= 0 ? 1 : -1) : b.facing;
      b.facing = horizDir;
      b.vx = horizDir * (68 + Math.random() * 44) + b.vx * 0.25;
      b.vy = -125 - Math.random() * 55 + scrollBoost * 0.22;
      b.roamTimer = 6.5 + Math.random() * 7.5;
    };

    const syncHomes = (snap = false) => {
      const { w } = getBounds();
      const ys = getPerchYs();
      const initialY = ys[0] ?? 0;
      if (snap || (states[0].homeY === 0 && initialY > 0)) {
        states[0].homeY = initialY;
        states[1].homeY = initialY;
      }
      const hx0 = clampX(states[0], w * (w < 520 ? 0.66 : 0.74), w);
      const hx1 = clampX(states[1], hx0 + (w < 520 ? 36 : 48), w);
      if (snap) {
        states[0].x = hx0;
        states[0].y = initialY;
        states[1].x = hx1;
        states[1].y = initialY;
      }
      states[0].homeRatioX = hx0 / w;
      states[1].homeRatioX = hx1 / w;
    };

    const syncHitButton = (
      b: BirdState,
      btn: HTMLButtonElement | null,
      screenY: number,
      hoverLift: number
    ) => {
      if (!btn) return;
      const onscreen = screenY >= -b.size - 40 && screenY <= vpMetrics.h + b.size + 40;
      if (onscreen !== b.lastBtnVisible) {
        b.lastBtnVisible = onscreen;
        btn.style.pointerEvents = onscreen ? 'auto' : 'none';
      }
      if (!onscreen) return;

      const bx = b.x - b.size * 0.5;
      const by = b.y - b.size * FOOT_BASELINE_RATIO + hoverLift;
      if (
        Number.isNaN(b.lastBtnX) ||
        Math.abs(bx - b.lastBtnX) >= 0.2 ||
        Math.abs(by - b.lastBtnY) >= 0.2
      ) {
        b.lastBtnX = bx;
        b.lastBtnY = by;
        btn.style.transform = `translate3d(${bx.toFixed(1)}px, ${by.toFixed(1)}px, 0)`;
      }
    };

    const drawBirdCanvas = (
      ctx: CanvasRenderingContext2D,
      b: BirdState,
      paths: BirdPathSet,
      cLeft: number,
      cTop: number
    ) => {
      const screenX = cLeft + b.x;
      const screenY = cTop + b.y;
      if (screenY < -b.size - 40 || screenY > vpMetrics.h + b.size + 40) return;

      const halfW = b.size * 0.5;
      const footOffset = b.size * FOOT_BASELINE_RATIO;
      const groundedOnPerch = b.mode === 'perched' && Math.abs(b.y - b.homeY) < 2;
      const hoverLift = groundedOnPerch && b.hovered ? -0.8 : 0;

      const tilt =
        b.mode === 'grabbed'
          ? Math.max(-24, Math.min(24, b.vx * 0.032))
          : b.mode === 'flying'
            ? Math.max(-24, Math.min(24, b.tiltAngle))
            : b.mode === 'falling'
              ? Math.max(-26, Math.min(26, b.vx * 0.04))
              : b.mode === 'hopping'
                ? Math.max(-12, Math.min(12, b.vy * 0.04))
                : 0;

      const breathe =
        groundedOnPerch && !reducedMotion ? Math.sin(b.breathPhase * 2.1) * 0.022 : 0;

      // Ground contact shadow
      const onFloor = Math.abs(b.y - (layoutCache.h - 1)) < 4;
      if (groundedOnPerch || onFloor) {
        const distFromPerch = Math.max(0, b.homeY - b.y);
        const shadowW = b.id === 'big' ? 18 : 13;
        const shadowScaleX = Math.max(0.6, 1 - Math.min(0.4, distFromPerch * 0.01));
        ctx.save();
        ctx.globalAlpha = 0.145;
        ctx.fillStyle = colors.ink;
        ctx.translate(screenX - b.size * 0.24 + shadowW * 0.5, screenY);
        ctx.scale(shadowScaleX, 1);
        ctx.beginPath();
        ctx.ellipse(0, 0, shadowW * 0.5, 1, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      const stretch =
        b.mode === 'hopping' || b.mode === 'flying'
          ? Math.max(-0.08, Math.min(0.08, -b.vy * 0.00026))
          : 0;
      const scaleY = 1 + breathe - b.squash * 0.16 + stretch;
      const scaleX = (1 - breathe * 0.5 + b.squash * 0.12 - stretch * 0.5) * b.facing;

      const unitScale = b.size / 48;

      ctx.save();
      ctx.globalAlpha = 0.9;
      ctx.translate(screenX - halfW, screenY - footOffset + hoverLift);
      ctx.scale(unitScale, unitScale);
      // Mirror SVG's data-bird-body transform: translate(24,42) scale(sx,sy) translate(0,-18) rotate(tilt*facing) translate(-24,-24)
      ctx.translate(24, 42);
      ctx.scale(scaleX, scaleY);
      ctx.translate(0, -18);
      ctx.rotate(tilt * b.facing * DEG_TO_RAD);
      ctx.translate(-24, -24);

      // Legs
      ctx.save();
      if (b.mode === 'flying') {
        if (b.landingFlare) {
          ctx.globalAlpha = 0.9 * 0.92;
          ctx.translate(2.5, 0.5);
          ctx.translate(24, 35);
          ctx.rotate(22 * DEG_TO_RAD);
          ctx.translate(-24, -35);
        } else {
          ctx.globalAlpha = 0.9 * 0.26;
          ctx.translate(-1, -4);
          ctx.translate(24, 35);
          ctx.rotate(-26 * DEG_TO_RAD);
          ctx.translate(-24, -35);
        }
      } else if (b.mode === 'grabbed') {
        ctx.translate(0, Math.sin(b.wingPhase * 2.1) * 1.4);
      }
      ctx.strokeStyle = colors.ink;
      ctx.lineWidth = b.id === 'small' ? 2.2 : 1.9;
      ctx.lineCap = 'round';
      ctx.stroke(paths.legs);
      ctx.restore();

      // Tail with natural breath & flick wag
      const flightFan = b.mode === 'flying' ? (b.landingFlare ? -9 : -3 + b.glideAmt * 4) : 0;
      const flickDeg =
        b.tailFlick > 0
          ? Math.sin(b.tailFlick * Math.PI * 2) * 8.5
          : Math.sin(b.breathPhase * 2.1) * 1.4 + flightFan;
      ctx.save();
      ctx.translate(15, 27.5);
      ctx.rotate(flickDeg * DEG_TO_RAD);
      ctx.translate(-15, -27.5);
      ctx.fillStyle = colors.ink;
      ctx.fill(paths.tail);
      ctx.restore();

      // Body + crest + upper beak
      ctx.fillStyle = colors.ink;
      ctx.fill(paths.body);
      if (paths.crest) ctx.fill(paths.crest);
      ctx.fill(paths.beakUp);

      // Lower beak jaw
      const holdingLetter =
        b.id === 'small' && (rescue.phase === 'grab-pause' || rescue.phase === 'carry-home');
      const openAngle = holdingLetter
        ? 14
        : b.chirpLeft > 0
          ? Math.min(20, b.chirpLeft * 36)
          : 0;
      if (openAngle !== 0) {
        ctx.save();
        ctx.translate(36.4, 21.8);
        ctx.rotate(openAngle * DEG_TO_RAD);
        ctx.translate(-36.4, -21.8);
        ctx.fill(paths.beakLow);
        ctx.restore();
      } else {
        ctx.fill(paths.beakLow);
      }

      // Wing (folded vs open avian stroke)
      const airborne =
        b.mode === 'flying' || b.mode === 'grabbed' || b.mode === 'falling' || b.mode === 'hopping';
      if (airborne) {
        const strokePhase =
          b.wingPhase * (b.mode === 'grabbed' ? 2.5 : b.mode === 'flying' ? 1.85 : 1.5);
        const rawFlap = Math.sin(strokePhase) + 0.26 * Math.sin(strokePhase * 2);
        const glideAngle = -14 + Math.sin(b.breathPhase * 3.4) * 2.8;
        const flapAngle = rawFlap * (b.landingFlare ? 38 : 35) - 9;
        const wingRot =
          b.mode === 'flying'
            ? flapAngle * (1 - b.glideAmt) + glideAngle * b.glideAmt
            : flapAngle;
        ctx.save();
        ctx.translate(22, 23);
        ctx.rotate(wingRot * DEG_TO_RAD);
        ctx.translate(-22, -23);
        ctx.fillStyle = colors.ink;
        ctx.fill(paths.wingOpen);
        ctx.strokeStyle = colors.bgCanvas;
        ctx.lineWidth = 1.2;
        ctx.stroke(paths.wingOpen);
        ctx.restore();
      } else {
        ctx.save();
        ctx.globalAlpha = 0.9 * 0.22;
        ctx.fillStyle = colors.bgCanvas;
        ctx.fill(paths.wing);
        ctx.restore();
      }

      // Eye with blink & chirp widening
      const blinkScale = b.blinkLeft > 0 ? 0.14 : b.chirpLeft > 0.35 ? 1.15 : 1;
      const eyeR = b.id === 'small' ? 2.1 : 1.85;
      ctx.save();
      ctx.fillStyle = colors.bgCanvas;
      ctx.translate(32.4, 19.2);
      ctx.scale(1, blinkScale);
      ctx.beginPath();
      ctx.arc(0, 0, eyeR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Acoustic chirp marks
      if (b.chirpLeft > 0) {
        ctx.save();
        ctx.globalAlpha = 0.9 * Math.min(1, b.chirpLeft * 2.2);
        ctx.strokeStyle = colors.ink;
        ctx.lineWidth = 1.4;
        ctx.lineCap = 'round';
        ctx.translate(2 * (1 - b.chirpLeft), -3.5 * (1 - b.chirpLeft));
        ctx.stroke(paths.chirp1);
        ctx.stroke(paths.chirp2);
        ctx.restore();
      }

      ctx.restore();
    };

    const clearCanvas = () => {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };

    const renderAll = () => {
      const paths = getBirdPaths();
      const ctx = canvas.getContext('2d');
      const cLeft = getContainerViewportLeft();
      const cTop = getContainerViewportTop();

      const hoverLift0 =
        states[0].mode === 'perched' && Math.abs(states[0].y - states[0].homeY) < 2 && states[0].hovered
          ? -0.8
          : 0;
      const hoverLift1 =
        states[1].mode === 'perched' && Math.abs(states[1].y - states[1].homeY) < 2 && states[1].hovered
          ? -0.8
          : 0;

      syncHitButton(states[0], bigBtnRef.current, cTop + states[0].y, hoverLift0);
      syncHitButton(states[1], smallBtnRef.current, cTop + states[1].y, hoverLift1);

      if (ctx && paths) {
        ctx.setTransform(vpMetrics.dpr, 0, 0, vpMetrics.dpr, 0, 0);
        ctx.clearRect(0, 0, vpMetrics.w, vpMetrics.h);
        drawBirdCanvas(ctx, states[0], paths.big, cLeft, cTop);
        drawBirdCanvas(ctx, states[1], paths.small, cLeft, cTop);
      }

      applyLetterTransform();
    };

    const measureLetterHome = () => {
      const el = letterRef?.current;
      if (!el) return false;
      const cRect = container.getBoundingClientRect();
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

      const small = states[1];
      const { w } = getBounds();
      if (Math.hypot(small.x - rescue.letterHomeX, small.y - rescue.letterHomeY) > 420) {
        small.x = clampX(small, rescue.letterHomeX + 140, w);
        small.y = Math.max(rescue.sectionTopY + 18, rescue.letterHomeY - 170);
        small.facing = -1;
        small.mode = 'flying';
      }
      small.homeY = rescue.sectionTopY;
      small.roamTimer = Math.max(small.roamTimer, 12);
      ensureLoop();
    };

    refreshThemeColors();
    resizeCanvas();
    refreshLayoutCache();
    syncHomes(true);
    renderAll();

    let rafId = 0;
    let scrollRenderRafId = 0;
    let lastNow = performance.now();
    let lastIdleRenderAt = 0;
    let containerInViewport = true;

    const scrollState = {
      lastY: typeof window !== 'undefined' ? window.scrollY : 0,
      lastT: performance.now(),
      vel: 0,
      dir: 0 as -1 | 0 | 1,
      lastMoveT: 0,
      retargetAt: 0,
    };

    const hasActiveBehavior = (now: number) => {
      if (rescue.phase !== 'idle') return true;
      if (now - scrollState.lastMoveT < 220) return true;
      for (const b of states) {
        if (b.mode !== 'perched') return true;
        if (b.chirpLeft > 0 || b.squash > 0.01 || b.tailFlick > 0 || b.blinkLeft > 0 || b.hovered) {
          return true;
        }
      }
      return false;
    };

    const areBothBirdsOffscreen = () => {
      const cTop = getContainerViewportTop();
      const s0 = cTop + states[0].y;
      const s1 = cTop + states[1].y;
      const margin = 150;
      const off0 = s0 < -margin || s0 > vpMetrics.h + margin;
      const off1 = s1 < -margin || s1 > vpMetrics.h + margin;
      return off0 && off1;
    };

    const cancelAllLoops = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (scrollRenderRafId) {
        window.cancelAnimationFrame(scrollRenderRafId);
        scrollRenderRafId = 0;
      }
    };

    const ensureLoop = () => {
      if (rafId || pausedRef.current || reducedMotion || !containerInViewport || document.hidden) return;
      lastNow = performance.now();
      rafId = window.requestAnimationFrame(step);
    };

    onPauseChangeRef.current = (isPaused: boolean) => {
      if (isPaused) {
        cancelAllLoops();
        clearCanvas();
        return;
      }
      resizeCanvas();
      refreshThemeColors();
      refreshLayoutCache();
      const now = performance.now();
      scrollState.lastY = window.scrollY;
      scrollState.lastT = now;
      scrollState.vel = 0;
      scrollState.dir = 0;
      scrollState.lastMoveT = 0;

      // Gently re-settle perched birds inside visible band after returning from a subpage
      const { w } = getBounds();
      const cTop = getContainerViewportTop();
      const { viewTop, viewBot } = getVisibleBand(w, cTop);
      for (const b of states) {
        if (b.y < viewTop || b.y > viewBot) {
          const seamY = pickVisiblePerchY(b.y, 0, cTop);
          b.y = seamY;
          b.homeY = seamY;
          b.vx = 0;
          b.vy = 0;
          b.mode = 'perched';
          b.scrollDelay = -1;
        }
      }
      renderAll();
      if (!reducedMotion && containerInViewport) ensureLoop();
    };

    wakeLoopRef.current = () => {
      if (pausedRef.current || document.hidden) return;
      if (reducedMotion || !containerInViewport) {
        renderAll();
        return;
      }
      ensureLoop();
    };

    startRescueRef.current = beginRescue;

    const onScroll = () => {
      if (pausedRef.current) return;
      const now = performance.now();
      const sy = window.scrollY;
      const dy = sy - scrollState.lastY;
      const dtS = Math.max(0.012, (now - scrollState.lastT) / 1000);

      if (Math.abs(dy) >= 1) {
        const instVel = Math.max(-3200, Math.min(3200, dy / dtS));
        scrollState.vel = instVel * 0.65 + scrollState.vel * 0.35;
        scrollState.dir = dy > 0 ? 1 : -1;
        scrollState.lastMoveT = now;
      }

      scrollState.lastY = sy;
      scrollState.lastT = now;

      if (!containerInViewport || document.hidden) {
        return;
      }

      if (reducedMotion) {
        if (!scrollRenderRafId) {
          scrollRenderRafId = window.requestAnimationFrame(() => {
            scrollRenderRafId = 0;
            renderAll();
          });
        }
        return;
      }

      ensureLoop();
    };

    const onResize = () => {
      if (pausedRef.current) return;
      resizeCanvas();
      refreshLayoutCache();
      syncHomes(false);
      const { w } = getBounds();
      for (const b of states) {
        b.x = clampX(b, b.x, w);
        b.homeRatioX = clampX(b, b.homeRatioX * w, w) / w;
      }
      renderAll();
      if (!reducedMotion && containerInViewport) ensureLoop();
    };

    const onVisibility = () => {
      if (document.hidden || pausedRef.current) {
        cancelAllLoops();
      } else {
        refreshThemeColors();
        renderAll();
        if (!reducedMotion && containerInViewport) ensureLoop();
      }
    };

    const themeObs =
      typeof MutationObserver !== 'undefined'
        ? new MutationObserver(() => {
            refreshThemeColors();
            if (!pausedRef.current && containerInViewport && !document.hidden) {
              renderAll();
            }
          })
        : null;
    themeObs?.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    let roTimer = 0;
    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            if (pausedRef.current) return;
            if (roTimer) window.cancelAnimationFrame(roTimer);
            roTimer = window.requestAnimationFrame(() => {
              roTimer = 0;
              refreshLayoutCache();
            });
          })
        : null;
    ro?.observe(container);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    window.visualViewport?.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVisibility);

    const onMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
      if (reducedMotion) {
        rescue.phase = 'idle';
        rescue.lx = 0;
        rescue.ly = 0;
        rescue.lrot = -4;
        cancelAllLoops();
        renderAll();
      } else if (containerInViewport && !document.hidden) {
        ensureLoop();
      }
    };
    mq.addEventListener('change', onMotionChange);

    const obs =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            ([entry]) => {
              containerInViewport = Boolean(entry?.isIntersecting);
              if (containerInViewport && !pausedRef.current && !document.hidden) {
                refreshLayoutCache();
                renderAll();
                if (!reducedMotion) ensureLoop();
              } else if (!containerInViewport) {
                cancelAllLoops();
                clearCanvas();
              }
            },
            { rootMargin: '140px 0px' }
          )
        : null;
    obs?.observe(container);

    const onPointerMoveWindow = (e: PointerEvent) => {
      if (pausedRef.current || !containerInViewport) return;
      const cTop = getContainerViewportTop();
      const cLeft = getContainerViewportLeft();
      pointerRef.current.x = e.clientX - cLeft;
      pointerRef.current.y = e.clientY - cTop;
      if (e.pointerType === 'mouse') {
        pointerRef.current.active = true;
      }

      let moved = false;
      for (let i = 0; i < states.length; i += 1) {
        const b = states[i];
        if (b.mode !== 'grabbed') continue;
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
        const wobble = Math.sin(rescue.t * 24) * 5 * (1 + rescue.t);
        rescue.lrot = -4 - rescue.t * 36 + wobble;
        if (rescue.t >= 0.55) {
          rescue.phase = 'drop';
          rescue.t = 0;
          rescue.lvy = -30;
          rescue.bounces = 0;
        }
      } else if (rescue.phase === 'drop') {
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
            const { w } = getBounds();
            if (
              Math.hypot(
                small.x - (rescue.letterHomeX + rescue.lx),
                small.y - (rescue.letterHomeY + rescue.ly)
              ) > 360
            ) {
              small.x = clampX(small, rescue.letterHomeX + 135, w);
              small.y = Math.max(rescue.sectionTopY + 12, rescue.letterHomeY - 125);
            }
            small.mode = 'flying';
            small.landingFlare = false;
            small.glideAmt = 0;
            small.chirpLeft = 0.65;
            big.facing = rescue.letterHomeX >= big.x ? 1 : -1;
          }
        }
      } else if (rescue.phase === 'bird-to-letter') {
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
          small.tiltAngle = 0;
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
          small.tiltAngle = Math.max(-18, Math.min(18, small.vy * 0.045));
          small.facing = dx >= 0 ? 1 : -1;
        }
      } else if (rescue.phase === 'grab-pause') {
        rescue.lrot += (-50 - rescue.lrot) * Math.min(1, dt * 10);
        if (rescue.t >= 0.32) {
          rescue.phase = 'carry-home';
          rescue.t = 0;
          small.mode = 'flying';
          small.chirpLeft = 0.45;
        }
      } else if (rescue.phase === 'carry-home') {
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
          small.tiltAngle = 0;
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
          small.tiltAngle = Math.max(-16, Math.min(16, small.vy * 0.045));
          small.facing = dx >= 0 ? 1 : -1;

          rescue.lx = small.x - 10 - rescue.letterHomeX;
          rescue.ly = small.y - 10 - rescue.letterHomeY;
          rescue.lrot += (-4 - rescue.lrot) * Math.min(1, dt * 6);
        }
      } else if (rescue.phase === 'settle') {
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
        const homeX = clampX(small, rescue.letterHomeX + 36, w);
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
          small.tiltAngle = 0;
          small.mode = 'perched';
          small.facing = -1;
          small.roamTimer = 8 + Math.random() * 6;
          rescue.phase = 'idle';
          rescue.t = 0;
        } else {
          const speed = Math.min(310, 150 + dist * 1.55);
          small.vx = (dx / dist) * speed;
          small.vy = (dy / dist) * speed - Math.sin(Math.min(1, dist / 220) * Math.PI) * 44;
          small.x += small.vx * dt;
          small.y += small.vy * dt;
          small.tiltAngle = Math.max(-18, Math.min(18, small.vy * 0.045));
          small.facing = dx >= 0 ? 1 : -1;
        }
      }
    };

    const step = (now: number) => {
      rafId = 0;
      if (pausedRef.current || reducedMotion || !containerInViewport || document.hidden) return;

      const active = hasActiveBehavior(now);
      if (!active && areBothBirdsOffscreen()) {
        clearCanvas();
        return;
      }

      const rawDt = (now - lastNow) / 1000;
      // Throttle pure idle breathing while stationary & onscreen to save battery
      if (!active && now - lastIdleRenderAt < IDLE_FRAME_INTERVAL_MS) {
        rafId = window.requestAnimationFrame(step);
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, rawDt));
      const nowSec = now * 0.001;
      lastNow = now;
      lastIdleRenderAt = now;

      const { w, h } = getBounds();
      const floorY = h - 1;
      const cTop = getContainerViewportTop();
      const { viewTop, viewBot, vpH } = getVisibleBand(w, cTop);

      scrollState.vel *= Math.pow(0.04, dt);
      const isScrolling = now - scrollState.lastMoveT < 180;

      stepRescue(dt);

      for (let i = 0; i < states.length; i += 1) {
        const b = states[i];
        const homeX = clampX(b, b.homeRatioX * w, w);
        const mate = states[i === 0 ? 1 : 0];
        const smallBusyWithRescue = i === 1 && rescue.phase !== 'idle';
        const safeM = getSafeMargin(b, w);

        b.breathPhase += dt;
        if (b.takeoffBoost > 0) b.takeoffBoost = Math.max(0, b.takeoffBoost - dt * 1.8);

        const wingRate =
          b.mode === 'grabbed'
            ? 15
            : b.mode === 'flying'
              ? b.landingFlare
                ? 14.5
                : (b.id === 'small' ? 13.8 : 11.4) * (1 - b.glideAmt * 0.72)
              : b.mode === 'hopping'
                ? 10.2
                : 3.0;
        b.wingPhase += dt * wingRate;

        if (b.chirpLeft > 0) b.chirpLeft = Math.max(0, b.chirpLeft - dt);
        if (b.squash > 0) b.squash = Math.max(0, b.squash - dt * 5.2);
        if (b.tailFlick > 0) {
          b.tailFlick = Math.max(0, b.tailFlick - dt * 2.8);
        } else if (b.mode === 'perched') {
          b.tailTimer -= dt;
          if (b.tailTimer <= 0) {
            b.tailFlick = 1;
            b.tailTimer = 2.4 + Math.random() * 4.2;
          }
        }

        if (b.blinkLeft > 0) {
          b.blinkLeft -= dt;
        } else {
          b.blinkTimer -= dt;
          if (b.blinkTimer <= 0) {
            b.blinkLeft = 0.12;
            b.blinkTimer = 2.2 + Math.random() * 4.4;
          }
        }

        if (smallBusyWithRescue) continue;

        if (b.mode === 'perched') {
          const outOfBand = b.y < viewTop + 10 || b.y > viewBot - 14;
          const trailingBehind =
            isScrolling &&
            Math.abs(scrollState.vel) > 85 &&
            ((scrollState.dir > 0 && b.y < viewTop + vpH * 0.24) ||
              (scrollState.dir < 0 && b.y > viewBot - vpH * 0.24));

          if (outOfBand || trailingBehind) {
            if (b.scrollDelay < 0) {
              b.scrollDelay = i === 0 ? 0.02 + Math.random() * 0.09 : 0.14 + Math.random() * 0.18;
            }
            b.scrollDelay -= dt;
            if (b.scrollDelay <= 0) {
              if (b.y < viewTop - vpH * 0.7) {
                b.y = viewTop - 26;
                b.x = clampX(b, Math.random() * w, w);
              } else if (b.y > viewBot + vpH * 0.7) {
                b.y = viewBot + 24;
                b.x = clampX(b, Math.random() * w, w);
              }
              const targetY = pickVisiblePerchY(b.y, scrollState.dir, cTop);
              const mateTargetX = mate.mode === 'flying' ? mate.homeRatioX * w : mate.x;
              const ratioX = pickSpreadRatioX(mateTargetX, w);
              launchFlight(b, targetY, ratioX, scrollState.vel);
              continue;
            }
          } else {
            b.scrollDelay = -1;
          }
        } else if (b.mode === 'flying') {
          const targetOutOfView = b.homeY < viewTop - 22 || b.homeY > viewBot + 22;
          if (targetOutOfView && now - scrollState.retargetAt > 110) {
            scrollState.retargetAt = now;
            if (b.y < viewTop - vpH * 0.85) {
              b.y = viewTop - 22;
            } else if (b.y > viewBot + vpH * 0.85) {
              b.y = viewBot + 22;
            }
            b.homeY = pickVisiblePerchY(b.y, scrollState.dir, cTop);
            const mateTargetX = mate.homeRatioX * w;
            b.homeRatioX = pickSpreadRatioX(mateTargetX, w);
          }
        }

        if (b.mode === 'perched') {
          if (Math.abs(b.y - b.homeY) > 10) {
            b.returnTimer -= dt;
            if (b.returnTimer <= 0) {
              const targetY =
                b.homeY >= viewTop - 20 && b.homeY <= viewBot + 20
                  ? b.homeY
                  : pickVisiblePerchY(b.y, scrollState.dir, cTop);
              launchFlight(b, targetY, b.homeRatioX);
              continue;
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
              b.roamTimer = 7.5 + Math.random() * 8.5;
              const nextY = pickVisiblePerchY(b.homeY, 0, cTop);
              const nextRatio = pickSpreadRatioX(mate.x, w);
              if (Math.abs(nextY - b.homeY) > 40 || Math.abs(nextRatio * w - b.x) > 85) {
                launchFlight(b, nextY, nextRatio);
                if (mate.mode === 'perched' && Math.random() > 0.35) {
                  mate.homeY = nextY;
                  mate.homeRatioX = pickSpreadRatioX(nextRatio * w, w);
                  mate.roamTimer = Math.min(mate.roamTimer, 0.9 + Math.random() * 1.1);
                }
                continue;
              }
            }

            b.hopTimer -= dt;
            if (b.hopTimer <= 0) {
              b.hopTimer = 3.8 + Math.random() * 5.2;
              const offset = (Math.random() - 0.5) * (w < 520 ? 34 : 52);
              let targetX = clampX(b, homeX + offset, w);
              if (Math.abs(targetX - mate.x) < 28) {
                targetX = clampX(b, targetX + (targetX >= mate.x ? 26 : -26), w);
              }
              b.vx = (targetX - b.x) * 2.1;
              b.vy = -115 - Math.random() * 25;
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
              b.returnTimer = 1.6 + i * 0.5;
            }
          }
          if (b.x < safeM) {
            b.x = safeM;
            b.vx = Math.abs(b.vx) * 0.5;
          } else if (b.x > w - safeM) {
            b.x = w - safeM;
            b.vx = -Math.abs(b.vx) * 0.5;
          }
        } else if (b.mode === 'falling') {
          b.vy += 960 * dt;
          b.vx *= Math.pow(0.75, dt);
          b.x += b.vx * dt;
          b.y += b.vy * dt;

          if (b.x < safeM) {
            b.x = safeM;
            b.vx = Math.abs(b.vx) * 0.62;
            b.facing = 1;
          } else if (b.x > w - safeM) {
            b.x = w - safeM;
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
              b.returnTimer = 1.8 + i * 0.55;
            }
          } else if (b.y < viewTop - 60) {
            b.y = viewTop - 60;
            b.vy = Math.abs(b.vy) * 0.35;
          }
        } else if (b.mode === 'flying') {
          const targetX = clampX(b, homeX, w);
          const dx = targetX - b.x;
          const dy = b.homeY - b.y;
          const dist = Math.hypot(dx, dy);
          const speedNow = Math.hypot(b.vx, b.vy);

          if (dist < 4.5 || (dist < 10 && speedNow < 145)) {
            b.x = targetX;
            b.y = b.homeY;
            b.vx = 0;
            b.vy = 0;
            b.tiltAngle = 0;
            b.glideAmt = 0;
            b.landingFlare = false;
            b.squash = 0.78;
            b.tailFlick = 0.9;
            b.mode = 'perched';
          } else {
            const nx = dx / dist;
            const ny = dy / dist;

            b.landingFlare = dist < 76;

            b.flapCycle += dt * b.flapBurstRate;
            const climbing = dy < -28 || b.takeoffBoost > 0.25 || b.landingFlare;
            const glideWindow = Math.sin(b.flapCycle) < -0.22;
            const targetGlide = !climbing && dist > 65 && glideWindow ? 1 : 0;
            b.glideAmt += (targetGlide - b.glideAmt) * Math.min(1, dt * 8.5);

            const cruiseCap =
              Math.min(w < 520 ? 320 : 410, 145 + dist * 1.15) + (isScrolling ? 85 : 0);
            const approachCap = Math.max(85, dist * 3.1);
            const desiredSpeed = Math.min(cruiseCap, approachCap);

            const px = -ny;
            const py = nx;
            const arcEnv = Math.sin(Math.min(1, dist / 260) * Math.PI);
            const turbFade = Math.min(1, Math.max(0, (dist - 22) / 95));
            const windX =
              (Math.sin(nowSec * 2.15 + b.noiseSeed) * 34 +
                Math.sin(nowSec * 3.85 + b.noiseSeed * 1.7) * 18) *
              turbFade;
            const windY =
              (Math.cos(nowSec * 1.85 + b.noiseSeed * 1.3) * 28 +
                Math.cos(nowSec * 3.4 + b.noiseSeed * 2.1) * 16) *
              turbFade;

            const archLift = -arcEnv * (b.id === 'small' ? 54 : 46);
            const gravityDrop = b.glideAmt * 145;
            const wingbeatLift = -(1 - b.glideAmt) * (36 + Math.sin(b.wingPhase) * 62) * turbFade;

            const desVx =
              nx * desiredSpeed + px * b.arcSign * b.wanderAmp * arcEnv * turbFade + windX;
            const desVy =
              ny * desiredSpeed +
              py * b.arcSign * b.wanderAmp * 0.45 * arcEnv * turbFade +
              archLift +
              windY;

            const steerRate = b.id === 'small' ? 6.4 : 5.1;
            const drag = b.landingFlare ? 3.8 : 1.9;
            b.vx += ((desVx - b.vx) * steerRate - b.vx * drag * 0.14) * dt;
            b.vy += ((desVy - b.vy) * steerRate + gravityDrop + wingbeatLift - b.vy * drag * 0.14) * dt;

            if (b.x < safeM + 6 && b.vx < 0) b.vx += 420 * dt;
            if (b.x > w - safeM - 6 && b.vx > 0) b.vx -= 420 * dt;

            b.x += b.vx * dt;
            b.y += b.vy * dt;

            if (b.x < safeM) {
              b.x = safeM;
              b.vx = Math.abs(b.vx) * 0.45;
            } else if (b.x > w - safeM) {
              b.x = w - safeM;
              b.vx = -Math.abs(b.vx) * 0.45;
            }

            const rawPitch =
              Math.atan2(b.vy, Math.max(85, Math.abs(b.vx))) * (180 / Math.PI) * 0.58 +
              (b.landingFlare ? -7 : 0);
            b.tiltAngle += (rawPitch - b.tiltAngle) * Math.min(1, dt * 11);

            if (Math.abs(b.vx) > 26) {
              b.facing = b.vx >= 0 ? 1 : -1;
            }
          }
        }
      }

      renderAll();
      rafId = window.requestAnimationFrame(step);
    };

    if (!reducedMotion && !pausedRef.current && !document.hidden) {
      ensureLoop();
    }

    return () => {
      onPauseChangeRef.current = null;
      wakeLoopRef.current = null;
      startRescueRef.current = null;
      cancelAllLoops();
      if (roTimer) window.cancelAnimationFrame(roTimer);
      ro?.disconnect();
      obs?.disconnect();
      themeObs?.disconnect();
      mq.removeEventListener('change', onMotionChange);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      window.visualViewport?.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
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

  return (
    <div
      className="pointer-events-none absolute inset-0 z-20 overflow-visible select-none"
      data-no-perch=""
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-20"
      />

      <button
        ref={bigBtnRef}
        type="button"
        data-cursor="Pick up the bird"
        aria-label="Bird. Drag to pick up and throw, Enter to poke, arrow keys to move."
        onPointerEnter={(e) => {
          if (e.pointerType === 'mouse') {
            statesRef.current[0].hovered = true;
            wakeLoopRef.current?.();
          }
        }}
        onPointerLeave={() => {
          statesRef.current[0].hovered = false;
        }}
        onPointerDown={(e) => handleBirdPointerDown(0, e)}
        onKeyDown={(e) => handleBirdKeyDown(0, e)}
        className="pointer-events-auto absolute left-0 top-0 touch-none cursor-grab rounded-[10px] bg-transparent p-0 outline-none active:cursor-grabbing focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        style={{ width: 38, height: 38 }}
      >
        <span aria-hidden="true" className="absolute -inset-1.5 rounded-full" />
      </button>

      <button
        ref={smallBtnRef}
        type="button"
        data-cursor="Pick up the small one"
        aria-label="Small bird. Drag to pick up and throw, Enter to poke, arrow keys to move."
        onPointerEnter={(e) => {
          if (e.pointerType === 'mouse') {
            statesRef.current[1].hovered = true;
            wakeLoopRef.current?.();
          }
        }}
        onPointerLeave={() => {
          statesRef.current[1].hovered = false;
        }}
        onPointerDown={(e) => handleBirdPointerDown(1, e)}
        onKeyDown={(e) => handleBirdKeyDown(1, e)}
        className="pointer-events-auto absolute left-0 top-0 touch-none cursor-grab rounded-[10px] bg-transparent p-0 outline-none active:cursor-grabbing focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        style={{ width: 27, height: 27 }}
      >
        <span aria-hidden="true" className="absolute -inset-2.5 rounded-full" />
      </button>
    </div>
  );
};
