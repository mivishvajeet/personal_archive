import React, { useEffect, useRef, useState } from 'react';

interface WaveHeaderProps {
  theme: 'dark' | 'light';
}

// Refined architectural ASCII density ramp tuned for Geist Mono even optical weight
// (Eleven characters doing the job a 4MB looping video usually gets hired for.)
const ASCII_RAMP = '  ·.,:;-~=+*#%@';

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

    // Pointer ripple state for subtle interactive flow across the ASCII field
    let pointerX = -1;
    let pointerY = -1;
    let pointerStrength = 0;

    let cssW = 768;
    let cssH = 164;
    let dpr = 1;
    let cachedRect: DOMRect | null = null;

    // Precomputed color lookup tables aligned with adenekan.me warm obsidian + crisp white crest accent
    const isDark = theme === 'dark';
    const COLOR_LEVELS = 16;
    const colorLut: string[] = Array.from({ length: COLOR_LEVELS }, (_, i) => {
      const clamped = (i + 0.5) / COLOR_LEVELS;
      const isPeak = clamped > 0.78;
      const isCrest = clamped > 0.62;
      const isMid = clamped > 0.4;
      if (isDark) {
        if (isPeak) return `rgba(244, 244, 241, ${(0.76 + clamped * 0.22).toFixed(2)})`;
        if (isCrest) return `rgba(220, 219, 214, ${(0.52 + clamped * 0.30).toFixed(2)})`;
        if (isMid) return `rgba(176, 175, 170, ${(0.28 + clamped * 0.30).toFixed(2)})`;
        return `rgba(115, 114, 109, ${(0.14 + clamped * 0.26).toFixed(2)})`;
      }
      if (isPeak) return `rgba(20, 20, 19, ${(0.72 + clamped * 0.22).toFixed(2)})`;
      if (isCrest) return `rgba(20, 20, 19, ${(0.44 + clamped * 0.28).toFixed(2)})`;
      if (isMid) return `rgba(24, 24, 27, ${(0.22 + clamped * 0.30).toFixed(2)})`;
      return `rgba(113, 113, 122, ${(0.14 + clamped * 0.20).toFixed(2)})`;
    });

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      cachedRect = stage.getBoundingClientRect();
      cssW = Math.max(300, Math.round(cachedRect.width));
      cssH = Math.max(136, Math.round(cachedRect.height));
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const fontSize = cssW < 520 ? 9 : 10;
      ctx.font = `500 ${fontSize}px "Geist Mono", ui-monospace, SFMono-Regular, monospace`;
      ctx.textBaseline = 'top';
    };

    resize();

    const drawAsciiFrame = (time: number) => {
      ctx.clearRect(0, 0, cssW, cssH);

      const cellW = cssW < 520 ? 7.4 : 8.2;
      const cellH = cssW < 520 ? 9.6 : 10.2;
      const cols = Math.ceil(cssW / cellW);
      const rows = Math.ceil(cssH / cellH);

      const maxIdx = ASCII_RAMP.length - 1;
      const aspect = cssH / cssW;
      let lastColorIdx = -1;

      pointerStrength *= 0.94;

      for (let r = 0; r < rows; r++) {
        const ny = r / rows;
        // Soft bottom dissolve so the field melts cleanly into the canvas
        const verticalFade = Math.max(0, 1 - Math.pow(ny, 1.38) * 1.12);
        if (verticalFade <= 0.03) continue;

        const y = r * cellH;
        const cosNyTerm = Math.cos(ny * 3.4 - time * 0.34);

        for (let c = 0; c < cols; c++) {
          const nx = c / cols;
          // Gentle horizontal vignette so left/right edges dissolve gracefully
          const edgeDist = Math.min(nx, 1 - nx);
          const horizFade = edgeDist < 0.09 ? edgeDist / 0.09 : 1;
          const mask = verticalFade * (0.35 + 0.65 * horizFade);

          const x = c * cellW;

          // Smooth multi-octave contour field with subtle ridge filaments
          const w1 = Math.sin(nx * 7.8 + time * 0.72 + cosNyTerm) * 0.23;
          const w2 = Math.cos(nx * 14.2 - time * 0.56 + ny * 5.2) * 0.13;
          const w3 = Math.sin((nx * 1.25 - ny * 0.78) * 10.4 + time * 0.42) * 0.12;
          const ridgeField = Math.sin(nx * 9.5 + ny * 6.5 - time * 0.6);
          const contour = Math.pow(Math.abs(Math.sin(ridgeField * 3.14)), 6) * 0.16;

          let ripple = 0;
          if (pointerStrength > 0.01 && pointerX >= 0) {
            const dx = nx - pointerX;
            const dy = (ny - pointerY) * aspect;
            const dist2 = dx * dx + dy * dy;
            if (dist2 < 0.0625) {
              const dist = Math.sqrt(dist2);
              ripple =
                Math.sin(dist * 44 - time * 4.4) *
                Math.exp(-dist * 9.5) *
                0.32 *
                pointerStrength;
            }
          }

          const raw = (0.43 + w1 + w2 + w3 + contour + ripple) * mask;
          const clamped = raw <= 0 ? 0 : raw >= 0.999 ? 0.999 : raw;
          const charIdx = (clamped * maxIdx) | 0;
          if (charIdx <= 0) continue;

          const colorIdx = (clamped * COLOR_LEVELS) | 0;
          if (colorIdx !== lastColorIdx) {
            ctx.fillStyle = colorLut[colorIdx];
            lastColorIdx = colorIdx;
          }

          ctx.fillText(ASCII_RAMP[charIdx], x, y);
        }
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = cachedRect ?? stage.getBoundingClientRect();
      pointerX = (e.clientX - rect.left) / rect.width;
      pointerY = (e.clientY - rect.top) / rect.height;
      pointerStrength = 1;
    };

    const onPointerLeave = () => {
      pointerX = -1;
      pointerY = -1;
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

    const onResize = () => {
      resize();
      drawAsciiFrame(t);
    };

    window.addEventListener('resize', onResize, { passive: true });
    stage.addEventListener('pointermove', onPointerMove, { passive: true });
    stage.addEventListener('pointerleave', onPointerLeave);

    drawAsciiFrame(0);
    if (reducedMotion) {
      return () => {
        window.removeEventListener('resize', onResize);
        stage.removeEventListener('pointermove', onPointerMove);
        stage.removeEventListener('pointerleave', onPointerLeave);
        if (observer) observer.disconnect();
      };
    }

    let last = performance.now();
    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      if (!isVisible || document.hidden) {
        last = now;
        return;
      }
      if (now - last < 42) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt;
      drawAsciiFrame(t);
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      stage.removeEventListener('pointermove', onPointerMove);
      stage.removeEventListener('pointerleave', onPointerLeave);
      if (observer) observer.disconnect();
    };
  }, [theme]);

  return (
    <div
      ref={stageRef}
      className="relative isolate w-full h-[148px] sm:h-[178px] overflow-hidden bg-[var(--bg-canvas)] select-none"
      role="img"
      aria-label="Animated high-detail ASCII topographic wave banner"
    >
      {/* Existing Nocturne stippled texture softly layered underneath (zero blend-mode lag) */}
      {!imageError && (
        <picture
          className={`pointer-events-none absolute inset-0 block ${
            theme === 'dark' ? 'opacity-[0.14]' : 'opacity-[0.07]'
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
            className={`w-full h-full object-cover object-center ${
              theme === 'light'
                ? 'invert contrast-[1.8] brightness-[1.08] grayscale'
                : 'contrast-[1.08] grayscale'
            }`}
          />
        </picture>
      )}

      {/* High-DPI Crisp Topographic ASCII Field */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="relative z-10 block w-full h-full"
      />

      {/* Seamless dissolve into page background along bottom & side edges */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-16"
        style={{
          background:
            theme === 'dark'
              ? 'linear-gradient(180deg, transparent 0%, #0e0e0d 100%)'
              : 'linear-gradient(180deg, transparent 0%, #ffffff 100%)',
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-y-0 left-0 z-20 w-10"
        style={{
          background:
            theme === 'dark'
              ? 'linear-gradient(90deg, #0e0e0d 0%, transparent 100%)'
              : 'linear-gradient(90deg, #ffffff 0%, transparent 100%)',
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-y-0 right-0 z-20 w-10"
        style={{
          background:
            theme === 'dark'
              ? 'linear-gradient(270deg, #0e0e0d 0%, transparent 100%)'
              : 'linear-gradient(270deg, #ffffff 0%, transparent 100%)',
        }}
        aria-hidden="true"
      />
    </div>
  );
};
