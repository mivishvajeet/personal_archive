import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, Play, X } from 'lucide-react';

interface DotPillNotchProps {
  isOpen: boolean;
  soundEnabled: boolean;
  onToggleOpen: () => void;
  onClose: () => void;
  onToggleSound: () => void;
}

type SceneId = 'horse' | 'sailboat' | 'rocket' | 'fireworks';
type TimeBand = 'dawn' | 'day' | 'dusk' | 'night';
type GamePhase = 'VIEW' | 'READY' | 'PLAYING' | 'LOST';

const SCENES: SceneId[] = ['horse', 'sailboat', 'rocket', 'fireworks'];
const SCENE_LABELS: Record<SceneId, string> = {
  horse: 'Horse',
  sailboat: 'Sailboat',
  rocket: 'Rocket',
  fireworks: 'Fireworks',
};
const SCENE_PROMPTS: Record<SceneId, string> = {
  horse: 'TAP TO JUMP',
  sailboat: 'TAP TO LEAP',
  rocket: 'HOLD TO THRUST',
  fireworks: 'TAP THE SKY',
};
const SCENE_LOST_LABEL: Record<SceneId, string> = {
  horse: 'TRIPPED',
  sailboat: 'ADRIFT',
  rocket: 'GRAZED',
  fireworks: 'FINALE',
};

// Refined vibrant OLED dot-matrix palette — crisp contrast on obsidian
const PALETTE = [
  '#f8f8f5', // 0: crisp ivory
  '#ffc845', // 1: solar gold
  '#ff7a52', // 2: vibrant coral
  '#f5e8c2', // 3: warm moon cream
  '#93d5ff', // 4: sky cyan mist
  '#6ee7b7', // 5: mint emerald meadow
  '#94a3c4', // 6: twilight slate
  '#ff9f43', // 7: bright amber flame
  '#ff4d6d', // 8: playful rose accent / lost
];

const SCENE_ACCENTS: Record<SceneId, { dot: string; ring: string }> = {
  horse: { dot: '#ffc845', ring: 'rgba(255, 200, 69, 0.38)' },
  sailboat: { dot: '#38bdf8', ring: 'rgba(56, 189, 248, 0.38)' },
  rocket: { dot: '#ff7a52', ring: 'rgba(255, 122, 82, 0.42)' },
  fireworks: { dot: '#c084fc', ring: 'rgba(192, 132, 252, 0.42)' },
};

const TAU = Math.PI * 2;
const hash = (a: number, b = 0) => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

interface DotBuffer {
  cols: number;
  rows: number;
  lum: Float32Array;
  col: Uint8Array;
}

function makeBuffer(cols: number, rows: number): DotBuffer {
  return {
    cols,
    rows,
    lum: new Float32Array(cols * rows),
    col: new Uint8Array(cols * rows),
  };
}

function clearBuffer(buf: DotBuffer): void {
  buf.lum.fill(0);
  buf.col.fill(0);
}

function plot(buf: DotBuffer, x: number, y: number, lum: number, col = 0): void {
  const ix = Math.round(x);
  const iy = Math.round(y);
  if (ix < 0 || iy < 0 || ix >= buf.cols || iy >= buf.rows || lum <= 0) return;
  const idx = iy * buf.cols + ix;
  const clamped = lum > 1 ? 1 : lum;
  if (clamped >= buf.lum[idx]) {
    buf.lum[idx] = clamped;
    buf.col[idx] = col;
  }
}

function disc(buf: DotBuffer, cx: number, cy: number, r: number, lum: number, col = 0): void {
  const r2 = r * r + 0.25;
  for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
    for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) {
        plot(buf, x, y, lum, col);
      }
    }
  }
}

function eraseDisc(buf: DotBuffer, cx: number, cy: number, r: number): void {
  const r2 = r * r + 0.25;
  for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
    for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
      if (x < 0 || y < 0 || x >= buf.cols || y >= buf.rows) continue;
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) {
        const idx = y * buf.cols + x;
        buf.lum[idx] = 0;
      }
    }
  }
}

function segment(
  buf: DotBuffer,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  lum: number,
  col = 0
): void {
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= steps; i++) {
    const f = i / steps;
    plot(buf, x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, lum, col);
  }
}

function fillCapsule(
  buf: DotBuffer,
  ax: number,
  ay: number,
  bx: number,
  by: number,
  ra: number,
  rb: number,
  lum: number,
  col = 0
): void {
  const vx = bx - ax;
  const vy = by - ay;
  const len2 = vx * vx + vy * vy || 0.0001;
  const pad = Math.max(ra, rb) + 0.5;
  const x0 = Math.max(0, Math.floor(Math.min(ax, bx) - pad));
  const x1 = Math.min(buf.cols - 1, Math.ceil(Math.max(ax, bx) + pad));
  const y0 = Math.max(0, Math.floor(Math.min(ay, by) - pad));
  const y1 = Math.min(buf.rows - 1, Math.ceil(Math.max(ay, by) + pad));
  const { cols } = buf;
  const cl = lum > 1 ? 1 : lum;

  for (let y = y0; y <= y1; y++) {
    const row = y * cols;
    const py = y - ay;
    for (let x = x0; x <= x1; x++) {
      const px = x - ax;
      const t = clamp((px * vx + py * vy) / len2, 0, 1);
      const dx = px - vx * t;
      const dy = py - vy * t;
      const r = ra + (rb - ra) * t;
      if (dx * dx + dy * dy <= r * r + 0.22) {
        const idx = row + x;
        if (cl >= buf.lum[idx]) {
          buf.lum[idx] = cl;
          buf.col[idx] = col;
        }
      }
    }
  }
}

const drawCapsule = fillCapsule;

const ALPHA_LEVELS = 5;
const ALPHA_VALUES = [0.22, 0.4, 0.58, 0.78, 0.98];
const TOTAL_BUCKETS = PALETTE.length * ALPHA_LEVELS;

function makeBatchedRenderer(cols: number, rows: number, dotX: Float32Array, dotY: Float32Array, dotR: number) {
  const buckets: number[][] = Array.from({ length: TOTAL_BUCKETS }, () => []);
  return (ctx: CanvasRenderingContext2D, buf: DotBuffer) => {
    for (let b = 0; b < TOTAL_BUCKETS; b++) buckets[b].length = 0;
    const len = cols * rows;
    const lumArr = buf.lum;
    const colArr = buf.col;
    for (let i = 0; i < len; i++) {
      const l = lumArr[i];
      if (l <= 0.04) continue;
      let lv = (l * ALPHA_LEVELS) | 0;
      if (lv >= ALPHA_LEVELS) lv = ALPHA_LEVELS - 1;
      buckets[colArr[i] * ALPHA_LEVELS + lv].push(i);
    }

    for (let b = 0; b < TOTAL_BUCKETS; b++) {
      const list = buckets[b];
      if (list.length === 0) continue;
      const cIdx = (b / ALPHA_LEVELS) | 0;
      const lv = b % ALPHA_LEVELS;
      ctx.fillStyle = PALETTE[cIdx];
      ctx.globalAlpha = ALPHA_VALUES[lv];
      ctx.beginPath();
      for (let k = 0; k < list.length; k++) {
        const idx = list[k];
        const cx = dotX[idx % cols];
        const cy = dotY[(idx / cols) | 0];
        ctx.moveTo(cx + dotR, cy);
        ctx.arc(cx, cy, dotR, 0, TAU);
      }
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  };
}

function getTimeBandAndClock(): {
  band: TimeBand;
  timeStr: string;
  hourDeg: number;
  minDeg: number;
} {
  try {
    const now = new Date();
    const parts = new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).formatToParts(now);

    const h24Parts = new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      hour12: false,
    }).format(now);
    const h24 = parseInt(h24Parts, 10) || 12;
    const minute = parseInt(parts.find((p) => p.type === 'minute')?.value || '0', 10);
    const hour12 = parseInt(parts.find((p) => p.type === 'hour')?.value || '12', 10);
    const period = (parts.find((p) => p.type === 'dayPeriod')?.value || '').toLowerCase();

    let band: TimeBand = 'night';
    if (h24 >= 5 && h24 < 8) band = 'dawn';
    else if (h24 >= 8 && h24 < 17) band = 'day';
    else if (h24 >= 17 && h24 < 20) band = 'dusk';

    return {
      band,
      timeStr: `${hour12}:${String(minute).padStart(2, '0')} ${period}`,
      hourDeg: ((hour12 % 12) + minute / 60) * 30,
      minDeg: minute * 6,
    };
  } catch {
    return { band: 'night', timeStr: 'ist', hourDeg: 300, minDeg: 60 };
  }
}

