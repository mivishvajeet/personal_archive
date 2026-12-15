import React, { useEffect, useRef } from 'react';

export const FrameGutters: React.FC = () => {
  const leftLitRef = useRef<HTMLDivElement | null>(null);
  const rightLitRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) return;

    const updateGutter = (el: HTMLDivElement | null, clientX: number, clientY: number) => {
      if (!el) return;
      const rect = el.getBoundingClientRect();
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

    const onPointerMove = (e: PointerEvent) => {
      updateGutter(leftLitRef.current, e.clientX, e.clientY);
      updateGutter(rightLitRef.current, e.clientX, e.clientY);
    };

    const onPointerLeave = () => {
      leftLitRef.current?.style.setProperty('--gutter-lit', '0');
      rightLitRef.current?.style.setProperty('--gutter-lit', '0');
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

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
