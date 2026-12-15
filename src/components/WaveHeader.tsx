import React, { useEffect, useRef, useState } from 'react';

interface WaveHeaderProps {
  theme: 'dark' | 'light';
}

// 4x4 Bayer threshold matrix for crisp monochrome stippled/dithered fluid waves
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

    // Low-resolution pixelated grid (image-rendering: pixelated) just like akoder.xyz
    const W = 192;
    const H = 44;
    canvas.width = W;
    canvas.height = H;

    const drawFrame = (time: number) => {
      const imgData = ctx.createImageData(W, H);
      const data = imgData.data;

      // Monochrome ink dot color matching light/dark foreground
      const r = theme === 'dark' ? 245 : 18;
      const g = theme === 'dark' ? 245 : 18;
      const b = theme === 'dark' ? 248 : 22;

      for (let y = 0; y < H; y++) {
        const ny = y / H;
        for (let x = 0; x < W; x++) {
          const nx = x / W;
          // Multi-harmonic fluid wave surface
          const w1 = Math.sin(nx * 6.2 + time * 0.9) * 0.16;
          const w2 = Math.sin(nx * 11.5 - time * 0.65 + ny * 3.1) * 0.1;
          const w3 = Math.cos((nx - ny * 0.5) * 4.8 + time * 0.45) * 0.12;

          // Fade density cleanly from top edge down toward the hero title
          const verticalFade = Math.max(0, 1 - Math.pow(ny, 1.35) * 1.08);
          const intensity = Math.max(0, Math.min(1, (0.48 + w1 + w2 + w3) * verticalFade));

          const threshold = (BAYER_4X4[y & 3][x & 3] + 0.5) / 16;
          if (intensity > threshold) {
            const idx = (y * W + x) * 4;
            data[idx] = r;
            data[idx + 1] = g;
            data[idx + 2] = b;
            data[idx + 3] = theme === 'dark' ? 92 : 76;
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
      // Smooth ~24fps dithered motion to keep CPU ultra-light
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
      aria-label="Animated monochrome dithered wave header"
    >
      {/* Existing Nocturne stippled texture softly layered into the wave stage */}
      {!imageError && (
        <picture
          className={`pointer-events-none absolute inset-0 block ${
            theme === 'dark'
              ? 'mix-blend-screen opacity-35'
              : 'mix-blend-multiply opacity-25'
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
                ? 'invert contrast-[1.85] brightness-[1.08] grayscale'
                : 'contrast-[1.1] grayscale'
            }`}
          />
        </picture>
      )}

      {/* Pixelated Bayer-dithered fluid wave canvas (Akoder signature header) */}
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
              ? 'linear-gradient(180deg, transparent 0%, #0a0a0a 100%)'
              : 'linear-gradient(180deg, transparent 0%, #ffffff 100%)',
        }}
        aria-hidden="true"
      />
    </div>
  );
};