let sharedNotchAudioCtx: AudioContext | null = null;

function playCue(
  enabled: boolean,
  kind: 'tap' | 'whoosh' | 'land' | 'score' | 'burst' | 'hit'
): void {
  if (!enabled || typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!sharedNotchAudioCtx) sharedNotchAudioCtx = new AudioCtx();
    const ctx = sharedNotchAudioCtx;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (kind === 'tap') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.04);
      gain.gain.setValueAtTime(0.032, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
      osc.start(now);
      osc.stop(now + 0.05);
    } else if (kind === 'whoosh') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(540, now + 0.085);
      gain.gain.setValueAtTime(0.032, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);
      osc.start(now);
      osc.stop(now + 0.1);
    } else if (kind === 'land') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(75, now + 0.05);
      gain.gain.setValueAtTime(0.028, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
      osc.start(now);
      osc.stop(now + 0.06);
    } else if (kind === 'score') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(640, now);
      osc.frequency.exponentialRampToValueAtTime(920, now + 0.08);
      gain.gain.setValueAtTime(0.028, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
      osc.start(now);
      osc.stop(now + 0.095);
    } else if (kind === 'burst') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(840, now + 0.11);
      gain.gain.setValueAtTime(0.028, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
      osc.start(now);
      osc.stop(now + 0.14);
    } else {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(175, now);
      osc.frequency.exponentialRampToValueAtTime(64, now + 0.19);
      gain.gain.setValueAtTime(0.036, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.21);
      osc.start(now);
      osc.stop(now + 0.22);
    }

    osc.connect(gain);
    gain.connect(ctx.destination);
  } catch {
    // Ignore audio restrictions
  }
}

function drawSky(
  buf: DotBuffer,
  t: number,
  band: TimeBand,
  horizonY: number,
  compact: boolean,
  starCount: number
): void {
  const { cols, rows } = buf;
  const starScale = band === 'night' ? 1 : band === 'day' ? 0 : 0.42;

  if (starScale > 0) {
    for (let i = 0; i < starCount; i++) {
      const sx = ((hash(i, 1.3) * cols - t * (0.25 + hash(i, 7) * 0.45)) % cols + cols) % cols;
      const sy = hash(i, 5.1) * (horizonY - 2);
      const twinkle = 0.28 + 0.52 * (0.5 + 0.5 * Math.sin(t * (0.9 + hash(i, 3) * 1.9) + i * 2.1));
      plot(buf, sx, sy, twinkle * starScale, i % 5 === 0 ? 3 : 0);
    }
  }

  const orbR = compact ? 1.3 : 2.6;
  if (band === 'night') {
    const mx = cols * 0.84;
    const my = rows * 0.22 + (compact ? 0.5 : 1);
    disc(buf, mx, my, orbR + (compact ? 0.8 : 1.6), 0.11, 3);
    disc(buf, mx, my, orbR, 0.88, 3);
    // Subtle crescent shadow carve
    eraseDisc(buf, mx - orbR * 0.52, my - orbR * 0.34, orbR * 0.72);
  } else if (band === 'day') {
    const sx = cols * 0.8;
    const sy = rows * 0.24;
    disc(buf, sx, sy, orbR, 0.96, 1);
    if (!compact) {
      for (let i = 0; i < 8; i++) {
        const ang = (i * TAU) / 8 + t * 0.18;
        plot(buf, sx + Math.cos(ang) * (orbR + 1.8), sy + Math.sin(ang) * (orbR + 1.8), 0.45, 1);
      }
    }
  } else {
    const sx = cols * (band === 'dawn' ? 0.26 : 0.74);
    disc(buf, sx, horizonY - 1, orbR * 1.1, 0.9, band === 'dawn' ? 1 : 2);
    for (let x = 0; x < cols; x += compact ? 2 : 1) {
      for (let k = 0; k < (compact ? 2 : 4); k++) {
        if ((x + k) % 2 === 0) {
          plot(buf, x, horizonY - k, 0.18 * (1 - k / (compact ? 2 : 4)), 2);
        }
      }
    }
  }

  // Soft drifting clouds during day / dusk / dawn
  if (band !== 'night' && !compact) {
    for (let c = 0; c < 3; c++) {
      const span = cols + 36;
      const cx = ((hash(c, 21) * span - t * (1.1 + c * 0.4)) % span + span) % span - 18;
      const cy = rows * (0.19 + c * 0.12);
      const cw = 5 + c;
      for (let dx = -cw; dx <= cw; dx++) {
        const h = Math.round(0.7 + 1.4 * Math.sqrt(Math.max(0, 1 - (dx / cw) ** 2)));
        for (let dy = 0; dy < h; dy++) {
          plot(buf, cx + dx, cy - dy, band === 'day' ? 0.38 : 0.22, 4);
        }
      }
    }
  }
}

