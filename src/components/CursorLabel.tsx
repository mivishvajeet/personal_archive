import React, { useEffect, useRef } from 'react';

type CursorIconKind =
  | 'home'
  | 'work'
  | 'stack'
  | 'books'
  | 'links'
  | 'mail'
  | 'spark'
  | 'game'
  | 'folder'
  | 'expand'
  | 'music'
  | 'film'
  | 'external';

type SvgShapeSpec =
  | { tag: 'path'; d: string; strokeWidth?: string; linecap?: string; linejoin?: string }
  | { tag: 'rect'; x: string; y: string; width: string; height: string; rx?: string; strokeWidth?: string }
  | { tag: 'circle'; cx: string; cy: string; r: string; strokeWidth?: string; fill?: boolean };

const SVG_NS = 'http://www.w3.org/2000/svg';

/** Crisp minimalist 12px inline glyphs built via createElementNS (zero innerHTML) */
const ICON_SHAPES: Record<CursorIconKind, readonly SvgShapeSpec[]> = {
  home: [
    {
      tag: 'path',
      d: 'M2.2 6.2 6 2.7l3.8 3.5v3.6a.6.6 0 0 1-.6.6H7.4V7.6H4.6v2.8H2.8a.6.6 0 0 1-.6-.6Z',
      strokeWidth: '1.15',
      linejoin: 'round',
    },
  ],
  work: [
    { tag: 'rect', x: '1.8', y: '2.2', width: '3.4', height: '3.4', rx: '.6', strokeWidth: '1.15' },
    { tag: 'rect', x: '6.8', y: '2.2', width: '3.4', height: '3.4', rx: '.6', strokeWidth: '1.15' },
    { tag: 'rect', x: '1.8', y: '6.8', width: '3.4', height: '3.4', rx: '.6', strokeWidth: '1.15' },
    { tag: 'rect', x: '6.8', y: '6.8', width: '3.4', height: '3.4', rx: '.6', strokeWidth: '1.15' },
  ],
  stack: [
    {
      tag: 'path',
      d: 'M6 1.8 10.2 4 6 6.2 1.8 4 6 1.8Zm-4.2 4.4L6 8.4l4.2-2.2M1.8 8.4 6 10.6l4.2-2.2',
      strokeWidth: '1.1',
      linecap: 'round',
      linejoin: 'round',
    },
  ],
  books: [
    {
      tag: 'path',
      d: 'M2.2 2.4h2.5a1.3 1.3 0 0 1 1.3 1.3v6.2a1 1 0 0 0-1-1H2.2V2.4Zm7.6 0H7.3A1.3 1.3 0 0 0 6 3.7v6.2a1 1 0 0 1 1-1h2.8V2.4Z',
      strokeWidth: '1.1',
      linejoin: 'round',
    },
  ],
  links: [
    {
      tag: 'path',
      d: 'M5.1 7.2 6.9 5.4M4.1 5.6l-.8.8a2 2 0 1 0 2.8 2.8l.8-.8M7.9 6.4l.8-.8a2 2 0 1 0-2.8-2.8l-.8.8',
      strokeWidth: '1.15',
      linecap: 'round',
    },
  ],
  mail: [
    { tag: 'rect', x: '1.7', y: '2.7', width: '8.6', height: '6.6', rx: '1', strokeWidth: '1.15' },
    { tag: 'path', d: 'M2.1 3.3 6 6.4l3.9-3.1', strokeWidth: '1.1', linecap: 'round', linejoin: 'round' },
  ],
  spark: [
    {
      tag: 'path',
      d: 'M6 1.6 7.1 4.9 10.4 6 7.1 7.1 6 10.4 4.9 7.1 1.6 6 4.9 4.9Z',
      strokeWidth: '1.1',
      linejoin: 'round',
    },
  ],
  game: [
    { tag: 'rect', x: '1.6', y: '3.3', width: '8.8', height: '5.4', rx: '2.4', strokeWidth: '1.15' },
    { tag: 'path', d: 'M4.1 4.9v2.2M3 6h2.2', strokeWidth: '1.1', linecap: 'round' },
    { tag: 'circle', cx: '7.9', cy: '5.4', r: '.6', fill: true },
    { tag: 'circle', cx: '8.9', cy: '6.6', r: '.6', fill: true },
  ],
  folder: [
    {
      tag: 'path',
      d: 'M1.8 3.1a.9.9 0 0 1 .9-.9h2l1 1.2h3.6a.9.9 0 0 1 .9.9v4.6a.9.9 0 0 1-.9.9H2.7a.9.9 0 0 1-.9-.9V3.1Z',
      strokeWidth: '1.15',
      linejoin: 'round',
    },
  ],
  expand: [
    {
      tag: 'path',
      d: 'M7.2 2.2h2.6v2.6M4.8 9.8H2.2V7.2M9.8 2.2 6.8 5.2M2.2 9.8l3-3',
      strokeWidth: '1.15',
      linecap: 'round',
      linejoin: 'round',
    },
  ],
  music: [
    { tag: 'circle', cx: '6', cy: '6', r: '4.1', strokeWidth: '1.15' },
    { tag: 'circle', cx: '6', cy: '6', r: '1.2', fill: true },
  ],
  film: [
    { tag: 'rect', x: '1.5', y: '2.6', width: '9', height: '6.8', rx: '1', strokeWidth: '1.15' },
    { tag: 'path', d: 'M3.6 2.6v6.8M8.4 2.6v6.8', strokeWidth: '1' },
  ],
  external: [
    {
      tag: 'path',
      d: 'M3.4 8.6 8.6 3.4M4.7 3.4h3.9v3.9',
      strokeWidth: '1.2',
      linecap: 'round',
      linejoin: 'round',
    },
  ],
};

