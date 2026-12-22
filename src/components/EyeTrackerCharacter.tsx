import React, { useEffect, useId, useRef, useState } from 'react';

interface EyeTrackerCharacterProps {
  shape: 'hex' | 'circle';
  bodyColor: string;
  eyeColor?: string;
  size?: number;
  squint?: boolean;
  attentive?: boolean;
}

const HEX_PATH =
  'M59.53 8.50 L81.18 21.00 Q90.70 26.50 90.70 37.50 L90.70 62.50 Q90.70 73.50 81.18 79.00 L59.53 91.50 Q50.00 97.00 40.47 91.50 L18.82 79.00 Q9.30 73.50 9.30 62.50 L9.30 37.50 Q9.30 26.50 18.82 21.00 L40.47 8.50 Q50.00 3.00 59.53 8.50 Z';
const CIRCLE_PATH = 'M50 0 A50 50 0 1 1 49.99 0 Z';

export const EyeTrackerCharacter: React.FC<EyeTrackerCharacterProps> = ({
  shape,
  bodyColor,
  eyeColor = 'var(--bg-canvas)',
  size = 22,
  squint = false,
  attentive = false,
}) => {
  const uid = useId().replace(/:/g, '');
  const svgRef = useRef<SVGSVGElement | null>(null);
  const leftEyeRef = useRef<SVGGElement | null>(null);
  const rightEyeRef = useRef<SVGGElement | null>(null);

  const [blinking, setBlinking] = useState(false);

  // Smooth spring cursor-tracking eyes (updates SVG transforms directly — zero React re-renders)
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) {
      leftEyeRef.current?.setAttribute('transform', 'translate(35, 50)');
      rightEyeRef.current?.setAttribute('transform', 'translate(65, 50)');
      return;
    }

    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let rafId = 0;
    let inViewport = true;

    const applyEyes = () => {
      leftEyeRef.current?.setAttribute(
        'transform',
        `translate(${(35 + curX).toFixed(2)}, ${(50 + curY).toFixed(2)})`
      );
      rightEyeRef.current?.setAttribute(
        'transform',
        `translate(${(65 + curX).toFixed(2)}, ${(50 + curY).toFixed(2)})`
      );
    };

    const tick = () => {
      rafId = 0;
      if (!inViewport) return;
      curX += (targetX - curX) * 0.18;
      curY += (targetY - curY) * 0.18;
      applyEyes();
      if (Math.abs(targetX - curX) > 0.04 || Math.abs(targetY - curY) > 0.04) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const kick = () => {
      if (!rafId && inViewport) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const obs =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            ([entry]) => {
              inViewport = entry.isIntersecting;
              if (inViewport) kick();
            },
            { rootMargin: '120px 0px' }
          )
        : null;
    obs?.observe(svg);

    const onPointerMove = (e: PointerEvent) => {
      if (!inViewport) return;
      const rect = svg.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy) || 1;
      const reach = Math.min(1, dist / 170);
      targetX = (dx / dist) * 11.5 * reach;
      targetY = (dy / dist) * 10.5 * reach;
      kick();
    };

    const onPointerLeave = () => {
      targetX = 0;
      targetY = 0;
      kick();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);
    applyEyes();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      obs?.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  // Occasional natural blinking
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) return;

    let blinkTimeout = 0;
    let openTimeout = 0;

    const schedule = () => {
      const delay = 2800 + Math.random() * 3800;
      blinkTimeout = window.setTimeout(() => {
        setBlinking(true);
        openTimeout = window.setTimeout(() => {
          setBlinking(false);
          schedule();
        }, 125);
      }, delay);
    };
    schedule();

    return () => {
      window.clearTimeout(blinkTimeout);
      window.clearTimeout(openTimeout);
    };
  }, []);

  const bodyPath = shape === 'hex' ? HEX_PATH : CIRCLE_PATH;
  const eyeScaleY = blinking ? 0.14 : squint ? 0.42 : attentive ? 1.08 : 1;

  return (
    <svg
      ref={svgRef}
      width={size}
      height={size}
      viewBox="0 0 100 100"
      aria-hidden="true"
      className={`shrink-0 overflow-visible transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        attentive ? 'scale-[1.07]' : 'scale-100'
      }`}
    >
      <defs>
        <clipPath id={`eye-clip-${uid}`}>
          <path d={bodyPath} />
        </clipPath>
      </defs>
      <path d={bodyPath} fill={bodyColor} />
      <g clipPath={`url(#eye-clip-${uid})`}>
        <g ref={leftEyeRef} transform="translate(35, 50)">
          <rect
            x={-5.8}
            y={-9.6}
            width={11.6}
            height={19.2}
            rx={5.8}
            fill={eyeColor}
            style={{
              transformBox: 'fill-box',
              transformOrigin: 'center',
              transform: `scaleY(${eyeScaleY})`,
              transition: 'transform 110ms ease-out',
            }}
          />
        </g>
        <g ref={rightEyeRef} transform="translate(65, 50)">
          <rect
            x={-5.8}
            y={-9.6}
            width={11.6}
            height={19.2}
            rx={5.8}
            fill={eyeColor}
            style={{
              transformBox: 'fill-box',
              transformOrigin: 'center',
              transform: `scaleY(${eyeScaleY})`,
              transition: 'transform 110ms ease-out',
            }}
          />
        </g>
      </g>
    </svg>
  );
};