/** Refined Galloping Horse Dot-Matrix Diorama */
function renderHorseScene(
  buf: DotBuffer,
  t: number,
  band: TimeBand,
  compact: boolean,
  scrollDist: number,
  jumpY: number,
  gaitPhase: number,
  obstacles: { x: number; h: number }[],
  dust: { x: number; y: number; life: number }[],
  tripped: boolean
): void {
  const { cols, rows } = buf;
  const ground = rows - (compact ? 2.5 : 4.5);
  drawSky(buf, t, band, ground - (compact ? 3 : 9), compact, compact ? 10 : 22);

  // Layered distant mountain silhouette + soft ridge line
  for (let x = 0; x < cols; x++) {
    const farH =
      Math.sin((x + scrollDist * 0.08) * (compact ? 0.12 : 0.065)) * (compact ? 0.9 : 3.2) +
      Math.cos((x + scrollDist * 0.08) * (compact ? 0.23 : 0.14)) * (compact ? 0.35 : 1.2);
    const farY = Math.floor(ground - (compact ? 2.6 : 9.4) + farH);
    plot(buf, x, farY, 0.22, 6);
    if (!compact) {
      for (let y = farY + 1; y < ground - 2; y++) {
        if (((x + y) & 1) === 0) plot(buf, x, y, 0.08, 6);
      }
      const midH = Math.sin((x + scrollDist * 0.19) * 0.095 + 1.4) * 2.1;
      const midY = Math.floor(ground - 5.2 + midH);
      plot(buf, x, midY, 0.26, 6);
    }
  }

  // Passing pine trees & meadow shrubs
  const treeCount = compact ? 4 : 8;
  const span = cols + 20;
  for (let i = 0; i < treeCount; i++) {
    const tx = ((i * (span / treeCount) + hash(i, 4) * 5 - scrollDist * 0.44) % span + span) % span - 10;
    const isPine = hash(i, 9) > 0.28;
    if (compact) {
      plot(buf, tx, ground - 1, 0.44, 5);
      plot(buf, tx, ground - 2, 0.36, 5);
    } else if (isPine) {
      const tall = hash(i, 2) > 0.5 ? 1 : 0;
      plot(buf, tx, ground - 1, 0.32, 6);
      segment(buf, tx - 2, ground - 2, tx + 2, ground - 2, 0.42, 5);
      segment(buf, tx - 1.5, ground - 3, tx + 1.5, ground - 3, 0.48, 5);
      segment(buf, tx - 1, ground - 4, tx + 1, ground - 4, 0.52, 5);
      plot(buf, tx, ground - 5 - tall * 0.4, 0.56, 5);
      if (tall) plot(buf, tx, ground - 6, 0.5, 5);
    } else {
      plot(buf, tx, ground - 1, 0.32, 6);
      disc(buf, tx, ground - 3.6, 1.85, 0.42, 5);
    }
  }

  // Crisp meadow ground + scrolling turf blades
  for (let x = 0; x < cols; x++) {
    plot(buf, x, ground, 0.62, 5);
    if (!compact) {
      const idx = x + Math.floor(scrollDist);
      if ((idx & 3) === 0) plot(buf, x, ground + 1, 0.24, 5);
      if (hash(idx, 17) > 0.88) plot(buf, x, ground - 1, 0.3, 5);
    }
  }

  // Ground shadow directly beneath the horse (shrinks & softens on jump)
  const hx = compact ? cols * 0.42 : cols * 0.25;
  if (!compact) {
    const shFactor = clamp(1 - jumpY * 0.065, 0.25, 1);
    const shHalf = 7.5 * shFactor;
    for (let sx = -shHalf; sx <= shHalf; sx += 1) {
      const edge = 1 - Math.abs(sx) / (shHalf + 0.5);
      plot(buf, hx + sx, ground + 0.6, 0.22 * shFactor * edge, 0);
    }
  }

  // Hoof dust puffs trailing behind the horse
  if (!compact) {
    for (let i = 0; i < dust.length; i++) {
      const p = dust[i];
      if (p.life > 0) plot(buf, p.x, p.y, p.life * 0.55, 3);
    }
  }

  // Crisp double-rail steeplechase hurdles during gameplay
  for (let i = 0; i < obstacles.length; i++) {
    const ob = obstacles[i];
    const ox = ob.x;
    for (let y = 0; y < ob.h; y++) {
      plot(buf, ox, ground - y, 0.94, 2);
      if (!compact) plot(buf, ox + 1.4, ground - y, 0.72, 7);
    }
    if (!compact) {
      segment(buf, ox - 1.0, ground - ob.h, ox + 2.4, ground - ob.h, 0.98, 1);
      segment(buf, ox - 0.6, ground - ob.h * 0.52, ox + 2.0, ground - ob.h * 0.52, 0.78, 0);
    }
  }

  // Sleek articulated galloping horse silhouette
  const airborne = jumpY > 0.6;
  const bounce = airborne ? 0 : Math.abs(Math.sin(gaitPhase)) * (compact ? 0.42 : 1.08);
  const s = compact ? 0.44 : 1.04;
  const hy = ground - (compact ? 3.2 : 7.5) - jumpY - bounce;
  const pitch = airborne ? clamp(-0.24 + jumpY * 0.013, -0.2, 0.28) : Math.sin(gaitPhase) * 0.055;
  const ink = tripped ? 8 : 0;

  // Muscular torso (rounded hindquarters -> lean barrel -> deep chest)
  fillCapsule(buf, hx - 5.4 * s, hy - 0.3 * s + pitch * 2.1, hx - 0.1 * s, hy + 0.35 * s, 2.45 * s, 1.85 * s, 0.98, ink);
  fillCapsule(buf, hx - 0.1 * s, hy + 0.35 * s, hx + 5.0 * s, hy - 0.75 * s - pitch * 2.1, 1.85 * s, 2.45 * s, 0.98, ink);

  // Gracefully arched tapered neck + sculpted head & muzzle
  const neckTopX = hx + 7.9 * s;
  const neckTopY = hy - 6.0 * s - pitch * 3.1;
  fillCapsule(buf, hx + 4.4 * s, hy - 1.6 * s, neckTopX, neckTopY, 1.92 * s, 1.12 * s, 0.98, ink);
  fillCapsule(buf, neckTopX - 0.2 * s, neckTopY - 0.15 * s, neckTopX + 3.6 * s, neckTopY + 1.85 * s, 1.18 * s, 0.56 * s, 0.98, ink);

  if (!compact) {
    // Perked twin ears + crisp lower jaw curve + subtle cheek sheen
    plot(buf, neckTopX - 0.5 * s, neckTopY - 2.0 * s, 0.98, ink);
    plot(buf, neckTopX + 0.7 * s, neckTopY - 1.75 * s, 0.88, ink);
    plot(buf, neckTopX + 0.9 * s, neckTopY + 1.1 * s, 0.85, ink);
    // Flowing layered mane rippling behind the arched neck
    for (let m = 0; m < 6; m++) {
      const f = m / 5;
      const mx = hx + 3.0 * s + f * 4.2 * s - (airborne ? 1.2 : 0.45);
      const my = hy - 2.4 * s - f * 3.6 * s + Math.sin(gaitPhase * 1.45 + m * 0.85) * 0.55;
      plot(buf, mx, my, 0.68, 4);
      if (m < 4) plot(buf, mx - 0.9, my + 0.4, 0.42, 4);
    }
  }

  // Thick dynamic sweeping tail with billowing tip
  const tw = Math.sin(gaitPhase * 1.18) * 1.55 * s;
  segment(buf, hx - 5.9 * s, hy - 0.85 * s, hx - 10.6 * s, hy + 0.35 * s + tw, 0.92, ink);
  if (!compact) {
    segment(buf, hx - 6.1 * s, hy - 0.2 * s, hx - 11.4 * s, hy + 1.2 * s + tw * 0.85, 0.66, 4);
    segment(buf, hx - 9.8 * s, hy + 0.25 * s + tw * 0.7, hx - 13.5 * s, hy + 2.1 * s + tw * 1.1, 0.56, 4);
  }

  // Articulated 4-beat gallop legs (stretched aerodynamically over hurdles)
  const leg = (ox: number, phase: number, isFront: boolean, lum: number) => {
    const hipX = hx + ox * s;
    const hipY = hy + 0.95 * s;
    let kneeX: number;
    let kneeY: number;
    let hoofX: number;
    let hoofY: number;

    if (airborne) {
      const reach = isFront ? 4.6 * s : -5.0 * s;
      kneeX = hipX + reach * 0.72;
      kneeY = hipY + (isFront ? 2.2 * s : 2.9 * s);
      hoofX = kneeX + (isFront ? 2.1 * s : -2.7 * s);
      hoofY = kneeY + (isFront ? 1.8 * s : 2.2 * s);
    } else {
      const wave = Math.sin(gaitPhase + phase);
      const lift = Math.max(0, Math.cos(gaitPhase + phase));
      kneeX = hipX + wave * (isFront ? 3.7 : 3.2) * s;
      kneeY = hipY + 3.1 * s - lift * 0.95 * s;
      hoofX = kneeX + Math.sin(gaitPhase + phase - (isFront ? 0.55 : 0.95)) * 2.6 * s;
      hoofY = hipY + 6.4 * s - lift * 2.3 * s;
    }
    segment(buf, hipX, hipY, kneeX, kneeY, lum, ink);
    segment(buf, kneeX, kneeY, hoofX, hoofY, lum, ink);
    if (!compact) plot(buf, hoofX, hoofY, Math.min(1, lum + 0.1), ink);
  };

  leg(-4.2, 0.65, false, 0.54);
  leg(3.4, Math.PI + 0.75, true, 0.54);
  leg(-5.0, 0.0, false, 0.98);
  leg(4.4, Math.PI + 0.05, true, 0.98);
}