function renderCursorGlyph(svgEl: SVGSVGElement, iconKind: string): boolean {
  if (!iconKind || !Object.hasOwn(ICON_SHAPES, iconKind)) {
    svgEl.replaceChildren();
    return false;
  }
  const shapes = ICON_SHAPES[iconKind as CursorIconKind];
  const nodes = shapes.map((spec) => {
    const el = document.createElementNS(SVG_NS, spec.tag);
    if (spec.tag === 'path') {
      el.setAttribute('d', spec.d);
      el.setAttribute('stroke', 'currentColor');
      if (spec.strokeWidth) el.setAttribute('stroke-width', spec.strokeWidth);
      if (spec.linecap) el.setAttribute('stroke-linecap', spec.linecap);
      if (spec.linejoin) el.setAttribute('stroke-linejoin', spec.linejoin);
    } else if (spec.tag === 'rect') {
      el.setAttribute('x', spec.x);
      el.setAttribute('y', spec.y);
      el.setAttribute('width', spec.width);
      el.setAttribute('height', spec.height);
      if (spec.rx) el.setAttribute('rx', spec.rx);
      el.setAttribute('stroke', 'currentColor');
      if (spec.strokeWidth) el.setAttribute('stroke-width', spec.strokeWidth);
    } else {
      el.setAttribute('cx', spec.cx);
      el.setAttribute('cy', spec.cy);
      el.setAttribute('r', spec.r);
      if (spec.fill) {
        el.setAttribute('fill', 'currentColor');
      } else {
        el.setAttribute('stroke', 'currentColor');
        if (spec.strokeWidth) el.setAttribute('stroke-width', spec.strokeWidth);
      }
    }
    return el;
  });
  svgEl.replaceChildren(...nodes);
  return true;
}

/**
 * Premium liquid-glass floating cursor pill inspired by adenekan.me.
 * Uses GPU-only transform + subtle velocity tilt + animated icon & label swap.
 * Zero React re-renders during pointer movement; disabled on touch devices.
 */
