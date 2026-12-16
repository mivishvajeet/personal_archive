import React, { useEffect, useRef, useState } from 'react';

interface WaveHeaderProps {
  theme: 'dark' | 'light';
}

// Rich 15-level architectural ASCII density ramp for crisp topographic wave detail
const ASCII_RAMP = '  .·,:;-~=+*#%@';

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

    // Precomputed color lookup tables (eliminates ~40k string allocations/sec during animation)
    const isDark = theme === 'dark';
    const COLOR_LEVELS = 16;
    const colorLut: string[] = Array.from({ length: COLOR_LEVELS }, (_, i) => {
      const clamped = (i + 0.5) / COLOR_LEVELS;
      const isCrest = clamped > 0.68;
      const isMid = clamped > 0.44;
      if (isDark) {
        if (isCrest) return `rgba(240, 165, 66, ${(0.62 + clamped * 0.34).toFixed(2)})`;
        if (isMid) return `rgba(218, 222, 232, ${(0.34 + clamped * 0.42).toFixed(2)})`;
        return `rgba(130, 138, 156, ${(0.22 + clamped * 0.32).toFixed(2)})`;
      }
      if (isCrest) return `rgba(20, 71, 230, ${(0.52 + clamped * 0.34).toFixed(2)})`;
      if (isMid) return `rgba(24, 24, 27, ${(0.3 + clamped * 0.4).toFixed(2)})`;
      return `rgba(113, 113, 122, ${(0.2 + clamped * 0.3).toFixed(2)})`;
    });

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      cachedRect = stage.getBoundingClientRect();
      cssW = Math.max(300, Math.round(cachedRect.width));
      cssH = Math.max(136, Math.round(cachedRect.height));
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const drawAsciiFrame = (time: number) => {
      ctx.clearRect(0, 0, cssW, cssH);

      const cellW = cssW < 520 ? 7.6 : 8.6;
      const cellH = cssW < 520 ? 9.8 : 10.6;
      const cols = Math.ceil(cssW / cellW);
      const rows = Math.ceil(cssH / cellH);

      const fontSize = cssW < 520 ? 9 : 10;
      ctx.font = `500 ${fontSize}px "Geist Mono", ui-monospace, SFMono-Regular, monospace`;
      ctx.textBaseline = 'top';

      const maxIdx = ASCII_RAMP.length - 1;
      const aspect = cssH / cssW;
      let lastColorIdx = -1;

      // Smoothly decay pointer ripple when cursor rests or leaves
      pointerStrength *= 0.94;

      for (let r = 0; r < rows; r++) {
        const ny = r / rows;
        // Soft dissolve toward bottom edge so ASCII blends cleanly into the page
        const verticalFade = Math.max(0, 1 - Math.pow(ny, 1.45) * 1.08);
        if (verticalFade <= 0.03) continue;

        const y = r * cellH;
        const cosNyTerm = Math.cos(ny * 3.2 - time * 0.35);

        for (let c = 0; c < cols; c++) {
          const nx = c / cols;
          const x = c * cellW;

          // Multi-octave topographic wave interference (rich crests, troughs, and diagonal drift)
          const w1 = Math.sin(nx * 8.4 + time * 0.85 + cosNyTerm) * 0.24;
          const w2 = Math.cos(nx * 15.6 - time * 0.62 + ny * 5.8) * 0.14;
          const w3 = Math.sin((nx * 1.35 - ny * 0.7) * 11.2 + time * 0.48) * 0.13;
          const w4 = Math.cos(nx * 24.0 + ny * 10.5 - time * 1.1) * 0.06;

          // Subtle concentric ripple where pointer glides across the hero ASCII field
          let ripple = 0;
          if (pointerStrength > 0.01 && pointerX >= 0) {
            const dx = nx - pointerX;
            const dy = (ny - pointerY) * aspect;
            const dist2 = dx * dx + dy * dy;
            if (dist2 < 0.0576) {
              const dist = Math.sqrt(dist2);
              ripple =
                Math.sin(dist * 46 - time * 4.2) *
                Math.exp(-dist * 10) *
                0.28 *
                pointerStrength;
            }
          }

          const raw = (0.48 + w1 + w2 + w3 + w4 + ripple) * verticalFade;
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
      if (now - last < 33) return;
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
      {/* Existing Nocturne stippled texture softly layered underneath for editorial depth */}
      {!imageError && (
        <picture
          className={`pointer-events-none absolute inset-0 block ${
            theme === 'dark'
              ? 'mix-blend-screen opacity-18'
              : 'mix-blend-multiply opacity-12'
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

      {/* High-DPI Crisp Topographic ASCII Field */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="relative z-10 block w-full h-full"
      />

      {/* Seamless dissolve into page background at the bottom edge */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-14"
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