/** Swaying Sailboat Dot-Matrix Diorama */
function renderSailboatScene(
  buf: DotBuffer,
  t: number,
  band: TimeBand,
  compact: boolean,
  boatY: number,
  scrollDist: number,
  buoys: { x: number; h: number }[],
  lost: boolean
): void {
  const { cols, rows } = buf;
  const waterY = rows - (compact ? 3 : 11);
  drawSky(buf, t, band, waterY - 2, compact, compact ? 9 : 22);

  // Shimmering ocean rows
  for (let y = Math.floor(waterY); y < rows; y++) {
    const depth = (y - waterY) / Math.max(1, rows - waterY);
    for (let x = 0; x < cols; x++) {
      const wave =
        Math.sin((x + scrollDist * (0.45 + depth * 0.35)) * (compact ? 0.35 : 0.22) + y * 0.9);
      if (y === Math.floor(waterY)) {
        plot(buf, x, y + wave * 0.35, 0.72, 4);
      } else if (wave > 0.38 - depth * 0.2) {
        const isReflect = Math.abs(x - cols * 0.8) < 8 && band !== 'day';
        plot(buf, x, y, (0.28 - depth * 0.1) + (isReflect ? 0.22 : 0), isReflect ? 1 : 4);
      }
    }
  }

  // Distant gliding seabirds
  if (!compact) {
    for (let g = 0; g < 2; g++) {
      const gx = ((hash(g, 33) * cols - t * (5 + g * 2)) % (cols + 16) + cols + 16) % (cols + 16) - 8;
      const gy = 10 + g * 6 + Math.sin(t * 1.8 + g * 2) * 1.6;
      const flap = Math.sin(t * 6.5 + g * 1.7) * 0.9;
      plot(buf, gx - 1.6, gy + flap, 0.42, 4);
      plot(buf, gx, gy, 0.54, 0);
      plot(buf, gx + 1.6, gy + flap, 0.42, 4);
    }
  }

  // Trailing sea-foam wake behind stern
  const bx = compact ? cols * 0.48 : cols * 0.3;
  const waveAtBoat = Math.sin((bx + scrollDist * 0.45) * (compact ? 0.35 : 0.22)) * (compact ? 0.35 : 0.65);
  if (!compact && boatY < 1.5) {
    for (let w = 0; w < 10; w++) {
      const wx = bx - 11 - w * 2.1;
      const wy = waterY + 0.3 + Math.sin(t * 5 - w * 0.8) * 0.4;
      plot(buf, wx, wy, (1 - w / 10) * 0.55, 0);
    }
  }

  // Buoys during game
  buoys.forEach((b) => {
    const bx0 = b.x;
    const by0 = waterY - 1 + Math.sin(t * 4 + bx0 * 0.2) * 0.5;
    for (let k = 0; k < b.h; k++) {
      plot(buf, bx0, by0 - k, 0.94, k === b.h - 1 ? 1 : 8);
    }
  });

  // Sailboat silhouette buoyantly riding the ocean surface
  const rock = Math.sin(t * 2.3) * (compact ? 0.3 : 0.72) + waveAtBoat * 0.65;
  const by = waterY - 0.5 + rock - boatY;
  const ink = lost ? 8 : 0;

  // Hull + waterline reflection
  const hw = compact ? 5.2 : 10.8;
  const hh = compact ? 1.4 : 3.2;
  for (let dy = 0; dy <= hh; dy++) {
    const f = dy / Math.max(1, hh);
    const span = hw * (1 - f * 0.28);
    segment(buf, bx - span, by + dy - hh * 0.4, bx + span, by + dy - hh * 0.4, 0.92 - f * 0.24, lost ? 8 : 6);
  }
  if (!compact) {
    segment(buf, bx - hw + 0.5, by - hh * 0.4, bx + hw - 0.5, by - hh * 0.4, 0.72, 0);
  }
  // Mast
  const mastH = compact ? 5.5 : 14.2;
  segment(buf, bx, by - hh * 0.4, bx, by - mastH, 0.76, ink);
  // Billowing main sail
  const billow = Math.sin(t * 2.4) * (compact ? 0.4 : 1.25);
  for (let y = 1; y < mastH - 1; y++) {
    const f = y / mastH;
    const w = (compact ? 4 : 8.8) * f + billow * Math.sin(f * Math.PI);
    segment(buf, bx + 1, by - mastH + y, bx + 1 + w, by - mastH + y, 0.96, ink);
  }
  // Small jib sail + bow stay rigging
  if (!compact) {
    for (let y = 3; y < mastH - 2; y++) {
      const f = (y - 3) / (mastH - 5);
      const w = 5.4 * f;
      segment(buf, bx - 1, by - mastH + y, bx - 1 - w, by - mastH + y, 0.7, 4);
    }
    segment(buf, bx, by - mastH, bx - hw + 0.5, by - hh * 0.4, 0.24, 4);
    // Little pennant flag
    plot(buf, bx + 1, by - mastH, 0.92, 2);
    plot(buf, bx + 2.2, by - mastH + Math.sin(t * 8) * 0.4, 0.72, 2);
  }
}

/** Streaking Rocket Dot-Matrix Diorama */
function renderRocketScene(
  buf: DotBuffer,
  t: number,
  compact: boolean,
  ryNorm: number,
  rocketVy: number,
  speedMult: number,
  asteroids: { x: number; y: number; r: number }[],
  crashed: boolean
): void {
  const { cols, rows } = buf;

  // Quiet distant ringed planet horizon in deep space
  if (!compact) {
    const px = cols * 0.82;
    const py = rows * 0.24;
    disc(buf, px, py, 5.2, 0.14, 4);
    disc(buf, px, py, 4.1, 0.22, 6);
    segment(buf, px - 8.2, py + 1.4, px + 8.2, py - 1.4, 0.28, 3);
  }

  // Multi-layer star streaks
  const starCount = compact ? 14 : 44;
  for (let i = 0; i < starCount; i++) {
    const layer = i % 3;
    const spd = (8 + layer * 10) * speedMult;
    const sx = ((hash(i, 3.1) * cols - t * spd) % cols + cols) % cols;
    const sy = hash(i, 9.7) * (rows - 1);
    plot(buf, sx, sy, 0.26 + layer * 0.22, i % 7 === 0 ? 3 : 0);
    if (!compact && layer === 2 && speedMult > 1.2) {
      plot(buf, sx + 1.4, sy, 0.22, 4);
    }
  }

  // Cratered asteroids during gameplay
  asteroids.forEach((a) => {
    disc(buf, a.x, a.y, a.r, 0.8, 6);
    if (a.r > 1.6) {
      plot(buf, a.x - 0.6, a.y - 0.5, 0.9, 0);
      plot(buf, a.x + 0.5, a.y + 0.6, 0.32, 6);
    }
  });

  // Rocket silhouette with subtle pitch response to climb / dive
  const rx = compact ? cols * 0.42 : cols * 0.28;
  const ry = rows * ryNorm + Math.sin(t * 3.1) * (compact ? 0.35 : 0.72);
  const s = compact ? 0.48 : 0.96;
  const ink = crashed ? 8 : 0;
  const pitchY = compact ? 0 : clamp(rocketVy * 1.45, -1.65, 1.65);

  // Layered flickering plasma flame plume + trailing ember sparks
  const flicker = 0.72 + 0.28 * Math.sin(t * 34);
  const thrustBoost = rocketVy < -0.15 ? 1.35 : 1;
  const flameLen = (compact ? 4 : 9.6) * flicker * (speedMult > 1.2 ? 1.22 : 1) * thrustBoost;
  segment(buf, rx - 5.5 * s, ry - pitchY * 0.6, rx - (5.5 + flameLen) * s, ry - pitchY * 1.1, 0.96, 1);
  segment(buf, rx - 5.5 * s, ry - pitchY * 0.6, rx - (4.8 + flameLen * 0.72) * s, ry - pitchY * 0.9, 0.98, 2);
  if (!compact) {
    segment(buf, rx - 5.5 * s, ry - 1 - pitchY * 0.5, rx - (4 + flameLen * 0.65) * s, ry - 1 - pitchY, 0.74, 7);
    segment(buf, rx - 5.5 * s, ry + 1 - pitchY * 0.5, rx - (4 + flameLen * 0.65) * s, ry + 1 - pitchY, 0.74, 7);
    for (let e = 0; e < 3; e++) {
      const ex = rx - (7 + flameLen + ((t * 36 + e * 6) % 12)) * s;
      const ey = ry - pitchY * 0.8 + Math.sin(t * 15 + e * 2.4) * 1.4;
      plot(buf, ex, ey, 0.45, e === 0 ? 1 : 2);
    }
  }

  // Fuselage + pitch-aligned nose cone
  drawCapsule(buf, rx - 5 * s, ry - pitchY * 0.5, rx + 4 * s, ry + pitchY * 0.5, 2.25 * s, 1.9 * s, 0.98, ink);
  drawCapsule(buf, rx + 4 * s, ry + pitchY * 0.5, rx + 8.8 * s, ry + pitchY * 0.95, 1.75 * s, 0.38 * s, 0.98, crashed ? 8 : 2);
  // Swept fins
  plot(buf, rx - 5.4 * s, ry - 3.2 * s - pitchY * 0.55, 0.92, crashed ? 8 : 2);
  plot(buf, rx - 4.1 * s, ry - 2.3 * s - pitchY * 0.45, 0.84, crashed ? 8 : 2);
  plot(buf, rx - 5.4 * s, ry + 3.2 * s - pitchY * 0.55, 0.92, crashed ? 8 : 2);
  plot(buf, rx - 4.1 * s, ry + 2.3 * s - pitchY * 0.45, 0.84, crashed ? 8 : 2);
  // Porthole window with glint
  if (!compact) {
    plot(buf, rx + 1.5 * s, ry + pitchY * 0.2, 0.96, 4);
    plot(buf, rx + 1.5 * s, ry - 0.5 * s + pitchY * 0.2, 0.7, 0);
  }
}

