import React, { useEffect, useRef } from 'react';

interface RotatingEarthCanvasProps {
  theme: 'dark' | 'light';
  paused?: boolean;
}

// 4x4 Ordered Bayer dithering matrix for the pixelated Earth horizon
const BAYER_4X4 = [
  0, 8, 2, 10,
  12, 4, 14, 6,
  3, 11, 1, 9,
  15, 7, 13, 5,
];

// 4-tone planetary palette (deep, ocean, light, cloud)
const EARTH_PALETTE: [number, number, number][] = [
  [19, 54, 103],   // --footer-earth-deep
  [35, 112, 190],  // --footer-earth-ocean
  [169, 220, 249], // --footer-earth-light
  [246, 251, 255], // --footer-earth-cloud
];

// Detailed global continent & island polygons [lon, lat] for crisp real-world geography
const LAND_POLYGONS: [number, number][][] = [
  // North America
  [
    [-168, 66], [-161, 70], [-152, 71], [-138, 69], [-125, 70], [-110, 68],
    [-95, 68], [-88, 63], [-82, 63], [-79, 55], [-77, 62], [-66, 60],
    [-56, 52], [-61, 46], [-66, 44], [-70, 42], [-75, 38], [-76, 35],
    [-81, 31], [-80, 25], [-82, 25], [-83, 29], [-89, 29], [-95, 29],
    [-97, 26], [-97, 21], [-94, 18], [-90, 21], [-87, 21], [-88, 16],
    [-83, 15], [-83, 10], [-78, 8], [-80, 7], [-85, 10], [-92, 14],
    [-98, 16], [-105, 20], [-109, 24], [-112, 29], [-114, 31], [-110, 24],
    [-112, 25], [-117, 32], [-121, 35], [-123, 39], [-124, 44], [-124, 49],
    [-129, 53], [-136, 58], [-147, 60], [-153, 58], [-162, 56], [-165, 60],
    [-166, 64],
  ],
  // Baffin & Canadian Arctic Islands
  [[-84, 70], [-74, 73], [-64, 67], [-66, 62], [-76, 64], [-82, 68]],
  [[-118, 72], [-104, 73], [-102, 69], [-114, 69]],
  // Cuba & Hispaniola
  [[-84, 22], [-78, 22], [-74, 20], [-79, 20], [-83, 21]],
  [[-74, 19], [-69, 19], [-68, 18], [-73, 18]],
  // Greenland
  [
    [-52, 60], [-44, 60], [-36, 65], [-26, 70], [-19, 76], [-23, 82],
    [-38, 83], [-56, 81], [-67, 77], [-58, 72], [-53, 66],
  ],
  // Iceland
  [[-24, 65], [-18, 66], [-14, 65], [-16, 63], [-22, 64]],
  // South America
  [
    [-79, 9], [-75, 11], [-70, 12], [-62, 10], [-52, 5], [-49, 0],
    [-41, -3], [-35, -6], [-35, -10], [-39, -15], [-41, -22], [-48, -26],
    [-52, -33], [-58, -38], [-64, -41], [-66, -47], [-68, -54], [-72, -55],
    [-75, -48], [-73, -38], [-71, -28], [-71, -18], [-77, -12], [-81, -5],
    [-80, 1], [-77, 6],
  ],
  // Europe (Iberia, Italy, Greece, Scandinavia)
  [
    [-9, 37], [-9, 43], [-2, 43], [-4, 48], [2, 51], [6, 53], [9, 55],
    [11, 57], [9, 58], [5, 61], [10, 64], [15, 68], [23, 71], [31, 70],
    [40, 67], [46, 67], [60, 69], [60, 52], [48, 46], [40, 44], [36, 46],
    [30, 46], [28, 41], [24, 38], [22, 37], [20, 40], [15, 44], [13, 45],
    [16, 41], [18, 40], [16, 38], [14, 40], [10, 44], [6, 43], [3, 42],
    [0, 38], [-5, 36],
  ],
  // UK & Ireland
  [[-5, 50], [1, 51], [2, 53], [-2, 56], [-4, 58], [-6, 57], [-4, 53]],
  [[-10, 52], [-6, 52], [-6, 55], [-9, 55]],
  // Africa
  [
    [-17, 15], [-16, 21], [-12, 28], [-6, 36], [3, 37], [11, 37], [12, 33],
    [20, 32], [25, 32], [32, 31], [34, 28], [38, 21], [43, 12], [51, 11],
    [49, 6], [42, -1], [40, -10], [40, -16], [35, -21], [33, -26], [28, -33],
    [20, -35], [18, -33], [15, -26], [12, -16], [12, -6], [9, 0], [9, 4],
    [3, 6], [-4, 5], [-8, 5], [-13, 9], [-16, 12],
  ],
  // Madagascar
  [[44, -25], [47, -25], [50, -15], [49, -12], [46, -16], [44, -20]],
  // Arabia + Asia + India + SE Asia
  [
    [35, 31], [36, 37], [27, 40], [36, 42], [42, 42], [49, 40], [53, 46],
    [60, 52], [60, 69], [72, 72], [88, 74], [106, 77], [126, 73], [146, 71],
    [172, 67], [178, 65], [164, 60], [160, 52], [156, 55], [142, 55],
    [140, 48], [134, 43], [129, 39], [129, 35], [126, 35], [126, 39],
    [122, 40], [119, 38], [122, 37], [120, 34], [122, 31], [120, 26],
    [115, 22], [109, 20], [108, 16], [109, 12], [105, 9], [101, 13],
    [100, 12], [103, 2], [101, 4], [99, 10], [98, 16], [94, 17], [92, 21],
    [89, 22], [86, 20], [82, 16], [80, 13], [79, 9], [77.5, 8], [76, 10],
    [74, 15], [72.5, 20], [70, 22], [68.5, 23], [67, 25], [61, 25], [57, 26],
    [52, 29], [48, 30], [50, 26], [56, 24], [60, 22], [54, 17], [45, 13],
    [43, 13], [40, 20], [35, 28],
  ],
  // Sri Lanka
  [[79.7, 9.6], [81.7, 8.2], [81.2, 6.0], [79.8, 6.8]],
  // Taiwan
  [[120.2, 22.5], [121.8, 25.2], [121.6, 22.8]],
  // Japan
  [
    [130, 31], [132, 33], [136, 34], [140, 35], [141, 38], [141, 41],
    [145, 44], [142, 45], [140, 42], [139, 39], [136, 36], [131, 34],
  ],
  // Sumatra & Java
  [[95, 5], [100, 2], [105, -6], [114, -8], [114, -7], [106, -5], [99, 0]],
  // Borneo
  [[109, 1], [115, 6], [119, 4], [117, -3], [111, -3]],
  // Philippines
  [[120, 18], [123, 16], [126, 8], [122, 7], [120, 14]],
  // New Guinea
  [[132, -2], [141, -3], [150, -10], [146, -10], [138, -7], [132, -4]],
  // Australia & Tasmania
  [
    [114, -22], [122, -17], [129, -14], [136, -12], [142, -11], [146, -18],
    [153, -26], [151, -34], [146, -38], [138, -36], [131, -32], [122, -34],
    [115, -34], [114, -27],
  ],
  [[144.5, -41], [148.2, -41], [147.2, -43.4], [145.2, -42.8]],
  // New Zealand
  [[167, -46], [172, -43], [178, -37], [174, -35], [172, -41], [166, -45]],
];

