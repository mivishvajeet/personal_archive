import React, { useEffect, useRef, useState } from 'react';

interface WaveHeaderProps {
  theme: 'dark' | 'light';
}

// 4x4 Bayer threshold matrix for crisp pixelated fluid waves
const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

export const WaveHeader: React.FC<WaveHeaderProps> = ({ theme }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let isVisible = true;
    let rafId = 0;
    let t = 0;

    const W = 192;
    const H = 44;
    canvas.width = W;
    canvas.height = H;

    const drawFrame = (time: number) => {
      const imgData = ctx.createImageData(W, H);
      const data = imgData.data;

      for (let y = 0; y < H; y++) {
        const ny = y / H;
        for (let x = 0; x < W; x++) {
          const nx = x / W;
          const w1 = Math.sin(nx * 6.2 + time * 0.9) * 0.17;
          const w2 = Math.sin(nx * 11.5 - time * 0.65 + ny * 3.1) * 0.11;
          const w3 = Math.cos((nx - ny * 0.5) * 4.8 + time * 0.45) * 0.12;

          const verticalFade = Math.max(0, 1 - Math.pow(ny, 1.32) * 1.06);
          const intensity = Math.max(0, Math.min(1, (0.48 + w1 + w2 + w3) * verticalFade));

          const threshold = (BAYER_4X4[y & 3][x & 3] + 0.5) / 16;
          if (intensity > threshold) {
            const idx = (y * W + x) * 4;
            const crest = intensity > 0.62;
            if (theme === 'dark') {
              // Warm silver-white & gentle amber gold crests (zero blue overload)
              data[idx] = crest ? 245 : 212;
              data[idx + 1] = crest ? 196 : 212;
              data[idx + 2] = crest ? 120 : 218;
              data[idx + 3] = crest ? 120 : 88;
            } else {
              data[idx] = 18;
              data[idx + 1] = 18;
              data[idx + 2] = 22;
              data[idx + 3] = crest ? 86 : 64;
            }
          }
        }
      }
      ctx.putImageData(imgData, 0, 0);
    };

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            ([entry]) => {
              isVisible = entry.isIntersecting;
            },
            { rootMargin: '80px 0px' }
          )
        : null;
    if (observer) observer.observe(stage);

    drawFrame(0);
    if (reducedMotion) {
      return () => {
        if (observer) observer.disconnect();
      };
    }

    let last = performance.now();
    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      if (!isVisible) return;
      if (now - last < 42) return;
      const dt = (now - last) / 1000;
      last = now;
      t += dt;
      drawFrame(t);
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      if (observer) observer.disconnect();
    };
  }, [theme]);

  return (
    <div
      ref={stageRef}
      className="relative isolate w-full h-[136px] sm:h-[164px] overflow-hidden bg-[var(--bg-canvas)] select-none"
      role="img"
      aria-label="Animated dithered wave header"
    >
      {/* Existing Nocturne stippled texture subtly layered underneath */}
      {!imageError && (
        <picture
          className={`pointer-events-none absolute inset-0 block ${
            theme === 'dark'
              ? 'mix-blend-screen opacity-28'
              : 'mix-blend-multiply opacity-20'
          }`}
          aria-hidden="true"
        >
          <source srcSet="/wallpapers/nocturne/nocturne-1.avif" type="image/avif" />
          <img
            src="/wallpapers/nocturne/nocturne-1.webp"
            alt=""
            width={1200}
            height={672}
            loading="eager"
            decoding="async"
            fetchPriority="high"
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className={`w-full h-full object-cover object-center nocturne-anim-a ${
              theme === 'light'
                ? 'invert contrast-[1.8] brightness-[1.08] grayscale'
                : 'contrast-[1.08] grayscale'
            }`}
          />
        </picture>
      )}

      {/* Pixelated Bayer-dithered fluid wave canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="relative z-10 block w-full h-full"
        style={{ imageRendering: 'pixelated' }}
      />

      {/* Seamless dissolve into page background at the bottom edge */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-16"
        style={{
          background:
            theme === 'dark'
              ? 'linear-gradient(180deg, transparent 0%, #0d0e11 100%)'
              : 'linear-gradient(180deg, transparent 0%, #ffffff 100%)',
        }}
        aria-hidden="true"
      />
    </div>
  );
};