interface FireworkBurst {
  x: number;
  y: number;
  age: number;
  color: number;
  sparks: { angle: number; speed: number }[];
}

/** Fireworks Night Skyline Dot-Matrix Diorama */
function renderFireworksScene(
  buf: DotBuffer,
  t: number,
  compact: boolean,
  bursts: FireworkBurst[]
): void {
  const { cols, rows } = buf;
  const skylineY = rows - (compact ? 2 : 6);

  // Subtle stars
  for (let i = 0; i < (compact ? 8 : 22); i++) {
    const sx = hash(i, 4.4) * cols;
    const sy = hash(i, 8.2) * (skylineY - 2);
    const tw = 0.14 + 0.28 * (0.5 + 0.5 * Math.sin(t * 1.4 + i * 1.9));
    plot(buf, sx, sy, tw, 3);
  }

  // City skyline silhouette
  for (let x = 0; x < cols; x++) {
    const block = Math.floor(x / (compact ? 3 : 6));
    const h = compact ? Math.round(hash(block, 2) * 1.5) : Math.round(1 + hash(block, 2.7) * 5.2);
    for (let y = skylineY - h; y < rows; y++) {
      plot(buf, x, y, y === skylineY - h ? 0.34 : 0.13, 6);
    }
    if (!compact && h >= 3 && x % 2 === 0 && hash(x, block) > 0.65) {
      plot(buf, x, skylineY - h + 2, 0.35, 1);
    }
  }

  // Expanding two-stage firework blooms with bright core flash & gravity-drooped arcs
  bursts.forEach((b) => {
    const p = b.age / 1.45;
    if (p >= 1) return;
    if (p < 0.14) {
      disc(buf, b.x, b.y, (1 - p / 0.14) * (compact ? 1.2 : 2.3), 0.96, 0);
    }
    const fade = (1 - p) * (1 - p);
    b.sparks.forEach((sp) => {
      const dist = sp.speed * (1 - Math.exp(-b.age * 3.1));
      const sx = b.x + Math.cos(sp.angle) * dist;
      const sy = b.y + Math.sin(sp.angle) * dist + b.age * b.age * (compact ? 2.2 : 4.8);
      plot(buf, sx, sy, fade * 0.98, p < 0.25 ? 0 : b.color);
      if (!compact) {
        const tx = b.x + Math.cos(sp.angle) * Math.max(0, dist - 2.4);
        const ty = b.y + Math.sin(sp.angle) * Math.max(0, dist - 2.4) + b.age * b.age * 3.9;
        plot(buf, tx, ty, fade * 0.45, b.color);
        const tx2 = b.x + Math.cos(sp.angle) * Math.max(0, dist - 4.4);
        const ty2 = b.y + Math.sin(sp.angle) * Math.max(0, dist - 4.4) + b.age * b.age * 3.1;
        plot(buf, tx2, ty2, fade * 0.22, b.color);
      }
    });
    // Subtle rooftop reflection glint directly under each active bloom
    if (!compact) {
      plot(buf, b.x, skylineY - 1, fade * 0.35, b.color);
      plot(buf, b.x + 2, skylineY - 1, fade * 0.22, b.color);
    }
  });
}

const BEST_SCORES_KEY = 'dotpill_best_v1';

function loadBestScores(): Partial<Record<SceneId, number>> {
  try {
    const raw = window.localStorage.getItem(BEST_SCORES_KEY);
    return raw ? (JSON.parse(raw) as Partial<Record<SceneId, number>>) : {};
  } catch {
    return {};
  }
}

