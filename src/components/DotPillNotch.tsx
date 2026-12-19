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

// Restrained poetic palette matching adenekan.me's dot-matrix display
const PALETTE = [
  '#f4f4f2', // 0: warm ivory
  '#ffbf3f', // 1: sun / gold
  '#ff8a4c', // 2: ember coral
  '#f2e8c0', // 3: moon cream
  '#c5d0e6', // 4: cloud / reflection mist
  '#6f9461', // 5: sage meadow / pines
  '#8c93a3', // 6: slate ridge / hull
  '#ee8b3a', // 7: warm amber flame
  '#ff4a3a', // 8: crisp red accent / lost
];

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

function drawCapsule(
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
  const steps = Math.max(2, Math.ceil(Math.hypot(bx - ax, by - ay) * 1.6));
  for (let i = 0; i <= steps; i++) {
    const f = i / steps;
    const x = ax + (bx - ax) * f;
    const y = ay + (by - ay) * f;
    const r = ra + (rb - ra) * f;
    disc(buf, x, y, r, lum, col);
  }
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

function playCue(
  enabled: boolean,
  kind: 'tap' | 'whoosh' | 'land' | 'score' | 'burst' | 'hit'
): void {
  if (!enabled) return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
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
    window.setTimeout(() => ctx.close().catch(() => {}), 300);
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

/** Galloping Horse Dot-Matrix Diorama */
function renderHorseScene(
  buf: DotBuffer,
  t: number,
  band: TimeBand,
  compact: boolean,
  scrollDist: number,
  jumpY: number,
  gaitPhase: number,
  obstacles: { x: number; h: number }[],
  tripped: boolean
): void {
  const { cols, rows } = buf;
  const ground = rows - (compact ? 2.5 : 4.5);
  drawSky(buf, t, band, ground - (compact ? 3 : 9), compact, compact ? 10 : 24);

  // Rolling distant ridge
  for (let x = 0; x < cols; x++) {
    const h = Math.sin((x + scrollDist * 0.16) * (compact ? 0.14 : 0.085)) * (compact ? 1.1 : 3.2);
    const ry = ground - (compact ? 2.4 : 7.5) + h;
    for (let y = Math.floor(ry); y < ground; y++) {
      plot(buf, x, y, y === Math.floor(ry) ? 0.26 : 0.09, 6);
    }
  }

  // Passing sage pine trees
  const treeCount = compact ? 4 : 8;
  const span = cols + 16;
  for (let i = 0; i < treeCount; i++) {
    const tx = ((i * (span / treeCount) + hash(i, 4) * 6 - scrollDist * 0.48) % span + span) % span - 8;
    const isPine = hash(i, 9) > 0.32;
    if (compact) {
      plot(buf, tx, ground - 1, 0.48, 5);
      plot(buf, tx, ground - 2, 0.38, 5);
    } else if (isPine) {
      plot(buf, tx, ground - 1, 0.34, 6);
      segment(buf, tx - 2, ground - 2, tx + 2, ground - 2, 0.5, 5);
      segment(buf, tx - 1, ground - 3, tx + 1, ground - 3, 0.54, 5);
      plot(buf, tx, ground - 4.5, 0.58, 5);
      segment(buf, tx - 1, ground - 5, tx + 1, ground - 5, 0.48, 5);
      plot(buf, tx, ground - 6, 0.55, 5);
    } else {
      plot(buf, tx, ground - 1, 0.34, 6);
      disc(buf, tx, ground - 3.6, 2.0, 0.44, 5);
    }
  }

  // Meadow ground line
  for (let x = 0; x < cols; x++) {
    plot(buf, x, ground, 0.65, 5);
    if (!compact) {
      const blade = hash(Math.floor(x + scrollDist), 2.2) > 0.68;
      if (blade) plot(buf, x, ground + 1, 0.25, 5);
      else plot(buf, x, ground + 1.5, 0.14, 6);
    }
  }

  // Wooden hurdles during game
  obstacles.forEach((ob) => {
    const ox = ob.x;
    for (let y = 0; y < ob.h; y++) {
      plot(buf, ox, ground - y, 0.92, 2);
      if (!compact) plot(buf, ox + 1, ground - y, 0.72, 7);
    }
    if (!compact) {
      plot(buf, ox - 0.5, ground - ob.h, 0.96, 1);
      plot(buf, ox + 1.5, ground - ob.h, 0.96, 1);
    }
  });

  // Galloping Horse silhouette
  const hx = compact ? cols * 0.42 : cols * 0.26;
  const bounce = jumpY > 0 ? 0 : Math.abs(Math.sin(gaitPhase * 0.5)) * (compact ? 0.5 : 1.15);
  const s = compact ? 0.42 : 0.88;
  const hy = ground - (compact ? 3.2 : 6.6) - jumpY - bounce;
  const ink = tripped ? 8 : 0;

  // Body ellipses/capsules
  drawCapsule(buf, hx - 4.5 * s, hy, hx + 4.8 * s, hy - 0.3 * s, 2.2 * s, 2.3 * s, 0.98, ink);
  // Neck & head
  drawCapsule(buf, hx + 4.4 * s, hy - 1.1 * s, hx + 7.4 * s, hy - 5.4 * s, 1.7 * s, 1.05 * s, 0.98, ink);
  drawCapsule(buf, hx + 7.4 * s, hy - 5.5 * s, hx + 10.6 * s, hy - 3.6 * s, 1.1 * s, 0.6 * s, 0.98, ink);
  if (!compact) {
    // Ears
    plot(buf, hx + 7.2 * s, hy - 7.1 * s, 0.95, ink);
    plot(buf, hx + 8.3 * s, hy - 6.8 * s, 0.8, ink);
    // Flowing mane
    for (let m = 0; m < 4; m++) {
      plot(buf, hx + (3.6 + m * 0.9) * s, hy - (2.4 + m * 0.9) * s + Math.sin(gaitPhase + m) * 0.5, 0.62, ink);
    }
  }
  // Flowing tail
  const tailWave = Math.sin(gaitPhase * 0.9) * 1.4 * s;
  segment(buf, hx - 5.2 * s, hy - 0.5 * s, hx - 10.2 * s, hy + 0.8 * s + tailWave, 0.78, ink);
  if (!compact) {
    segment(buf, hx - 9.2 * s, hy + 0.2 * s + tailWave * 0.7, hx - 12.2 * s, hy + 2.4 * s + tailWave, 0.52, ink);
  }

  // Four articulated galloping legs
  const leg = (ox: number, phase: number, lum: number) => {
    const swing = Math.sin(gaitPhase + phase) * 3.4 * s;
    const kneeX = hx + ox * s + swing * 0.65;
    const kneeY = hy + 3.6 * s;
    const hoofX = kneeX + Math.sin(gaitPhase + phase - 0.6) * 2.2 * s;
    const hoofY = hy + 6.9 * s - Math.max(0, Math.cos(gaitPhase + phase)) * 1.8 * s;
    segment(buf, hx + ox * s, hy + 1 * s, kneeX, kneeY, lum, ink);
    segment(buf, kneeX, kneeY, hoofX, hoofY, lum, ink);
  };
  leg(-3.6, 0.5, 0.55);
  leg(3.3, Math.PI + 0.7, 0.55);
  leg(-4.2, 0.0, 0.96);
  leg(3.9, Math.PI + 0.1, 0.96);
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

  // Buoys during game
  buoys.forEach((b) => {
    const bx = b.x;
    const by = waterY - 1 + Math.sin(t * 4 + bx * 0.2) * 0.5;
    for (let k = 0; k < b.h; k++) {
      plot(buf, bx, by - k, 0.92, k === b.h - 1 ? 1 : 8);
    }
  });

  // Sailboat silhouette
  const bx = compact ? cols * 0.48 : cols * 0.3;
  const rock = Math.sin(t * 2.1) * (compact ? 0.35 : 0.9);
  const by = waterY - 0.5 + rock - boatY;
  const ink = lost ? 8 : 0;

  // Hull
  const hw = compact ? 5.2 : 10.5;
  const hh = compact ? 1.4 : 3.2;
  for (let dy = 0; dy <= hh; dy++) {
    const f = dy / Math.max(1, hh);
    const span = hw * (1 - f * 0.28);
    segment(buf, bx - span, by + dy - hh * 0.4, bx + span, by + dy - hh * 0.4, 0.9 - f * 0.22, lost ? 8 : 6);
  }
  // Mast
  const mastH = compact ? 5.5 : 14;
  segment(buf, bx, by - hh * 0.4, bx, by - mastH, 0.72, ink);
  // Billowing main sail
  const billow = Math.sin(t * 2.4) * (compact ? 0.4 : 1.1);
  for (let y = 1; y < mastH - 1; y++) {
    const f = y / mastH;
    const w = (compact ? 4 : 8.5) * f + billow * Math.sin(f * Math.PI);
    segment(buf, bx + 1, by - mastH + y, bx + 1 + w, by - mastH + y, 0.94, ink);
  }
  // Small jib sail
  if (!compact) {
    for (let y = 3; y < mastH - 2; y++) {
      const f = (y - 3) / (mastH - 5);
      const w = 5.2 * f;
      segment(buf, bx - 1, by - mastH + y, bx - 1 - w, by - mastH + y, 0.72, 4);
    }
    // Little pennant flag
    plot(buf, bx + 1, by - mastH, 0.9, 2);
    plot(buf, bx + 2, by - mastH + Math.sin(t * 8) * 0.4, 0.7, 2);
  }
}

/** Streaking Rocket Dot-Matrix Diorama */
function renderRocketScene(
  buf: DotBuffer,
  t: number,
  compact: boolean,
  ryNorm: number,
  speedMult: number,
  asteroids: { x: number; y: number; r: number }[],
  crashed: boolean
): void {
  const { cols, rows } = buf;

  // Multi-layer star streaks
  const starCount = compact ? 14 : 38;
  for (let i = 0; i < starCount; i++) {
    const layer = i % 3;
    const spd = (8 + layer * 10) * speedMult;
    const sx = ((hash(i, 3.1) * cols - t * spd) % cols + cols) % cols;
    const sy = hash(i, 9.7) * (rows - 1);
    plot(buf, sx, sy, 0.25 + layer * 0.22, i % 7 === 0 ? 3 : 0);
    if (!compact && layer === 2 && speedMult > 1.2) {
      plot(buf, sx + 1.2, sy, 0.2, 4);
    }
  }

  // Asteroids during gameplay
  asteroids.forEach((a) => {
    disc(buf, a.x, a.y, a.r, 0.78, 6);
    if (a.r > 1.6) {
      plot(buf, a.x - 0.5, a.y - 0.5, 0.35, 0);
    }
  });

  // Rocket silhouette
  const rx = compact ? cols * 0.42 : cols * 0.28;
  const ry = rows * ryNorm + Math.sin(t * 3.1) * (compact ? 0.35 : 0.8);
  const s = compact ? 0.48 : 0.95;
  const ink = crashed ? 8 : 0;

  // Flame plume
  const flicker = 0.65 + 0.35 * Math.sin(t * 28);
  const flameLen = (compact ? 4 : 9) * flicker * (speedMult > 1.2 ? 1.25 : 1);
  segment(buf, rx - 5.5 * s, ry, rx - (5.5 + flameLen) * s, ry, 0.95, 2);
  if (!compact) {
    segment(buf, rx - 5.5 * s, ry - 1, rx - (4 + flameLen * 0.65) * s, ry - 1, 0.78, 1);
    segment(buf, rx - 5.5 * s, ry + 1, rx - (4 + flameLen * 0.65) * s, ry + 1, 0.78, 7);
  }

  // Fuselage + nose cone
  drawCapsule(buf, rx - 5 * s, ry, rx + 4 * s, ry, 2.2 * s, 1.9 * s, 0.98, ink);
  drawCapsule(buf, rx + 4 * s, ry, rx + 8.5 * s, ry, 1.7 * s, 0.4 * s, 0.98, crashed ? 8 : 2);
  // Fins
  plot(buf, rx - 5 * s, ry - 3 * s, 0.9, crashed ? 8 : 2);
  plot(buf, rx - 4 * s, ry - 2.3 * s, 0.8, crashed ? 8 : 2);
  plot(buf, rx - 5 * s, ry + 3 * s, 0.9, crashed ? 8 : 2);
  plot(buf, rx - 4 * s, ry + 2.3 * s, 0.8, crashed ? 8 : 2);
  // Porthole window
  if (!compact) {
    plot(buf, rx + 1.5 * s, ry, 0.95, 4);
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

  // Expanding firework blooms
  bursts.forEach((b) => {
    const p = b.age / 1.45;
    if (p >= 1) return;
    const fade = (1 - p) * (1 - p);
    b.sparks.forEach((sp) => {
      const dist = sp.speed * (1 - Math.exp(-b.age * 3.1));
      const sx = b.x + Math.cos(sp.angle) * dist;
      const sy = b.y + Math.sin(sp.angle) * dist + b.age * b.age * (compact ? 2 : 4.6);
      plot(buf, sx, sy, fade * 0.98, b.color);
      if (!compact) {
        const tx = b.x + Math.cos(sp.angle) * Math.max(0, dist - 2.2);
        const ty = b.y + Math.sin(sp.angle) * Math.max(0, dist - 2.2) + b.age * b.age * 3.8;
        plot(buf, tx, ty, fade * 0.42, b.color);
      }
    });
  });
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
    speed: 40,
    spawnTimer: 1.2,
    obstacles: [] as { x: number; h: number }[],
    rocketY: 0.48,
    rocketVy: 0,
    holding: false,
    asteroids: [] as { x: number; y: number; r: number }[],
    bursts: [] as FireworkBurst[],
    burstTimer: 0.4,
    scoreAcc: 0,
    scoreInt: 0,
    fireworkCount: 0,
  });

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
    s.speed = 40;
    s.spawnTimer = 1.05;
    s.obstacles = [];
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
        if (s.jumpY <= 0.1) {
          s.jumpVy = sc === 'horse' ? 38 : 31;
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

      if (phaseRef.current !== 'VIEW' && (e.key === ' ' || e.key === 'ArrowUp' || e.key.toLowerCase() === 'w')) {
        e.preventDefault();
        handleActionDown();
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
      if (e.key === ' ' || e.key === 'ArrowUp' || e.key.toLowerCase() === 'w') {
        simRef.current.holding = false;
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
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssW = 120;
    const cssH = 26;
    canvas.width = cssW * dpr;
    canvas.height = cssH * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const stepX = cssW / cols;
    const stepY = cssH / rows;
    const dotR = Math.min(stepX, stepY) * 0.34;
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
      if (now - last < 50) return; // Calm 20fps for collapsed ambient pill
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      elapsed += dt;

      const idx = Math.floor(elapsed / 7) % SCENES.length;
      const sc = SCENES[idx];
      clearBuffer(buf);

      if (sc === 'horse') {
        renderHorseScene(buf, elapsed, bandRef.current, true, elapsed * 14, 0, elapsed * 9.5, [], false);
      } else if (sc === 'sailboat') {
        renderSailboatScene(buf, elapsed, bandRef.current, true, 0, elapsed * 7, [], false);
      } else if (sc === 'rocket') {
        renderRocketScene(buf, elapsed, true, 0.5, 1.0, [], false);
      } else {
        localBurstTimer -= dt;
        if (localBurstTimer <= 0) {
          localBurstTimer = 1.1 + Math.random() * 0.9;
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

      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, cssW, cssH);

      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const i = y * cols + x;
          const lum = buf.lum[i];
          if (lum <= 0.025) continue;
          ctx.globalAlpha = lum;
          ctx.fillStyle = PALETTE[buf.col[i]];
          ctx.beginPath();
          ctx.arc((x + 0.5) * stepX, (y + 0.5) * stepY, dotR, 0, TAU);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    };

    if (reduced) {
      drawFrame(last + 60);
      window.cancelAnimationFrame(rafId);
      return;
    }

    rafId = window.requestAnimationFrame(drawFrame);
    return () => window.cancelAnimationFrame(rafId);
  }, [isOpen]);

  // Expanded high-density 112×54 dot-matrix diorama & playable game engine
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
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = cssW * dpr;
    canvas.height = cssH * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const stepX = cssW / cols;
    const stepY = cssH / rows;
    const dotR = Math.min(stepX, stepY) * 0.37;

    // Pre-render matte black + 6,048 dim empty matrix dots once into an offscreen canvas
    const gridCanvas = document.createElement('canvas');
    gridCanvas.width = canvas.width;
    gridCanvas.height = canvas.height;
    const gctx = gridCanvas.getContext('2d');
    if (gctx) {
      gctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      gctx.fillStyle = '#000000';
      gctx.fillRect(0, 0, cssW, cssH);
      gctx.globalAlpha = 0.036;
      gctx.fillStyle = '#ffffff';
      gctx.beginPath();
      for (let y = 0; y < rows; y++) {
        const cy = (y + 0.5) * stepY;
        for (let x = 0; x < cols; x++) {
          const cx = (x + 0.5) * stepX;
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
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      elapsed += dt;

      const s = simRef.current;
      const sc = sceneRef.current;
      const ph = phaseRef.current;
      const isPlaying = ph === 'PLAYING';
      const isLost = ph === 'LOST';

      // Advance scene / game simulation
      if (sc === 'horse' || sc === 'sailboat') {
        const targetSpd = isPlaying ? Math.min(72, 42 + s.scoreAcc * 0.04) : isLost ? 0 : 20;
        s.speed += (targetSpd - s.speed) * (1 - Math.exp(-dt / (isLost ? 0.12 : 0.35)));
        s.scrollDist += s.speed * dt;
        s.gaitPhase += dt * (s.jumpY > 0.5 ? 2.4 : 4.2 + s.speed * 0.13);

        if (isPlaying) {
          s.scoreAcc += dt * 10;
          const ni = Math.floor(s.scoreAcc);
          if (ni !== s.scoreInt) {
            s.scoreInt = ni;
            setScore(ni);
            if (ni > 0 && ni % 100 === 0) playCue(soundRef.current, 'score');
          }

          if (s.jumpY > 0 || s.jumpVy > 0) {
            s.jumpVy -= (sc === 'horse' ? 98 : 74) * dt;
            s.jumpY += s.jumpVy * dt;
            if (s.jumpY <= 0) {
              s.jumpY = 0;
              s.jumpVy = 0;
              playCue(soundRef.current, 'land');
            }
          }

          s.spawnTimer -= dt;
          if (s.spawnTimer <= 0) {
            s.obstacles.push({
              x: cols + 4,
              h: sc === 'horse' ? (Math.random() > 0.45 ? 7 : 5) : (Math.random() > 0.5 ? 6 : 4),
            });
            s.spawnTimer = Math.max(0.85, 1.55 - s.scoreAcc * 0.0008) + Math.random() * 0.7;
          }

          const hitX = sc === 'horse' ? cols * 0.26 + 3 : cols * 0.3 + 2;
          for (let i = s.obstacles.length - 1; i >= 0; i--) {
            const ob = s.obstacles[i];
            ob.x -= s.speed * dt * 0.75;
            if (ob.x < -8) {
              s.obstacles.splice(i, 1);
              continue;
            }
            if (Math.abs(ob.x - hitX) < 3.6 && s.jumpY < ob.h - 1.2) {
              phaseRef.current = 'LOST';
              setPhase('LOST');
              playCue(soundRef.current, 'hit');
              break;
            }
          }
        }
      } else if (sc === 'rocket') {
        if (isPlaying) {
          s.scoreAcc += dt * 10;
          const ni = Math.floor(s.scoreAcc);
          if (ni !== s.scoreInt) {
            s.scoreInt = ni;
            setScore(ni);
          }

          s.rocketVy += (s.holding ? -1.9 : 1.75) * dt;
          s.rocketVy = Math.max(-0.95, Math.min(0.95, s.rocketVy));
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
            s.spawnTimer = Math.max(0.45, 0.9 - s.scoreAcc * 0.0005) + Math.random() * 0.4;
          }

          const rx = cols * 0.28 + 1;
          const ry = rows * s.rocketY;
          for (let i = s.asteroids.length - 1; i >= 0; i--) {
            const a = s.asteroids[i];
            a.x -= 48 * dt;
            if (a.x < -8) {
              s.asteroids.splice(i, 1);
              continue;
            }
            if (Math.hypot(a.x - rx, a.y - ry) < a.r + 3.0) {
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
            s.burstTimer = 1.0 + Math.random() * 1.1;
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
        renderHorseScene(buf, elapsed, bandRef.current, false, s.scrollDist, s.jumpY, s.gaitPhase, s.obstacles, isLost);
      } else if (sc === 'sailboat') {
        renderSailboatScene(buf, elapsed, bandRef.current, false, s.jumpY, s.scrollDist, s.obstacles, isLost);
      } else if (sc === 'rocket') {
        renderRocketScene(buf, elapsed, false, s.rocketY, isPlaying ? 1.55 : 1.0, s.asteroids, isLost);
      } else {
        renderFireworksScene(buf, elapsed, false, s.bursts);
      }

      // Single fast blit of cached black background + dim empty dots
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(gridCanvas, 0, 0);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Draw ONLY lit phosphor dots (skips ~5,400 dead cells per frame)
      for (let y = 0; y < rows; y++) {
        const cy = (y + 0.5) * stepY;
        const rowOff = y * cols;
        for (let x = 0; x < cols; x++) {
          const i = rowOff + x;
          const lum = buf.lum[i];
          if (lum <= 0.025) continue;
          ctx.globalAlpha = lum;
          ctx.fillStyle = PALETTE[buf.col[i]];
          ctx.beginPath();
          ctx.arc((x + 0.5) * stepX, cy, dotR, 0, TAU);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isOpen, launchFirework]);

  return (
    <div className="pointer-events-none fixed inset-x-0 top-[13px] sm:top-[16px] lg:top-[22px] z-50 flex justify-center px-3 no-print">
      <div
        ref={shellRef}
        data-open={isOpen ? 'true' : 'false'}
        className={`dot-pill-shell pointer-events-auto relative overflow-hidden bg-black text-white transition-[width,border-radius,box-shadow] duration-300 ${
          isOpen
            ? 'w-[min(368px,calc(100vw-20px))] rounded-[26px]'
            : 'w-[106px] sm:w-[138px] lg:w-[144px] rounded-full'
        }`}
      >
        {!isOpen ? (
          <button
            type="button"
            onClick={() => {
              playCue(soundEnabled, 'tap');
              onToggleOpen();
            }}
            aria-label="Open dot display"
            title="Tap for games"
            className="flex h-[28px] sm:h-[32px] w-full items-center justify-center px-2.5 sm:px-3 cursor-pointer transition-transform duration-150 active:scale-96"
          >
            <canvas
              ref={idleCanvasRef}
              aria-hidden="true"
              className="block h-[21px] w-[88px] sm:h-[26px] sm:w-[120px]"
            />
          </button>
        ) : (
          <div className="relative select-none">
            <canvas
              ref={liveCanvasRef}
              onPointerDown={(e) => {
                if (phase !== 'VIEW') {
                  handleActionDown(e.clientX, e.clientY);
                } else {
                  setSceneIdx((prev) => (prev + 1) % SCENES.length);
                  playCue(soundEnabled, 'tap');
                }
              }}
              onPointerUp={() => {
                simRef.current.holding = false;
              }}
              onPointerLeave={() => {
                simRef.current.holding = false;
              }}
              aria-label={phase === 'VIEW' ? `${SCENE_LABELS[scene]} scene — tap to cycle` : `${SCENE_LABELS[scene]} game`}
              className="block w-full aspect-[112/54] touch-none cursor-pointer"
            />

            {/* Quiet Top Overlay (Scene Name + Live IST Clock when viewing, Score when playing) */}
            {phase === 'VIEW' ? (
              <div className="pointer-events-none absolute top-3 left-4 flex items-center gap-2.5 text-[11px] leading-none text-white/70">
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
                <span className="pointer-events-none absolute top-3 left-4 font-mono-code text-[11px] font-medium tabular-nums text-[#f4f4f2]/90">
                  {String(score).padStart(4, '0')}
                </span>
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
                  className="absolute top-2.5 right-2.5 flex size-7 items-center justify-center rounded-full bg-white/[0.11] text-white/80 transition-colors hover:bg-white/[0.20] hover:text-white cursor-pointer"
                >
                  <X className="size-3.5" strokeWidth={2.4} aria-hidden="true" />
                </button>
              </>
            )}

            {/* Minimal Bottom Corner Controls while Viewing (exact adenekan.me placement) */}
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
                  className="absolute bottom-2.5 left-3 flex size-7 items-center justify-center rounded-full bg-white/[0.12] text-white/85 transition-colors hover:bg-white/[0.22] hover:text-white active:scale-92 cursor-pointer"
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
                  className="absolute bottom-2.5 right-3 flex size-7 items-center justify-center rounded-full bg-white/[0.12] text-white/90 transition-colors hover:bg-white/[0.22] hover:text-white active:scale-92 cursor-pointer"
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
                <span className="font-mono-code text-[11px] font-medium tracking-[0.14em] text-[#ff4a3a]">
                  {SCENE_LOST_LABEL[scene]}
                </span>
                <span className="font-mono-code text-[10px] tracking-[0.08em] text-[#f4f4f2]/75 tabular-nums">
                  {score} · tap to replay
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
