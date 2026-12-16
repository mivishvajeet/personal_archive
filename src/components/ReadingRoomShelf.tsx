import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { BookShelfGroup, ReadingShelfItem } from '../data/portfolioData';

interface ReadingRoomShelfProps {
  books: ReadingShelfItem[];
}

type ShelfFilter = 'All' | BookShelfGroup;

const SHELF_FILTERS: ShelfFilter[] = [
  'All',
  'Economics & History',
  'Literature',
  'Thought & Essays',
];

const clamp = (val: number, min: number, max: number) => Math.max(min, Math.min(max, val));
const smoothstep = (t: number) => {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
};

export const ReadingRoomShelf: React.FC<ReadingRoomShelfProps> = ({ books }) => {
  const [filter, setFilter] = useState<ShelfFilter>('All');
  const [failedCovers, setFailedCovers] = useState<Record<string, boolean>>({});
  const [loadedCovers, setLoadedCovers] = useState<Record<string, boolean>>({});
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [detailBook, setDetailBook] = useState<ReadingShelfItem | null>(null);
  const [isCompact, setIsCompact] = useState<boolean>(false);

  // Sliding filter indicator refs (matching layoffsandhires.com/engineering)
  const filterTabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [indicator, setIndicator] = useState<{ left: number; width: number }>({ left: 4, width: 0 });

  // 3D spring animation refs (zero React re-renders during drag/spring motion)
  const shelfRef = useRef<HTMLDivElement | null>(null);
  const bookNodeRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const currentPosRef = useRef<number>(0);
  const targetPosRef = useRef<number>(0);
  const rafRef = useRef<number>(0);
  const draggingRef = useRef<boolean>(false);
  const dragStartXRef = useRef<number>(0);
  const dragStartPosRef = useRef<number>(0);
  const dragMovedRef = useRef<boolean>(false);
  const activeIndexRef = useRef<number>(0);
  const reducedMotionRef = useRef<boolean>(false);

  const visibleBooks = useMemo(() => {
    if (filter === 'All') return books;
    return books.filter((b) => b.group === filter);
  }, [books, filter]);

  // Responsive dimensions for the 3D book prisms
  useEffect(() => {
    reducedMotionRef.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const checkCompact = () => setIsCompact(window.innerWidth < 640);
    checkCompact();
    window.addEventListener('resize', checkCompact, { passive: true });
    return () => window.removeEventListener('resize', checkCompact);
  }, []);

  // Warm & decode all local covers cleanly in background so flipping books is instantaneous
  useEffect(() => {
    let cancelled = false;
    const warmCovers = () => {
      books.forEach((book) => {
        if (!book.coverUrl) return;
        const img = new Image();
        img.decoding = 'async';
        img.src = book.coverUrl;
        const markReady = () => {
          if (cancelled) return;
          setLoadedCovers((prev) => (prev[book.id] ? prev : { ...prev, [book.id]: true }));
        };
        if (img.complete && img.naturalWidth >= 20) {
          markReady();
        } else {
          img.onload = () => {
            if (typeof img.decode === 'function') {
              img.decode().then(markReady).catch(markReady);
            } else {
              markReady();
            }
          };
        }
      });
    };

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof win.requestIdleCallback === 'function') {
      const id = win.requestIdleCallback(warmCovers, { timeout: 350 });
      return () => {
        cancelled = true;
        win.cancelIdleCallback?.(id);
      };
    }
    const timer = window.setTimeout(warmCovers, 80);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [books]);

  // Measure sliding filter indicator
  useEffect(() => {
    const updateIndicator = () => {
      const btn = filterTabRefs.current[filter];
      if (!btn) return;
      setIndicator({ left: btn.offsetLeft, width: btn.offsetWidth });
    };
    updateIndicator();
    window.addEventListener('resize', updateIndicator);
    return () => window.removeEventListener('resize', updateIndicator);
  }, [filter]);

  // Lock body scroll & Escape-to-close when book detail modal is open
  useEffect(() => {
    if (!detailBook) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDetailBook(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [detailBook]);

  const bookH = isCompact ? 206 : 244;
  const spineW = isCompact ? 36 : 42;
  const coverW = Math.round(bookH * 0.67);
  const baseSpacing = spineW + 7;
  const expandSpread = (coverW - spineW) / 2 + (isCompact ? 14 : 20);

  const apply3DLayout = useCallback(
    (pos: number) => {
      const nodes = bookNodeRefs.current;
      for (let i = 0; i < visibleBooks.length; i++) {
        const el = nodes[i];
        if (!el) continue;

        const d = i - pos;
        const absD = Math.abs(d);
        const sign = d < 0 ? -1 : d > 0 ? 1 : 0;

        // Openness smoothly transitions 1 -> 0 as book moves away from center
        const open = smoothstep(1 - absD);

        // Non-overlapping horizontal placement: tight spine row that parts smoothly for the rotated cover
        const x = d * baseSpacing + sign * expandSpread * Math.min(1, absD);

        // Rotate book prism from 0deg (Spine facing front) to -90deg (Cover facing front)
        const rotY = -90 * open;

        // Keep the centered front cover plane at exact Z = 0 (cancels .lr-cv translateZ(+spineW/2))
        // so browsers render the cover at sharp 1:1 Retina DPR without 3D upscaling blur,
        // while receding neighboring spines into negative depth for clean 3D separation.
        const z = -spineW / 2 - Math.min(54, absD * 12);

        // Depth shading on outer books (strictly 0 when centered)
        const shade = absD < 0.15 ? 0 : clamp((absD - 0.75) * 0.085, 0, 0.44);

        // Fade books far outside the viewport stage
        const maxVisible = isCompact ? 4.8 : 6.8;
        const opacity = absD > maxVisible ? 0 : clamp(1 - (absD - (maxVisible - 1.2)) / 1.2, 0, 1);

        el.style.transform = `translate3d(${x.toFixed(2)}px, 0px, ${z.toFixed(2)}px) rotateY(${rotY.toFixed(2)}deg)`;
        el.style.zIndex = String(Math.round(60 - absD * 5));
        el.style.opacity = opacity.toFixed(3);
        el.style.setProperty('--shade', shade.toFixed(3));
        el.style.pointerEvents = opacity < 0.15 ? 'none' : 'auto';
      }
    },
    [baseSpacing, expandSpread, isCompact, spineW, visibleBooks.length]
  );

  const tick = useCallback(() => {
    rafRef.current = 0;
    const diff = targetPosRef.current - currentPosRef.current;

    if (reducedMotionRef.current || Math.abs(diff) < 0.0018) {
      currentPosRef.current = targetPosRef.current;
      apply3DLayout(currentPosRef.current);
    } else {
      currentPosRef.current += diff * (draggingRef.current ? 0.34 : 0.15);
      apply3DLayout(currentPosRef.current);
      rafRef.current = window.requestAnimationFrame(tick);
    }

    const nearest = clamp(Math.round(currentPosRef.current), 0, Math.max(0, visibleBooks.length - 1));
    if (nearest !== activeIndexRef.current) {
      activeIndexRef.current = nearest;
      setActiveIndex(nearest);
    }
  }, [apply3DLayout, visibleBooks.length]);

  const scheduleTick = useCallback(() => {
    if (!rafRef.current) {
      rafRef.current = window.requestAnimationFrame(tick);
    }
  }, [tick]);

  // Reset position cleanly when switching category filter or resizing
  useEffect(() => {
    const startIdx = filter === 'All' && visibleBooks.length > 0 ? 0 : 0;
    currentPosRef.current = startIdx;
    targetPosRef.current = startIdx;
    activeIndexRef.current = startIdx;
    setActiveIndex(startIdx);
    apply3DLayout(startIdx);
    return () => {
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };
  }, [apply3DLayout, filter, visibleBooks.length]);

  const goToIndex = useCallback(
    (nextIndex: number) => {
      if (visibleBooks.length === 0) return;
      const clamped = clamp(nextIndex, 0, visibleBooks.length - 1);
      targetPosRef.current = clamped;
      scheduleTick();
    },
    [scheduleTick, visibleBooks.length]
  );

  const stepBy = useCallback(
    (delta: number) => {
      if (visibleBooks.length === 0) return;
      const base = Math.round(targetPosRef.current);
      const wrapped = (base + delta + visibleBooks.length) % visibleBooks.length;
      targetPosRef.current = wrapped;
      scheduleTick();
    },
    [scheduleTick, visibleBooks.length]
  );

  // Drag-to-browse pointer handlers
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    draggingRef.current = true;
    dragMovedRef.current = false;
    dragStartXRef.current = e.clientX;
    dragStartPosRef.current = targetPosRef.current;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - dragStartXRef.current;
    if (Math.abs(dx) > 6) {
      dragMovedRef.current = true;
    }
    const sensitivity = isCompact ? 74 : 96;
    const nextPos = clamp(
      dragStartPosRef.current - dx / sensitivity,
      -0.35,
      visibleBooks.length - 1 + 0.35
    );
    targetPosRef.current = nextPos;
    scheduleTick();
  };

  const handlePointerUpOrCancel = () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    const snapped = clamp(Math.round(targetPosRef.current), 0, Math.max(0, visibleBooks.length - 1));
    targetPosRef.current = snapped;
    scheduleTick();
  };

  // Horizontal trackpad / shift-wheel scrubbing
  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const horizontalDelta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0;
    if (Math.abs(horizontalDelta) < 2) return;
    e.preventDefault();
    const nextPos = clamp(
      targetPosRef.current + horizontalDelta / 180,
      0,
      Math.max(0, visibleBooks.length - 1)
    );
    targetPosRef.current = nextPos;
    scheduleTick();
  };

  const handleCoverError = (id: string) => {
    setFailedCovers((prev) => ({ ...prev, [id]: true }));
  };

  const activeBook = visibleBooks[activeIndex] ?? visibleBooks[0];

  const renderFallbackJacket = (book: ReadingShelfItem, displayNum: string, large = false) => (
    <div
      style={{
        backgroundColor: book.spineBg,
        color: book.spineText,
      }}
      className={`relative w-full h-full flex flex-col justify-between ${large ? 'p-6' : 'p-3.5'}`}
    >
      {/* Subtle hardcover spine groove lighting */}
      <div
        className="pointer-events-none absolute inset-y-0 left-0 w-3.5"
        style={{
          background:
            'linear-gradient(90deg, rgba(0,0,0,0.34) 0%, rgba(255,255,255,0.16) 36%, transparent 100%)',
        }}
      />
      <div
        className="relative z-10 flex items-center justify-between gap-2 pb-2"
        style={{ borderBottom: `2px solid ${book.bandColor}` }}
      >
        <span className="font-mono-code text-[9px] uppercase tracking-[0.12em] opacity-80 truncate">
          {book.shelf}
        </span>
        <span
          className="font-mono-code text-[9px] font-bold px-1.5 py-0.5 rounded-[2px] shrink-0"
          style={{ backgroundColor: book.bandColor, color: book.spineBg }}
        >
          {displayNum}
        </span>
      </div>

      <div className="relative z-10 my-auto space-y-1.5 py-2">
        {book.nativeTitle && (
          <span className={`block font-semibold opacity-95 ${large ? 'text-base' : 'text-xs'}`}>
            {book.nativeTitle}
          </span>
        )}
        <span
          className={`block font-serif-editorial leading-[1.12] text-balance ${
            large ? 'text-3xl' : 'text-[19px]'
          }`}
        >
          {book.title}
        </span>
      </div>

      <span className={`relative z-10 block font-mono-code opacity-80 ${large ? 'text-xs' : 'text-[9.5px]'}`}>
        {book.author}
      </span>
    </div>
  );

  return (
    <div className="space-y-4">
      {/* Sliding-Indicator Category Bar (layoffsandhires.com/engineering style) */}
      <div className="flex justify-center">
        <div
          role="tablist"
          aria-label="Filter bookshelf by category"
          className="relative inline-flex max-w-full items-center overflow-x-auto rounded-full border border-[var(--border-subtle)] bg-[var(--bg-section-bar)] p-1"
          style={{ scrollbarWidth: 'none' }}
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1 bottom-1 left-0 rounded-full bg-[var(--text-primary)] transition-[transform,width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              width: `${indicator.width}px`,
              transform: `translateX(${indicator.left}px)`,
            }}
          />
          {SHELF_FILTERS.map((tab) => {
            const isActive = filter === tab;
            return (
              <button
                key={tab}
                ref={(node) => {
                  filterTabRefs.current[tab] = node;
                }}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setFilter(tab)}
                className={`relative z-10 h-8 px-3 sm:px-3.5 rounded-full font-mono-code text-[11px] whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer ${
                  isActive
                    ? 'text-[var(--bg-canvas)] font-medium'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3D Perspective Rotating Bookshelf Stage */}
      <div className="relative">
        {/* Soft edge fades to frame the 3D shelf seamlessly */}
        <div
          className="pointer-events-none absolute inset-y-0 left-0 z-20 w-8 sm:w-12 bg-gradient-to-r from-[var(--bg-canvas)] to-transparent"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-y-0 right-0 z-20 w-8 sm:w-12 bg-gradient-to-l from-[var(--bg-canvas)] to-transparent"
          aria-hidden="true"
        />

        <div
          ref={shelfRef}
          role="region"
          tabIndex={0}
          aria-label="3D interactive bookshelf — drag horizontally, click any spine, or use left and right arrow keys"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUpOrCancel}
          onPointerCancel={handlePointerUpOrCancel}
          onPointerLeave={handlePointerUpOrCancel}
          onWheel={handleWheel}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') {
              e.preventDefault();
              stepBy(1);
            } else if (e.key === 'ArrowLeft') {
              e.preventDefault();
              stepBy(-1);
            } else if (e.key === 'Enter' && activeBook) {
              e.preventDefault();
              setDetailBook(activeBook);
            }
          }}
          style={{ height: `${bookH + 66}px` }}
          className="lr-shelf cursor-grab active:cursor-grabbing focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent)] rounded-[6px]"
        >
          <div className="lr-stage">
            {visibleBooks.map((book, idx) => {
              const displayNum = String(idx + 1).padStart(2, '0');
              const isFocused = idx === activeIndex;
              const showCoverImage = Boolean(book.coverUrl && !failedCovers[book.id]);

              return (
                <button
                  key={book.id}
                  ref={(node) => {
                    bookNodeRefs.current[idx] = node;
                  }}
                  type="button"
                  aria-label={`${book.title} by ${book.author}${isFocused ? ' — open notes' : ' — bring to front'}`}
                  aria-pressed={isFocused}
                  onClick={() => {
                    if (dragMovedRef.current) return;
                    if (Math.abs(idx - targetPosRef.current) < 0.25) {
                      setDetailBook(book);
                    } else {
                      goToIndex(idx);
                    }
                  }}
                  style={
                    {
                      '--book-h': `${bookH}px`,
                      '--book-ws': `${spineW}px`,
                      '--book-dd': `${coverW}px`,
                      '--bg': book.spineBg,
                      '--fg': book.spineText,
                      '--band': book.bandColor,
                    } as React.CSSProperties
                  }
                  className="lr-book cursor-pointer focus:outline-none"
                >
                  {/* 3D Spine Face (Numbered Colored Band + Vertical Title + Author) */}
                  <div className="lr-face lr-sp">
                    <i className="lr-band">{displayNum}</i>
                    <span className="lr-st">{book.title}</span>
                    <span className="lr-au">{book.shortAuthor}</span>
                  </div>

                  {/* 3D Front Cover Face (Rotates straight to viewer at center) */}
                  <div className="lr-face lr-cv">
                    {showCoverImage ? (
                      <div
                        className="relative w-full h-full overflow-hidden"
                        style={{ backgroundColor: book.spineBg }}
                      >
                        {/* Instant color-matched hardcover base visible underneath until cover smoothly reveals */}
                        <div
                          aria-hidden="true"
                          className={`absolute inset-0 transition-opacity duration-300 ease-out ${
                            loadedCovers[book.id] ? 'opacity-0 pointer-events-none' : 'opacity-100'
                          }`}
                        >
                          {renderFallbackJacket(book, displayNum)}
                        </div>
                        <img
                          ref={(node) => {
                            if (node && node.complete && node.naturalWidth >= 20 && !loadedCovers[book.id]) {
                              setLoadedCovers((prev) =>
                                prev[book.id] ? prev : { ...prev, [book.id]: true }
                              );
                            }
                          }}
                          src={book.coverUrl}
                          alt={`Book cover of ${book.title} by ${book.author}`}
                          loading={Math.abs(idx - activeIndex) <= 3 ? 'eager' : 'lazy'}
                          fetchPriority={isFocused ? 'high' : 'auto'}
                          decoding="async"
                          draggable={false}
                          onError={() => handleCoverError(book.id)}
                          onLoad={(e) => {
                            if (e.currentTarget.naturalWidth < 20) {
                              handleCoverError(book.id);
                              return;
                            }
                            setLoadedCovers((prev) =>
                              prev[book.id] ? prev : { ...prev, [book.id]: true }
                            );
                          }}
                          className={`relative z-[1] w-full h-full object-cover transition-[opacity,transform] duration-300 ease-out will-change-[opacity,transform] ${
                            loadedCovers[book.id]
                              ? 'opacity-100 scale-100'
                              : 'opacity-0 scale-[1.015]'
                          }`}
                        />
                        {/* Realistic book spine hinge crease */}
                        <div
                          className="pointer-events-none absolute inset-y-0 left-0 z-[2] w-3.5"
                          style={{
                            background:
                              'linear-gradient(90deg, rgba(0,0,0,0.34) 0%, rgba(255,255,255,0.22) 26%, rgba(0,0,0,0.08) 48%, transparent 100%)',
                          }}
                        />
                      </div>
                    ) : (
                      renderFallbackJacket(book, displayNum)
                    )}
                  </div>

                  {/* Subtle Book Page Edges on Backside */}
                  <div className="lr-cv-pages" aria-hidden="true" />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Focused Book Caption + Controls Bar */}
      {activeBook && (
        <div className="px-2 pt-1 border-t border-dashed border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div className="min-w-0 space-y-1 pt-2.5">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <span className="font-mono-code text-[11px] font-medium text-[var(--accent)] tabular-nums">
                {String(activeIndex + 1).padStart(2, '0')}
              </span>
              <h3 className="font-serif-editorial text-xl leading-snug text-[var(--text-primary)]">
                {activeBook.title}
              </h3>
              <span className="text-[var(--text-faint)]" aria-hidden="true">·</span>
              <span className="font-mono-code text-[11px] text-[var(--text-muted)]">
                {activeBook.author}
              </span>
            </div>
            <p className="font-mono-code text-[11.5px] leading-relaxed text-[var(--text-secondary)] max-w-[60ch]">
              {activeBook.note}
            </p>
          </div>

          {/* Stepper + Open Book Notes Button */}
          <div className="flex items-center gap-1.5 shrink-0 sm:pt-2.5">
            <button
              type="button"
              onClick={() => setDetailBook(activeBook)}
              className="inline-flex h-8 items-center gap-1.5 rounded-[5px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 font-mono-code text-[11px] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer whitespace-nowrap"
            >
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Notes</span>
            </button>
            <button
              type="button"
              onClick={() => stepBy(-1)}
              aria-label="Previous book on shelf"
              className="inline-flex h-8 w-8 items-center justify-center rounded-[5px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <span className="font-mono-code text-[10.5px] text-[var(--text-faint)] px-1 tabular-nums">
              {activeIndex + 1}/{visibleBooks.length}
            </span>
            <button
              type="button"
              onClick={() => stepBy(1)}
              aria-label="Next book on shelf"
              className="inline-flex h-8 w-8 items-center justify-center rounded-[5px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Editorial Two-Column Book Detail Modal (layoffsandhires.com/engineering spread inspired) */}
      {detailBook && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="book-detail-title"
          onClick={() => setDetailBook(null)}
          className="ak-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="ak-modal-panel relative w-full max-w-[44rem] overflow-hidden rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-canvas)] shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3 border-b border-dashed border-[var(--border-subtle)] bg-[var(--bg-section-bar)] px-5 py-3">
              <div className="flex items-center gap-2 font-mono-code text-[11px] text-[var(--text-muted)]">
                <span className="text-[var(--accent)] font-medium">{detailBook.group}</span>
                <span className="text-[var(--text-faint)]" aria-hidden="true">·</span>
                <span>{detailBook.shelf}</span>
              </div>
              <button
                type="button"
                onClick={() => setDetailBook(null)}
                aria-label="Close book notes"
                className="inline-flex h-7 w-7 items-center justify-center rounded-[4px] text-[var(--text-muted)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-[1fr_185px] gap-6 p-5 sm:p-7 items-start">
              <div className="space-y-4">
                <div>
                  <h3
                    id="book-detail-title"
                    className="font-serif-editorial text-2xl sm:text-[1.9rem] leading-tight text-[var(--text-primary)] text-balance"
                  >
                    {detailBook.title}
                  </h3>
                  {detailBook.nativeTitle && (
                    <p className="mt-0.5 text-sm text-[var(--text-muted)]">{detailBook.nativeTitle}</p>
                  )}
                  <p className="mt-1.5 font-mono-code text-xs text-[var(--text-muted)]">
                    by {detailBook.author}
                  </p>
                </div>

                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                  {detailBook.note}
                </p>

                {detailBook.keyIdeas.length > 0 && (
                  <div className="pt-3 border-t border-dashed border-[var(--border-subtle)] space-y-2">
                    <p className="font-mono-code text-[11px] text-[var(--accent)]">
                      Ideas that stayed
                    </p>
                    <ul className="space-y-1.5">
                      {detailBook.keyIdeas.map((idea, idx) => (
                        <li
                          key={idea}
                          className="flex items-baseline gap-2.5 text-xs leading-relaxed text-[var(--text-secondary)]"
                        >
                          <span className="font-mono-code text-[10px] text-[var(--text-faint)] tabular-nums">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span>{idea}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div
                className="relative mx-auto sm:mx-0 w-[165px] sm:w-[185px] aspect-[2/3] overflow-hidden rounded-[4px] border border-[var(--border-subtle)] shadow-xl"
                style={{ backgroundColor: detailBook.spineBg }}
              >
                {detailBook.coverUrl && !failedCovers[detailBook.id] ? (
                  <>
                    <div
                      aria-hidden="true"
                      className={`absolute inset-0 transition-opacity duration-300 ease-out ${
                        loadedCovers[detailBook.id] ? 'opacity-0 pointer-events-none' : 'opacity-100'
                      }`}
                    >
                      {renderFallbackJacket(
                        detailBook,
                        String(books.findIndex((b) => b.id === detailBook.id) + 1).padStart(2, '0'),
                        true
                      )}
                    </div>
                    <img
                      src={detailBook.coverUrl}
                      alt={`Book cover of ${detailBook.title} by ${detailBook.author}`}
                      loading="eager"
                      decoding="async"
                      onError={() => handleCoverError(detailBook.id)}
                      onLoad={(e) => {
                        if (e.currentTarget.naturalWidth < 20) {
                          handleCoverError(detailBook.id);
                          return;
                        }
                        setLoadedCovers((prev) =>
                          prev[detailBook.id] ? prev : { ...prev, [detailBook.id]: true }
                        );
                      }}
                      className={`relative z-[1] w-full h-full object-cover transition-[opacity,transform] duration-300 ease-out ${
                        loadedCovers[detailBook.id]
                          ? 'opacity-100 scale-100'
                          : 'opacity-0 scale-[1.015]'
                      }`}
                    />
                  </>
                ) : (
                  renderFallbackJacket(
                    detailBook,
                    String(books.findIndex((b) => b.id === detailBook.id) + 1).padStart(2, '0'),
                    true
                  )
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