export const DotPillNotch: React.FC<DotPillNotchProps> = ({
  isOpen,
  soundEnabled,
  onToggleOpen,
  onClose,
}) => {
  const shellRef = useRef<HTMLDivElement | null>(null);
  const idleCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const liveCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const [sceneIdx, setSceneIdx] = useState(0);
  const [phase, setPhase] = useState<GamePhase>('VIEW');
  const [score, setScore] = useState(0);
  const [bestScores, setBestScores] = useState<Partial<Record<SceneId, number>>>(loadBestScores);
  const [clockInfo, setClockInfo] = useState(getTimeBandAndClock);

  const scene = SCENES[sceneIdx];
  const sceneRef = useRef(scene);
  sceneRef.current = scene;
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;
  const bandRef = useRef(clockInfo.band);
  bandRef.current = clockInfo.band;

  // Game simulation state refs (zero React re-renders per frame)
  const simRef = useRef({
    scrollDist: 0,
    gaitPhase: 0,
    jumpY: 0,
    jumpVy: 0,
    fastDrop: false,
    speed: 62,
    spawnTimer: 0.9,
    obstacles: [] as { x: number; h: number }[],
    dust: [] as { x: number; y: number; life: number }[],
    dustTimer: 0,
    rocketY: 0.48,
    rocketVy: 0,
    holding: false,
    asteroids: [] as { x: number; y: number; r: number }[],
    bursts: [] as FireworkBurst[],
    burstTimer: 0.35,
    scoreAcc: 0,
    scoreInt: 0,
    fireworkCount: 0,
  });

  // Persist best score per scene whenever a new high is reached
  useEffect(() => {
    if (score <= 0) return;
    setBestScores((prev) => {
      if ((prev[scene] ?? 0) >= score) return prev;
      const next = { ...prev, [scene]: score };
      try {
        window.localStorage.setItem(BEST_SCORES_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage restrictions
      }
      return next;
    });
  }, [scene, score]);

  const currentBest = bestScores[scene] ?? 0;

  // Update Nanded IST clock & time-of-day band every 30s
  useEffect(() => {
    setClockInfo(getTimeBandAndClock());
    const id = window.setInterval(() => setClockInfo(getTimeBandAndClock()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  const resetSim = useCallback(() => {
    const s = simRef.current;
    s.jumpY = 0;
    s.jumpVy = 0;
    s.fastDrop = false;
    s.speed = 62;
    s.spawnTimer = 0.8;
    s.obstacles = [];
    s.dust = [];
    s.dustTimer = 0;
    s.rocketY = 0.48;
    s.rocketVy = 0;
    s.holding = false;
    s.asteroids = [];
    s.scoreAcc = 0;
    s.scoreInt = 0;
    s.fireworkCount = 0;
    setScore(0);
  }, []);

  const launchFirework = useCallback((cols: number, rows: number, fx?: number, fy?: number) => {
    const colorPool = [1, 2, 0, 4, 7];
    const color = colorPool[Math.floor(Math.random() * colorPool.length)];
    const sparkCount = 14 + Math.floor(Math.random() * 8);
    simRef.current.bursts.push({
      x: fx ?? 18 + Math.random() * (cols - 36),
      y: fy ?? 10 + Math.random() * (rows * 0.48),
      age: 0,
      color,
      sparks: Array.from({ length: sparkCount }, (_, i) => ({
        angle: (i / sparkCount) * TAU + (Math.random() - 0.5) * 0.25,
        speed: 10 + Math.random() * 14,
      })),
    });
    if (simRef.current.bursts.length > 8) simRef.current.bursts.shift();
  }, []);

  const handleActionDown = useCallback(
    (clientX?: number, clientY?: number) => {
      const sc = sceneRef.current;
      const ph = phaseRef.current;

      if (ph === 'READY' || ph === 'LOST') {
        resetSim();
        setPhase('PLAYING');
        phaseRef.current = 'PLAYING';
        playCue(soundRef.current, 'whoosh');
        if (sc === 'fireworks') {
          launchFirework(112, 54);
        }
        return;
      }

      if (ph !== 'PLAYING') return;

      const s = simRef.current;
      if (sc === 'horse' || sc === 'sailboat') {
        if (s.jumpY <= 0.4) {
          s.jumpVy = sc === 'horse' ? 49 : 42;
          s.fastDrop = false;
          if (sc === 'horse') {
            s.dust.push(
              { x: 24, y: 48.5, life: 0.9 },
              { x: 21, y: 47.8, life: 0.7 }
            );
          }
          playCue(soundRef.current, 'whoosh');
        }
      } else if (sc === 'rocket') {
        s.holding = true;
        playCue(soundRef.current, 'tap');
      } else if (sc === 'fireworks') {
        const canvas = liveCanvasRef.current;
        if (canvas && clientX !== undefined && clientY !== undefined) {
          const rect = canvas.getBoundingClientRect();
          const fx = ((clientX - rect.left) / rect.width) * 112;
          const fy = ((clientY - rect.top) / rect.height) * 54;
          launchFirework(112, 54, fx, fy);
        } else {
          launchFirework(112, 54);
        }
        s.fireworkCount += 1;
        setScore(s.fireworkCount);
        playCue(soundRef.current, 'burst');
      }
    },
    [launchFirework, resetSim]
  );

  // Close on outside click or Escape + Space/Arrow controls
  useEffect(() => {
    if (!isOpen) {
      setPhase('VIEW');
      return;
    }

    const onPointerDown = (e: PointerEvent) => {
      if (shellRef.current && !shellRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (phaseRef.current === 'PLAYING' || phaseRef.current === 'READY' || phaseRef.current === 'LOST') {
          setPhase('VIEW');
          resetSim();
        } else {
          onClose();
        }
        return;
      }

      if (phaseRef.current !== 'VIEW' && (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key.toLowerCase() === 'w')) {
        e.preventDefault();
        handleActionDown();
      } else if (phaseRef.current === 'PLAYING' && (e.key === 'ArrowDown' || e.key.toLowerCase() === 's')) {
        e.preventDefault();
        simRef.current.fastDrop = true;
      } else if (phaseRef.current === 'VIEW' && e.key === 'ArrowLeft') {
        e.preventDefault();
        setSceneIdx((prev) => (prev - 1 + SCENES.length) % SCENES.length);
        playCue(soundRef.current, 'tap');
      } else if (phaseRef.current === 'VIEW' && e.key === 'ArrowRight') {
        e.preventDefault();
        setSceneIdx((prev) => (prev + 1) % SCENES.length);
        playCue(soundRef.current, 'tap');
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key.toLowerCase() === 'w') {
        simRef.current.holding = false;
        if (simRef.current.jumpVy > 18) {
          simRef.current.jumpVy = 18;
        }
      } else if (e.key === 'ArrowDown' || e.key.toLowerCase() === 's') {
        simRef.current.fastDrop = false;
      }
    };

    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [handleActionDown, isOpen, onClose, resetSim]);

  // Idle miniature dot-matrix scene cycling inside the collapsed black pill
  useEffect(() => {
    if (isOpen) return;
    const canvas = idleCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cols = 44;
    const rows = 10;
    const buf = makeBuffer(cols, rows);
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const cssW = 120;
    const cssH = 26;
    const devW = Math.round(cssW * dpr);
    const devH = Math.round(cssH * dpr);
    canvas.width = devW;
    canvas.height = devH;
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    const stepX = devW / cols;
    const stepY = devH / rows;
    const dotR = Math.min(stepX, stepY) * 0.35;
    const dotX = Float32Array.from({ length: cols }, (_, x) => (x + 0.5) * stepX);
    const dotY = Float32Array.from({ length: rows }, (_, y) => (y + 0.5) * stepY);
    const renderBatched = makeBatchedRenderer(cols, rows, dotX, dotY, dotR);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let last = performance.now();
    let elapsed = 0;
    let localBurstTimer = 0.6;
    const idleBursts: FireworkBurst[] = [];

    const drawFrame = (now: number) => {
      rafId = window.requestAnimationFrame(drawFrame);
      if (document.hidden) {
        last = now;
        return;
      }
      if (now - last < 30) return; // Smooth ~33fps ambient pill
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      elapsed += dt;

      const idx = Math.floor(elapsed / 7) % SCENES.length;
      const sc = SCENES[idx];
      clearBuffer(buf);

      if (sc === 'horse') {
        renderHorseScene(buf, elapsed, bandRef.current, true, elapsed * 24, 0, elapsed * 13.5, [], [], false);
      } else if (sc === 'sailboat') {
        renderSailboatScene(buf, elapsed, bandRef.current, true, 0, elapsed * 12, [], false);
      } else if (sc === 'rocket') {
        renderRocketScene(buf, elapsed, true, 0.5, 0, 1.15, [], false);
      } else {
        localBurstTimer -= dt;
        if (localBurstTimer <= 0) {
          localBurstTimer = 1.0 + Math.random() * 0.8;
          const colors = [1, 2, 0, 4];
          idleBursts.push({
            x: 8 + Math.random() * (cols - 16),
            y: 2 + Math.random() * 4,
            age: 0,
            color: colors[Math.floor(Math.random() * colors.length)],
            sparks: Array.from({ length: 10 }, (_, k) => ({
              angle: (k / 10) * TAU,
              speed: 4 + Math.random() * 4.5,
            })),
          });
          if (idleBursts.length > 4) idleBursts.shift();
        }
        for (let i = idleBursts.length - 1; i >= 0; i--) {
          idleBursts[i].age += dt;
          if (idleBursts[i].age > 1.45) idleBursts.splice(i, 1);
        }
        renderFireworksScene(buf, elapsed, true, idleBursts);
      }

      ctx.fillStyle = '#0a0a09';
      ctx.fillRect(0, 0, devW, devH);
      renderBatched(ctx, buf);
    };

    if (reduced) {
      drawFrame(last + 60);
      window.cancelAnimationFrame(rafId);
      return;
    }

    rafId = window.requestAnimationFrame(drawFrame);
    return () => window.cancelAnimationFrame(rafId);
  }, [isOpen]);

  // Expanded high-density 112×54 dot-matrix diorama & ultra-fast batched game engine
  useEffect(() => {
    if (!isOpen) return;
    const canvas = liveCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cols = 112;
    const rows = 54;
    const buf = makeBuffer(cols, rows);
    const cssW = 368;
    const cssH = 178;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const devW = Math.round(cssW * dpr);
    const devH = Math.round(cssH * dpr);
    canvas.width = devW;
    canvas.height = devH;
    // Keep identity transform permanently (zero per-frame setTransform calls!)
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    const stepX = devW / cols;
    const stepY = devH / rows;
    const dotR = Math.min(stepX, stepY) * 0.37;
    const dotX = Float32Array.from({ length: cols }, (_, x) => (x + 0.5) * stepX);
    const dotY = Float32Array.from({ length: rows }, (_, y) => (y + 0.5) * stepY);
    const renderBatched = makeBatchedRenderer(cols, rows, dotX, dotY, dotR);

    // Pre-render matte black + 6,048 dim empty matrix dots ONCE
    const gridCanvas = document.createElement('canvas');
    gridCanvas.width = devW;
    gridCanvas.height = devH;
    const gctx = gridCanvas.getContext('2d');
    if (gctx) {
      gctx.fillStyle = '#0a0a09';
      gctx.fillRect(0, 0, devW, devH);
      gctx.globalAlpha = 0.042;
      gctx.fillStyle = '#ededeb';
      gctx.beginPath();
      for (let y = 0; y < rows; y++) {
        const cy = dotY[y];
        for (let x = 0; x < cols; x++) {
          const cx = dotX[x];
          gctx.moveTo(cx + dotR, cy);
          gctx.arc(cx, cy, dotR, 0, TAU);
        }
      }
      gctx.fill();
      gctx.globalAlpha = 1;
    }

    let rafId = 0;
    let last = performance.now();
    let elapsed = 0;

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      if (document.hidden) {
        last = now;
        return;
      }
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      elapsed += dt;

      const s = simRef.current;
      const sc = sceneRef.current;
      const ph = phaseRef.current;
      const isPlaying = ph === 'PLAYING';
      const isLost = ph === 'LOST';

      // Advance scene / snappy game simulation
      if (sc === 'horse' || sc === 'sailboat') {
        const targetSpd = isPlaying
          ? Math.min(sc === 'horse' ? 106 : 94, (sc === 'horse' ? 64 : 58) + s.scoreAcc * 0.09)
          : isLost
            ? 0
            : sc === 'horse'
              ? 38
              : 24;
        s.speed += (targetSpd - s.speed) * (1 - Math.exp(-dt / (isLost ? 0.1 : 0.2)));
        s.scrollDist += s.speed * dt;
        s.gaitPhase += dt * (s.jumpY > 0.6 ? 2.6 : 6.4 + s.speed * 0.14);

        // Trailing hoof dust puffs for Horse
        if (sc === 'horse') {
          if (!isLost && s.jumpY <= 0.4) {
            s.dustTimer -= dt;
            if (s.dustTimer <= 0) {
              s.dustTimer = 0.085;
              s.dust.push({ x: 22 + Math.random() * 4, y: 48.5 - Math.random() * 1.2, life: 0.85 });
              if (s.dust.length > 10) s.dust.shift();
            }
          }
          for (let i = s.dust.length - 1; i >= 0; i--) {
            s.dust[i].x -= s.speed * dt * 0.62;
            s.dust[i].y -= 2.2 * dt;
            s.dust[i].life -= dt * 2.2;
            if (s.dust[i].life <= 0) s.dust.splice(i, 1);
          }
        }

        if (isPlaying) {
          s.scoreAcc += dt * 16;
          const ni = Math.floor(s.scoreAcc);
          if (ni !== s.scoreInt) {
            s.scoreInt = ni;
            setScore(ni);
            if (ni > 0 && ni % 100 === 0) playCue(soundRef.current, 'score');
          }

          if (s.jumpY > 0 || s.jumpVy > 0) {
            const grav = sc === 'horse' ? (s.fastDrop ? 260 : 148) : (s.fastDrop ? 210 : 112);
            s.jumpVy -= grav * dt;
            s.jumpY += s.jumpVy * dt;
            if (s.jumpY <= 0) {
              s.jumpY = 0;
              s.jumpVy = 0;
              s.fastDrop = false;
              if (sc === 'horse') {
                s.dust.push(
                  { x: 28, y: 48.5, life: 1.0 },
                  { x: 23, y: 48.2, life: 0.85 }
                );
              }
              playCue(soundRef.current, 'land');
            }
          }

          s.spawnTimer -= dt;
          if (s.spawnTimer <= 0) {
            s.obstacles.push({
              x: cols + 4,
              h: sc === 'horse' ? (Math.random() > 0.45 ? 7 : 5) : (Math.random() > 0.5 ? 6 : 4),
            });
            s.spawnTimer = Math.max(0.62, 1.12 - s.scoreAcc * 0.0006) + Math.random() * 0.48;
          }

          const hitX = sc === 'horse' ? cols * 0.25 + 2.8 : cols * 0.3 + 2;
          for (let i = s.obstacles.length - 1; i >= 0; i--) {
            const ob = s.obstacles[i];
            ob.x -= s.speed * dt;
            if (ob.x < -8) {
              s.obstacles.splice(i, 1);
              continue;
            }
            if (Math.abs(ob.x - hitX) < 3.1 && s.jumpY < ob.h - 1.5) {
              phaseRef.current = 'LOST';
              setPhase('LOST');
              playCue(soundRef.current, 'hit');
              break;
            }
          }
        }
      } else if (sc === 'rocket') {
        if (isPlaying) {
          s.scoreAcc += dt * 15;
          const ni = Math.floor(s.scoreAcc);
          if (ni !== s.scoreInt) {
            s.scoreInt = ni;
            setScore(ni);
          }

          s.rocketVy += (s.holding ? -2.8 : 2.35) * dt;
          s.rocketVy = Math.max(-1.25, Math.min(1.25, s.rocketVy));
          s.rocketY += s.rocketVy * dt;
          if (s.rocketY < 0.12) {
            s.rocketY = 0.12;
            s.rocketVy = 0;
          } else if (s.rocketY > 0.88) {
            s.rocketY = 0.88;
            s.rocketVy = 0;
          }

          s.spawnTimer -= dt;
          if (s.spawnTimer <= 0) {
            s.asteroids.push({
              x: cols + 6,
              y: 6 + Math.random() * (rows - 12),
              r: 1.4 + Math.random() * 2.1,
            });
            s.spawnTimer = Math.max(0.36, 0.72 - s.scoreAcc * 0.0004) + Math.random() * 0.32;
          }

          const rx = cols * 0.28 + 1;
          const ry = rows * s.rocketY;
          const astSpeed = Math.min(108, 72 + s.scoreAcc * 0.06);
          for (let i = s.asteroids.length - 1; i >= 0; i--) {
            const a = s.asteroids[i];
            a.x -= astSpeed * dt;
            if (a.x < -8) {
              s.asteroids.splice(i, 1);
              continue;
            }
            if (Math.hypot(a.x - rx, a.y - ry) < a.r + 2.8) {
              phaseRef.current = 'LOST';
              setPhase('LOST');
              playCue(soundRef.current, 'hit');
              break;
            }
          }
        }
      } else {
        if (ph === 'VIEW') {
          s.burstTimer -= dt;
          if (s.burstTimer <= 0) {
            s.burstTimer = 0.8 + Math.random() * 0.9;
            launchFirework(cols, rows);
          }
        }
        for (let i = s.bursts.length - 1; i >= 0; i--) {
          s.bursts[i].age += dt;
          if (s.bursts[i].age > 1.45) s.bursts.splice(i, 1);
        }
      }

      clearBuffer(buf);
      if (sc === 'horse') {
        renderHorseScene(buf, elapsed, bandRef.current, false, s.scrollDist, s.jumpY, s.gaitPhase, s.obstacles, s.dust, isLost);
      } else if (sc === 'sailboat') {
        renderSailboatScene(buf, elapsed, bandRef.current, false, s.jumpY, s.scrollDist, s.obstacles, isLost);
      } else if (sc === 'rocket') {
        renderRocketScene(buf, elapsed, false, s.rocketY, s.rocketVy, isPlaying ? 1.85 : 1.15, s.asteroids, isLost);
      } else {
        renderFireworksScene(buf, elapsed, false, s.bursts);
      }

      // Single blit of cached black grid + ~12 batched color/alpha fills!
      ctx.drawImage(gridCanvas, 0, 0);
      renderBatched(ctx, buf);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isOpen, launchFirework]);

  /* Tiny 112x54 monochrome OLED theater hiding four playable distractions in plain sight. */
  return (
    <div className="pointer-events-none fixed inset-x-0 top-[13px] sm:top-[16px] lg:top-[22px] z-50 flex justify-center px-3 no-print">
      <div
        ref={shellRef}
        data-open={isOpen ? 'true' : 'false'}
        className={`dot-pill-shell pointer-events-auto relative overflow-hidden bg-black text-white transition-[width,border-radius,box-shadow,transform] duration-[380ms] ${
          isOpen
            ? 'w-[min(372px,calc(100vw-20px))] rounded-[26px]'
            : 'w-[96px] sm:w-[126px] lg:w-[132px] rounded-full'
        }`}
      >
        {/* Whisper-thin colourful chromatic hairline rim (subtle when idle, richer when open) */}
        <span aria-hidden="true" className="dot-pill-rainbow-rim" />

        {!isOpen ? (
          <button
            type="button"
            onClick={() => {
              playCue(soundEnabled, 'tap');
              onToggleOpen();
            }}
            aria-label="Open dot display and mini-games"
            data-cursor="Tap for games"
            data-cursor-icon="game"
            className="relative z-10 flex h-[27px] sm:h-[30px] w-full items-center justify-center px-2.5 sm:px-3 cursor-pointer transition-transform duration-150 active:scale-96"
          >
            <canvas
              ref={idleCanvasRef}
              aria-hidden="true"
              className="block h-[20px] w-[80px] sm:h-[24px] sm:w-[108px]"
            />
          </button>
        ) : (
          <div className="dot-stage-enter relative select-none">
            <canvas
              ref={liveCanvasRef}
              onPointerDown={(e) => {
                if (phase !== 'VIEW') {
                  try {
                    e.currentTarget.setPointerCapture(e.pointerId);
                  } catch {
                    // Ignore capture errors
                  }
                  handleActionDown(e.clientX, e.clientY);
                } else {
                  setSceneIdx((prev) => (prev + 1) % SCENES.length);
                  playCue(soundEnabled, 'tap');
                }
              }}
              onPointerUp={(e) => {
                if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                  e.currentTarget.releasePointerCapture(e.pointerId);
                }
                simRef.current.holding = false;
                if (phaseRef.current === 'PLAYING' && simRef.current.jumpVy > 18) {
                  simRef.current.jumpVy = 18;
                }
              }}
              onPointerCancel={() => {
                simRef.current.holding = false;
              }}
              onPointerLeave={() => {
                if (sceneRef.current !== 'rocket') {
                  simRef.current.holding = false;
                }
              }}
              aria-label={phase === 'VIEW' ? `${SCENE_LABELS[scene]} scene — tap to cycle` : `${SCENE_LABELS[scene]} game`}
              className="block w-full aspect-[112/54] touch-none cursor-pointer"
            />

            {/* Quiet Top Overlay (Scene Name + Live IST Clock when viewing, Score + Best when playing) */}
            {phase === 'VIEW' ? (
              <div
                key={scene}
                className="dot-scene-fade pointer-events-none absolute top-3 left-4 flex items-center gap-2.5 text-[11px] leading-none text-white/70"
              >
                <span className="font-medium tracking-[-0.01em] text-white/92">
                  {SCENE_LABELS[scene]}
                </span>
                <span className="flex items-center gap-1 font-mono-code text-[10px] text-white/55 tabular-nums">
                  <svg
                    className="size-3"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 12V7.8" style={{ transform: `rotate(${clockInfo.hourDeg}deg)`, transformOrigin: '12px 12px' }} />
                    <path d="M12 12V5.4" style={{ transform: `rotate(${clockInfo.minDeg}deg)`, transformOrigin: '12px 12px' }} />
                  </svg>
                  <span>{clockInfo.timeStr}</span>
                </span>
              </div>
            ) : (
              <>
                <div className="pointer-events-none absolute top-3 left-4 flex items-center gap-2 font-mono-code text-[11px] tabular-nums">
                  <span className="font-medium text-[#f4f4f2]/92">
                    {String(score).padStart(4, '0')}
                  </span>
                  {currentBest > 0 && (
                    <span className="text-[9.5px] text-white/45">
                      hi {String(currentBest).padStart(4, '0')}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  aria-label="Quit the game"
                  onClick={(e) => {
                    e.stopPropagation();
                    setPhase('VIEW');
                    phaseRef.current = 'VIEW';
                    resetSim();
                    playCue(soundEnabled, 'tap');
                  }}
                  className="absolute top-2.5 right-2.5 flex size-7 items-center justify-center rounded-full bg-white/[0.11] text-white/80 transition-colors hover:bg-white/[0.20] hover:text-white cursor-pointer before:absolute before:-inset-2 before:content-['']"
                >
                  <X className="size-3.5" strokeWidth={2.4} aria-hidden="true" />
                </button>
              </>
            )}

            {/* Minimal Bottom Corner Controls while Viewing (exact adenekan.me placement + expanded touch area) */}
            {phase === 'VIEW' && (
              <>
                <button
                  type="button"
                  aria-label="Previous scene"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSceneIdx((prev) => (prev - 1 + SCENES.length) % SCENES.length);
                    playCue(soundEnabled, 'tap');
                  }}
                  className="absolute bottom-2.5 left-3 flex size-7 items-center justify-center rounded-full bg-white/[0.12] text-white/85 transition-colors hover:bg-white/[0.22] hover:text-white active:scale-92 cursor-pointer before:absolute before:-inset-2 before:content-['']"
                >
                  <ChevronLeft className="size-4 -translate-x-[0.5px]" strokeWidth={2.4} aria-hidden="true" />
                </button>

                <button
                  type="button"
                  aria-label={`Play the ${scene} game`}
                  onClick={(e) => {
                    e.stopPropagation();
                    resetSim();
                    setPhase('READY');
                    phaseRef.current = 'READY';
                    playCue(soundEnabled, 'tap');
                  }}
                  className="absolute bottom-2.5 right-3 flex size-7 items-center justify-center rounded-full bg-white/[0.12] text-white/90 transition-colors hover:bg-white/[0.22] hover:text-white active:scale-92 cursor-pointer before:absolute before:-inset-2 before:content-['']"
                >
                  <Play className="size-3.5 translate-x-[0.5px] fill-current" aria-hidden="true" />
                </button>
              </>
            )}

            {/* Ready Prompt — pure unboxed mono type over the live scene */}
            {phase === 'READY' && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <span className="font-mono-code text-[10px] font-medium tracking-[0.16em] text-[#f4f4f2] [text-shadow:0_1px_6px_rgba(0,0,0,0.95)]">
                  {SCENE_PROMPTS[scene]}
                </span>
              </div>
            )}

            {/* Lost Overlay — crisp minimal type, tap to replay */}
            {phase === 'LOST' && (
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1 bg-black/55">
                <span className="font-mono-code text-[11px] font-medium tracking-[0.14em] text-[#ff4d6d]">
                  {SCENE_LOST_LABEL[scene]}
                </span>
                <span className="font-mono-code text-[10px] tracking-[0.08em] text-[#f4f4f2]/75 tabular-nums">
                  {score}{currentBest > score ? ` · best ${currentBest}` : ''} · tap to replay
                </span>
              </div>
            )}

            {/* Elevated Playful Games Strip — smooth hop/lift on hover & tap */}
            {phase === 'VIEW' && (
              <div
                className="relative z-10 flex items-center justify-between gap-1.5 border-t border-white/10 bg-[#070709] px-3 py-2.5"
                role="group"
                aria-label="Choose a mini-game"
              >
                {SCENES.map((sc, idx) => {
                  const selected = sc === scene;
                  const accent = SCENE_ACCENTS[sc];
                  return (
                    <button
                      key={sc}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSceneIdx(idx);
                        resetSim();
                        setPhase('READY');
                        phaseRef.current = 'READY';
                        playCue(soundEnabled, 'tap');
                      }}
                      style={{
                        borderColor: selected ? accent.ring : 'rgba(255,255,255,0.09)',
                      }}
                      className="dot-game-tile group/game flex flex-1 items-center justify-center gap-1.5 rounded-[10px] border bg-white/[0.05] px-2 py-1.5 text-[11px] font-medium text-white/85 cursor-pointer hover:bg-white/[0.11] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-white/70"
                    >
                      <span
                        aria-hidden="true"
                        style={{ backgroundColor: accent.dot }}
                        className="size-1.5 shrink-0 rounded-full transition-transform duration-300 group-hover/game:scale-125"
                      />
                      <span className="truncate">{SCENE_LABELS[sc]}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
