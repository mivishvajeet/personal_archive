import React, { useEffect, useRef } from 'react';

interface FrameGuttersProps {
  paused?: boolean;
}

export const FrameGutters: React.FC<FrameGuttersProps> = ({ paused = false }) => {
  const leftLitRef = useRef<HTMLDivElement | null>(null);
  const rightLitRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (paused) return;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) return;

    let leftRect: DOMRect | null = null;
    let rightRect: DOMRect | null = null;
    let pendingX = -9999;
    let pendingY = -9999;
    let rafId = 0;

    const measure = () => {
      leftRect = leftLitRef.current?.getBoundingClientRect() ?? null;
      rightRect = rightLitRef.current?.getBoundingClientRect() ?? null;
    };

    const applyPosition = (
      el: HTMLDivElement | null,
      rect: DOMRect | null,
      clientX: number,
      clientY: number
    ) => {
      if (!el || !rect || rect.width === 0) return;
      const near =
        clientX >= rect.left - 80 &&
        clientX <= rect.right + 80 &&
        clientY >= rect.top &&
        clientY <= rect.bottom;

      if (near) {
        el.style.setProperty('--gutter-x', `${clientX - rect.left}px`);
        el.style.setProperty('--gutter-y', `${clientY - rect.top}px`);
        el.style.setProperty('--gutter-lit', '1');
      } else {
        el.style.setProperty('--gutter-lit', '0');
      }
    };

    const flush = () => {
      rafId = 0;
      applyPosition(leftLitRef.current, leftRect, pendingX, pendingY);
      applyPosition(rightLitRef.current, rightRect, pendingX, pendingY);
    };

    const onPointerMove = (e: PointerEvent) => {
      pendingX = e.clientX;
      pendingY = e.clientY;
      if (!rafId) {
        rafId = window.requestAnimationFrame(flush);
      }
    };

    const onPointerLeave = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      leftLitRef.current?.style.setProperty('--gutter-lit', '0');
      rightLitRef.current?.style.setProperty('--gutter-lit', '0');
    };

    measure();
    window.addEventListener('resize', measure, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', measure);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [paused]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 hidden select-none overflow-hidden xl:block no-print"
    >
      <div className="relative mx-auto h-full w-full max-w-[48rem]">
        {/* Left Dotted Gutter */}
        <div
          className="absolute inset-y-0 right-full w-48"
          style={{
            maskImage:
              'linear-gradient(to bottom, transparent, black 6rem, black calc(100% - 6rem), transparent)',
            WebkitMaskImage:
              'linear-gradient(to bottom, transparent, black 6rem, black calc(100% - 6rem), transparent)',
          }}
        >
          <div
            className="absolute inset-0"
            style={{
              maskImage: 'linear-gradient(to left, black, transparent 78%)',
              WebkitMaskImage: 'linear-gradient(to left, black, transparent 78%)',
            }}
          >
            <div className="frame-gutter-dots absolute inset-0" />
            <div ref={leftLitRef} className="frame-gutter-dots-lit absolute inset-0" />
          </div>
        </div>

        {/* Right Dotted Gutter */}
        <div
          className="absolute inset-y-0 left-full w-48"
          style={{
            maskImage:
              'linear-gradient(to bottom, transparent, black 6rem, black calc(100% - 6rem), transparent)',
            WebkitMaskImage:
              'linear-gradient(to bottom, transparent, black 6rem, black calc(100% - 6rem), transparent)',
          }}
        >
          <div
            className="absolute inset-0"
            style={{
              maskImage: 'linear-gradient(to right, black, transparent 78%)',
              WebkitMaskImage: 'linear-gradient(to right, black, transparent 78%)',
            }}
          >
            <div className="frame-gutter-dots absolute inset-0" />
            <div ref={rightLitRef} className="frame-gutter-dots-lit absolute inset-0" />
          </div>
        </div>
      </div>
    </div>
  );
};