const MASK_W = 720;
const MASK_H = 360;
let landAlphaCache: Uint8ClampedArray | null = null;

function getLandMaskData(): Uint8ClampedArray {
  if (landAlphaCache) return landAlphaCache;
  const off = document.createElement('canvas');
  off.width = MASK_W;
  off.height = MASK_H;
  const ctx = off.getContext('2d', { willReadFrequently: true })!;
  ctx.fillStyle = '#ffffff';
  for (let p = 0; p < LAND_POLYGONS.length; p++) {
    const poly = LAND_POLYGONS[p];
    ctx.beginPath();
    for (let i = 0; i < poly.length; i++) {
      const x = ((poly[i][0] + 180) / 360) * MASK_W;
      const y = ((90 - poly[i][1]) / 180) * MASK_H;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill('evenodd');
  }
  landAlphaCache = ctx.getImageData(0, 0, MASK_W, MASK_H).data;
  return landAlphaCache;
}

function packPalette(): Uint32Array {
  const buf = new ArrayBuffer(4);
  new Uint32Array(buf)[0] = 0x11223344;
  const isLittleEndian = new Uint8Array(buf)[0] === 0x44;
  return new Uint32Array(
    EARTH_PALETTE.map(([r, g, b]) =>
      isLittleEndian
        ? ((0xff000000 | (b << 16) | (g << 8) | r) >>> 0)
        : (((r << 24) | (g << 16) | (b << 8) | 0xff) >>> 0)
    )
  );
}

export const RotatingEarthCanvas: React.FC<RotatingEarthCanvasProps> = ({ paused = false }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const syncPlaybackRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    syncPlaybackRef.current?.();
  }, [paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let landData: Uint8ClampedArray | null = null;
    const palette = packPalette();
    const C_DEEP = palette[0];
    const C_OCEAN = palette[1];
    const C_LIGHT = palette[2];
    const C_CLOUD = palette[3];

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let rafId = 0;
    let isVisible = false;
    let initialized = false;
    let lastTimestamp = 0;
    let elapsedMs = 0;

    let imgData: ImageData | null = null;
    let pixels32: Uint32Array | null = null;

    // Precomputed orthographic sphere pixel LUT
    let count = 0;
    let pixIdx = new Int32Array(0);
    let lonArr = new Float32Array(0);
    let cloudTerm1 = new Float32Array(0);
    let cloudTerm2 = new Float32Array(0);
    let cloudTerm3 = new Float32Array(0);
    let cloudTerm4 = new Float32Array(0);
    let terrainTerm = new Float32Array(0);
    let rowOffset = new Int32Array(0);
    let lightArr = new Float32Array(0);
    let bayerArr = new Float32Array(0);
    let rimArr = new Float32Array(0);

    const INV_TWO_PI = 1 / (2 * Math.PI);

    const buildLUT = (w: number, h: number) => {
      const r = 0.68 * w;
      const cy = h + Math.sqrt(r * r - (w * w) / 4);
      const cx = w / 2;
      const maxLen = w * h;

      const tPix = new Int32Array(maxLen);
      const tLon = new Float32Array(maxLen);
      const tC1 = new Float32Array(maxLen);
      const tC2 = new Float32Array(maxLen);
      const tC3 = new Float32Array(maxLen);
      const tC4 = new Float32Array(maxLen);
      const tTer = new Float32Array(maxLen);
      const tRow = new Int32Array(maxLen);
      const tLit = new Float32Array(maxLen);
      const tBay = new Float32Array(maxLen);
      const tRim = new Float32Array(maxLen);

      let n = 0;
      for (let y = 0; y < h; y++) {
        const ty = (cy - y) / r;
        const ty2 = ty * ty;
        const bayerRow = (y & 3) * 4;
        const yOff = y * w;

        for (let x = 0; x < w; x++) {
          const dx = (x - cx) / r;
          const dist2 = dx * dx + ty2;
          if (dist2 >= 1) continue;

          const dz = Math.sqrt(1 - dist2);
          // 48.6° forward tilt & lighting
          const lat = Math.asin(0.66 * ty - 0.75 * dz);
          const lon = Math.atan2(dx, 0.75 * ty + 0.66 * dz);
          const maskY = Math.min(MASK_H - 1, Math.max(0, Math.floor((0.5 - lat / Math.PI) * MASK_H)));
          const lit = Math.max(0, Math.min(1, 0.22 + 0.4 * dx + 0.06 * ty + 0.4 * dz));
          const bayer = (BAYER_4X4[bayerRow + (x & 3)] + 0.5) / 16;
          const rim = Math.min(1, 3.5 * dz);

          tPix[n] = yOff + x;
          tLon[n] = lon;
          tC1[n] = 1.7 * Math.sin(17 * lat);
          tC2[n] = 36 * lat;
          tC3[n] = 23 * lat;
          tC4[n] = 53 * lat;
          tTer[n] = 0.05 * Math.sin(29 * lat);
          tRow[n] = maskY * MASK_W;
          tLit[n] = lit;
          tBay[n] = bayer;
          tRim[n] = rim;
          n++;
        }
      }

      count = n;
      pixIdx = tPix.subarray(0, n);
      lonArr = tLon.subarray(0, n);
      cloudTerm1 = tC1.subarray(0, n);
      cloudTerm2 = tC2.subarray(0, n);
      cloudTerm3 = tC3.subarray(0, n);
      cloudTerm4 = tC4.subarray(0, n);
      terrainTerm = tTer.subarray(0, n);
      rowOffset = tRow.subarray(0, n);
      lightArr = tLit.subarray(0, n);
      bayerArr = tBay.subarray(0, n);
      rimArr = tRim.subarray(0, n);
    };

    const render = () => {
      if (!landData || canvas.width <= 1 || canvas.height <= 1 || !imgData || !pixels32) return;
      pixels32.fill(0);

      // Start facing India/Asia (~1.25 rad offset) and rotate smoothly west-to-east
      const rot = 1.25 - 0.000042 * elapsedMs;

      for (let i = 0; i < count; i++) {
        const lon = lonArr[i] + rot;
        const tx = Math.floor((((lon * INV_TWO_PI + 1.5) % 1) + 1) % 1 * MASK_W);
        const isLand = landData[(rowOffset[i] + tx) * 4 + 3] > 0;

        const cloudWave =
          Math.sin(14 * lon + cloudTerm1[i]) +
          0.65 * Math.sin(cloudTerm2[i] + 5 * lon) +
          0.3 * Math.sin(31 * lon - cloudTerm3[i]) +
          0.16 * Math.sin(71 * lon + cloudTerm4[i]);

        const lit = lightArr[i];
        const terrain = Math.sin(24 * lon) * terrainTerm[i];
        const tone = Math.min(
          0.99,
          0.8 * lit + (isLand ? 0.12 + terrain : 0) + Math.max(0, Math.min(0.12, (cloudWave - 0.8) * 0.12))
        );

        const bayer = bayerArr[i];
        // Crisp ordered Bayer fade-to-transparent along the planetary limb
        if (bayer > rimArr[i] * Math.min(1, 0.48 + 0.75 * tone)) continue;

        const level = Math.floor(3 * tone + bayer);
        const colorIdx =
          cloudWave > 1.5 && lit > 0.58
            ? 3
            : isLand
              ? Math.min(2, Math.max(1, level + 1))
              : Math.min(1, level);

        pixels32[pixIdx[i]] =
          colorIdx === 0 ? C_DEEP : colorIdx === 1 ? C_OCEAN : colorIdx === 2 ? C_LIGHT : C_CLOUD;
      }

      ctx.putImageData(imgData, 0, 0);
    };

    const syncSize = () => {
      if (!initialized) return;
      const rect = canvas.getBoundingClientRect();
      // Exact 2x crisp pixelated Bayer canvas resolution
      const w = Math.max(1, Math.round(rect.width / 2));
      const h = Math.max(1, Math.round(rect.height / 2));
      if (!imgData || canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        imgData = ctx.createImageData(w, h);
        pixels32 = new Uint32Array(imgData.data.buffer);
        buildLUT(w, h);
      }
      render();
    };

    const ensureInitialized = () => {
      if (initialized) return;
      initialized = true;
      landData = getLandMaskData();
      syncSize();
    };

    const tick = (now: number) => {
      if (!isVisible || pausedRef.current || document.hidden || reducedMotionQuery.matches) {
        rafId = 0;
        lastTimestamp = 0;
        return;
      }
      if (now - lastTimestamp >= 45) {
        if (lastTimestamp) {
          elapsedMs += Math.min(now - lastTimestamp, 100);
        }
        lastTimestamp = now;
        render();
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const syncPlayback = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastTimestamp = 0;
      if (!initialized) return;
      if (!isVisible || pausedRef.current || document.hidden || reducedMotionQuery.matches) {
        if (!pausedRef.current) render();
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    };
    syncPlaybackRef.current = syncPlayback;

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible && !pausedRef.current) ensureInitialized();
        syncPlayback();
      },
      { rootMargin: '360px 0px' }
    );
    const ro = new ResizeObserver(() => {
      if (!pausedRef.current) syncSize();
    });

    io.observe(canvas);
    ro.observe(canvas);
    reducedMotionQuery.addEventListener('change', syncPlayback);
    document.addEventListener('visibilitychange', syncPlayback);

    return () => {
      syncPlaybackRef.current = null;
      if (rafId) window.cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      reducedMotionQuery.removeEventListener('change', syncPlayback);
      document.removeEventListener('visibilitychange', syncPlayback);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 block h-full w-full"
      style={{ imageRendering: 'pixelated' }}
    />
  );
};