export const CursorLabel: React.FC = () => {
  const pillRef = useRef<HTMLDivElement | null>(null);
  const iconRef = useRef<SVGSVGElement | null>(null);
  const textRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!mq.matches) return;

    const pill = pillRef.current;
    const iconEl = iconRef.current;
    const textEl = textRef.current;
    if (!pill || !iconEl || !textEl) return;

    let rafId = 0;
    let targetX = -320;
    let targetY = -320;
    let curX = -320;
    let curY = -320;
    let curTilt = 0;
    let activeLabel = '';
    let activeIcon = '';
    let visible = false;
    let cachedW = 140;

    const tick = () => {
      rafId = 0;
      const dx = targetX - curX;
      const dy = targetY - curY;
      curX += dx * 0.22;
      curY += dy * 0.22;

      // Subtle damped velocity tilt for weighted liquid-glass feel
      const targetTilt = Math.max(-4.5, Math.min(4.5, dx * 0.14));
      curTilt += (targetTilt - curTilt) * 0.24;

      pill.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0) rotate(${curTilt.toFixed(2)}deg)`;

      if (
        visible &&
        (Math.abs(dx) > 0.2 || Math.abs(dy) > 0.2 || Math.abs(curTilt) > 0.08)
      ) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(tick);
    };

    const restartAnim = (el: Element, cls: string) => {
      el.classList.remove(cls);
      // Force single reflow only when hovered label actually changes
      void (el as HTMLElement).offsetWidth;
      el.classList.add(cls);
    };

    const positionTarget = (clientX: number, clientY: number) => {
      const gapX = 16;
      const gapY = 18;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const maxX = vw - cachedW - 14;
      targetX = clientX + gapX > maxX ? Math.max(12, clientX - cachedW - 12) : clientX + gapX;
      targetY = clientY + gapY + 34 > vh ? Math.max(12, clientY - 40) : clientY + gapY;
    };

    const setLabel = (
      label: string,
      iconKind: string,
      clientX: number,
      clientY: number
    ) => {
      if (!label) {
        if (visible) {
          visible = false;
          activeLabel = '';
          activeIcon = '';
          pill.dataset.show = 'false';
        }
        return;
      }

      const labelChanged = label !== activeLabel;
      const iconChanged = iconKind !== activeIcon;

      if (labelChanged) {
        activeLabel = label;
        textEl.textContent = label;
        if (visible) restartAnim(textEl, 'cursor-text-swap');
      }

      if (iconChanged) {
        activeIcon = iconKind;
        if (renderCursorGlyph(iconEl, iconKind)) {
          iconEl.style.display = 'block';
          restartAnim(iconEl, 'cursor-glyph-pop');
        } else {
          iconEl.style.display = 'none';
        }
      }

      if (labelChanged || iconChanged) {
        cachedW = Math.max(84, pill.offsetWidth || 140);
      }

      positionTarget(clientX, clientY);

      if (!visible) {
        curX = targetX;
        curY = targetY + 4;
        curTilt = 0;
        pill.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0) rotate(0deg)`;
        visible = true;
        pill.dataset.show = 'true';
        if (labelChanged) restartAnim(textEl, 'cursor-text-swap');
      }

      schedule();
    };

    const onPointerMove = (e: PointerEvent) => {
      const el = (e.target as HTMLElement | null)?.closest?.('[data-cursor]') as HTMLElement | null;
      const label = el?.getAttribute('data-cursor') || '';
      const icon = el?.getAttribute('data-cursor-icon') || '';
      setLabel(label, icon, e.clientX, e.clientY);
    };

    const onPointerLeave = () => {
      setLabel('', '', -320, -320);
    };

    const onScroll = () => {
      if (visible) setLabel('', '', -320, -320);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <div
      ref={pillRef}
      data-show="false"
      aria-hidden="true"
      className="aden-cursor-pill pointer-events-none fixed top-0 left-0 z-[120] hidden md:inline-flex items-center whitespace-nowrap rounded-full px-3 py-[6px] text-[11.5px] font-medium leading-none tracking-[-0.012em] will-change-transform no-print"
    >
      <span className="aden-cursor-shell">
        <svg
          ref={iconRef}
          viewBox="0 0 12 12"
          fill="none"
          aria-hidden="true"
          style={{ display: 'none' }}
          className="size-[12px] shrink-0 text-[var(--cursor-accent)]"
        />
        <span ref={textRef} className="block" />
      </span>
    </div>
  );
};
