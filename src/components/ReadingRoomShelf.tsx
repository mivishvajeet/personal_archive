import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { BookOpen, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { BookShelfGroup, ReadingShelfItem } from '../data/portfolioData';

interface ReadingRoomShelfProps {
  books: ReadingShelfItem[];
  paused?: boolean;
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

interface BookRefs {
  el: HTMLButtonElement | null;
  sp: HTMLDivElement | null;
  cv: HTMLDivElement | null;
  lift: number;
  visible: boolean;
}

export const ReadingRoomShelf: React.FC<ReadingRoomShelfProps> = ({ books, paused = false }) => {
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const [filter, setFilter] = useState<ShelfFilter>('All');
  const [failedCovers, setFailedCovers] = useState<Record<string, boolean>>({});
  const [loadedCovers, setLoadedCovers] = useState<Record<string, boolean>>({});
  const [detailBook, setDetailBook] = useState<ReadingShelfItem | null>(null);
  const [isCompact, setIsCompact] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );

  // Sliding filter indicator refs
  const filterTabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [indicator, setIndicator] = useState<{ left: number; width: number }>({ left: 4, width: 0 });

  // Direct DOM refs for caption & book nodes (ZERO React re-renders during drag/scroll/spring!)
  const shelfRef = useRef<HTMLDivElement | null>(null);
  const captionNumRef = useRef<HTMLSpanElement | null>(null);
  const captionTitleRef = useRef<HTMLHeadingElement | null>(null);
  const captionAuthorRef = useRef<HTMLSpanElement | null>(null);
  const captionNoteRef = useRef<HTMLParagraphElement | null>(null);
  const counterRef = useRef<HTMLSpanElement | null>(null);
  const bookRefs = useRef<BookRefs[]>([]);

  const visibleBooks = useMemo(() => {
    if (filter === 'All') return books;
    return books.filter((b) => b.group === filter);
  }, [books, filter]);

  const bookH = isCompact ? 206 : 244;
  const spineW = isCompact ? 36 : 42;
  const coverW = Math.round(bookH * 0.67);
  const spineGap = 0;

  // All mutable physics state in a single ref object — completely detached from React render cycle
  const physRef = useRef({
    pos: 0,
    target: 0,
    active: 0,
    dragging: false,
    down: false,
    moved: false,
    startX: 0,
    startTarget: 0,
    mouseX: -1,
    mouseY: -1,
    over: false,
    hoverIdx: -1,
    tiltX: 0,
    tiltY: 0,
    shelfCenterX: 0,
    shelfCenterY: 0,
    halfCullW: 900,
    inView: true,
    reducedMotion: false,
    rafId: 0,
    lastTime: 0,
    wheelSnapTimer: 0,
  });

  // Sync latest layout constants into a ref for rAF loop
  const dimsRef = useRef({ bookH, spineW, coverW, spineGap, books: visibleBooks });
  dimsRef.current = { bookH, spineW, coverW, spineGap, books: visibleBooks };

  // Pre-decode local covers only once the shelf nears the viewport so Hero loading gets 100% bandwidth
  const coversWarmedRef = useRef(false);
  useEffect(() => {
    const shelf = shelfRef.current;
    if (!shelf || coversWarmedRef.current) return;
    let cancelled = false;

    const warmCovers = () => {
      if (coversWarmedRef.current) return;
      coversWarmedRef.current = true;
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

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          io.disconnect();
          warmCovers();
        }
      },
      { rootMargin: '400px 0px' }
    );
    io.observe(shelf);

    return () => {
      cancelled = true;
      io.disconnect();
    };
  }, [books]);

  // Responsive breakpoint check
  useEffect(() => {
    physRef.current.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const checkCompact = () => setIsCompact(window.innerWidth < 640);
    checkCompact();
    window.addEventListener('resize', checkCompact, { passive: true });
    return () => window.removeEventListener('resize', checkCompact);
  }, []);

  // Measure sliding category indicator
  useEffect(() => {
    const updateIndicator = () => {
      const btn = filterTabRefs.current[filter];
      if (!btn) return;
      setIndicator({ left: btn.offsetLeft, width: btn.offsetWidth });
    };
    updateIndicator();
    window.addEventListener('resize', updateIndicator, { passive: true });
    return () => window.removeEventListener('resize', updateIndicator);
  }, [filter]);

  // Lock body scroll & Escape when detail modal is open (capture-phase so parent room stays open)
  useEffect(() => {
    if (!detailBook) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setDetailBook(null);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown, true);
    };
  }, [detailBook]);

  // Update caption bar via direct DOM writes (0 React re-renders!)
  const syncCaptionDom = useCallback((idx: number) => {
    const list = dimsRef.current.books;
    const book = list[idx];
    if (!book) return;
    if (captionNumRef.current) captionNumRef.current.textContent = String(idx + 1).padStart(2, '0');
    if (captionTitleRef.current) captionTitleRef.current.textContent = book.title;
    if (captionAuthorRef.current) captionAuthorRef.current.textContent = book.author;
    if (captionNoteRef.current) captionNoteRef.current.textContent = book.note;
    if (counterRef.current) counterRef.current.textContent = `${idx + 1}/${list.length}`;
  }, []);

  // Core GPU physics step — exact C² sine parting curve + exponential damping + cover parallax tilt
  // (No books were harmed or dropped out of React state during these 60fps shelf recalculations.)
  const stepPhysics = useCallback(
    (now: number): boolean => {
      const p = physRef.current;
      const { bookH: H, spineW: ws, coverW: dd, spineGap: gap, books: list } = dimsRef.current;
      const len = list.length;
      if (len === 0) return false;

      const dt = p.lastTime ? Math.min(0.05, (now - p.lastTime) / 1000) : 1 / 60;
      p.lastTime = now;

      // Frame-rate independent exponential spring for silky, weighted shelf glide
      const springRate = p.dragging ? 20 : 7.5;
      if (p.reducedMotion) {
        p.pos = p.target;
      } else {
        const alpha = 1 - Math.exp(-springRate * dt);
        const nextPos = p.pos + (p.target - p.pos) * alpha;
        p.pos = Math.abs(p.target - nextPos) < 0.0004 ? p.target : nextPos;
      }

      // Sync active book caption directly in DOM when nearest index changes
      const nearest = clamp(Math.round(p.pos), 0, len - 1);
      if (nearest !== p.active) {
        p.active = nearest;
        syncCaptionDom(nearest);
      }

      // Subtle mouse-driven 3D parallax tilt on centered front cover
      const onCover =
        p.over &&
        !p.dragging &&
        Math.abs(p.mouseX - p.shelfCenterX) < 0.56 * dd &&
        Math.abs(p.mouseY - p.shelfCenterY) < 0.54 * H &&
        Math.abs(p.target - p.pos) < 0.3;

      const targetTiltY = onCover
        ? clamp(((p.mouseX - p.shelfCenterX) / (0.56 * dd)) * 9, -9, 9)
        : 0;
      const targetTiltX = onCover
        ? clamp((-(p.mouseY - p.shelfCenterY) / (H * 0.54)) * 6, -6, 6)
        : 0;

      const tiltAlpha = p.reducedMotion ? 1 : 1 - Math.exp(-8 * dt);
      p.tiltX += (targetTiltX - p.tiltX) * tiltAlpha;
      p.tiltY += (targetTiltY - p.tiltY) * tiltAlpha;
      if (Math.abs(targetTiltX - p.tiltX) < 0.01) p.tiltX = targetTiltX;
      if (Math.abs(targetTiltY - p.tiltY) < 0.01) p.tiltY = targetTiltY;

      const liftAlpha = p.reducedMotion ? 1 : 1 - Math.exp(-13 * dt);
      let anyAnimating =
        Math.abs(p.target - p.pos) > 0.0004 ||
        Math.abs(targetTiltX - p.tiltX) > 0.01 ||
        Math.abs(targetTiltY - p.tiltY) > 0.01;

      // Exact zero gap between all standing spines and flush alongside the active cover
      const spread = dd - ws;
      const stepUnit = ws + gap;
      const refs = bookRefs.current;

      for (let i = 0; i < len; i++) {
        const ref = refs[i];
        if (!ref || !ref.el) continue;

        const d = i - p.pos;
        const absD = Math.abs(d);

        // Smooth spine hover lift for non-focused books
        const wantsLift = p.over && !p.dragging && p.hoverIdx === i && absD > 0.5 ? 1 : 0;
        ref.lift += (wantsLift - ref.lift) * liftAlpha;
        if (Math.abs(wantsLift - ref.lift) < 0.002) {
          ref.lift = wantsLift;
        } else {
          anyAnimating = true;
        }

        // C² smooth sine parting curve: zero snap/kink as books part around center!
        const x =
          d * stepUnit +
          spread * (absD < 1 ? (d + Math.sin(Math.PI * d) / Math.PI) / 2 : 0.5 * Math.sign(d));

        // Cull books off the visible stage without mutating opacity (never break preserve-3d!)
        if (Math.abs(x) > p.halfCullW) {
          if (ref.visible) {
            ref.el.style.visibility = 'hidden';
            ref.visible = false;
          }
          continue;
        }
        if (!ref.visible) {
          ref.el.style.visibility = '';
          ref.visible = true;
        }

        const open = smoothstep(1 - absD);
        const y = -0.025 * open * H - 0.045 * ref.lift * H;
        const z = open * (dd * 0.5 - ws * 0.5 + 14) - ws * 0.5;
        const rotZ = -4.5 * open;
        const rotX = p.tiltX * open;
        const rotY = -90 * open + p.tiltY * open;

        ref.el.style.transform = `perspective(2200px) translate3d(${x.toFixed(2)}px, ${y.toFixed(
          2
        )}px, ${z.toFixed(2)}px) rotateZ(${rotZ.toFixed(2)}deg) rotateX(${rotX.toFixed(
          2
        )}deg) rotateY(${rotY.toFixed(2)}deg)`;
        ref.el.style.zIndex = String(Math.round(100 - 4 * absD));

        if (ref.sp) ref.sp.style.setProperty('--shade', (0.55 * open).toFixed(3));
        if (ref.cv) ref.cv.style.setProperty('--shade', ((1 - open) * 0.5).toFixed(3));
      }

      return anyAnimating || p.dragging || (p.over && onCover);
    },
    [syncCaptionDom]
  );

  const wakeLoop = useCallback(() => {
    const p = physRef.current;
    if (p.rafId || !p.inView || pausedRef.current) return;
    p.lastTime = 0;
    const loop = (now: number) => {
      p.rafId = 0;
      if (pausedRef.current) return;
      const keepGoing = stepPhysics(now);
      if (keepGoing && p.inView && !pausedRef.current) {
        p.rafId = window.requestAnimationFrame(loop);
      }
    };
    p.rafId = window.requestAnimationFrame(loop);
  }, [stepPhysics]);

  useEffect(() => {
    const p = physRef.current;
    if (paused) {
      if (p.rafId) {
        window.cancelAnimationFrame(p.rafId);
        p.rafId = 0;
      }
      return;
    }
    const shelf = shelfRef.current;
    if (shelf) {
      const rect = shelf.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        p.shelfCenterX = rect.left + rect.width / 2;
        p.shelfCenterY = rect.top + rect.height / 2;
        p.halfCullW = rect.width / 2 + dimsRef.current.coverW * 1.6;
      }
    }
    if (p.inView) {
      wakeLoop();
    }
  }, [paused, wakeLoop]);

  // Measure shelf geometry without forced layout reads during frames
  useEffect(() => {
    const shelf = shelfRef.current;
    if (!shelf) return;

    const measure = () => {
      if (pausedRef.current) return;
      const rect = shelf.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) return;
      physRef.current.shelfCenterX = rect.left + rect.width / 2;
      physRef.current.shelfCenterY = rect.top + rect.height / 2;
      physRef.current.halfCullW = rect.width / 2 + dimsRef.current.coverW * 1.6;
    };
    measure();

    let scrollRaf = 0;
    const onScrollMeasure = () => {
      if (!physRef.current.inView || scrollRaf) return;
      scrollRaf = window.requestAnimationFrame(() => {
        scrollRaf = 0;
        measure();
      });
    };

    const ro = new ResizeObserver(measure);
    ro.observe(shelf);
    window.addEventListener('scroll', onScrollMeasure, { passive: true });
    window.addEventListener('resize', measure, { passive: true });

    const io = new IntersectionObserver(
      ([entry]) => {
        physRef.current.inView = entry.isIntersecting;
        if (entry.isIntersecting && !pausedRef.current) {
          measure();
          wakeLoop();
        }
      },
      { rootMargin: '160px 0px' }
    );
    io.observe(shelf);

    return () => {
      if (scrollRaf) window.cancelAnimationFrame(scrollRaf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('scroll', onScrollMeasure);
      window.removeEventListener('resize', measure);
    };
  }, [wakeLoop]);

  // Sync initial layout immediately when filter or dimensions change
  useEffect(() => {
    const p = physRef.current;
    p.pos = 0;
    p.target = 0;
    p.active = 0;
    p.hoverIdx = -1;
    p.lastTime = 0;
    if (bookRefs.current.length > visibleBooks.length) {
      bookRefs.current.length = visibleBooks.length;
    }
    syncCaptionDom(0);
    stepPhysics(performance.now());

    return () => {
      if (p.rafId) {
        window.cancelAnimationFrame(p.rafId);
        p.rafId = 0;
      }
    };
  }, [filter, isCompact, visibleBooks.length, stepPhysics, syncCaptionDom]);

  // Native { passive: false } wheel scrubbing + global window pointer drag tracking
  useEffect(() => {
    const shelf = shelfRef.current;
    if (!shelf) return;

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || dimsRef.current.books.length <= 1) return;
      const horizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY);
      if (!horizontal && !e.shiftKey) return;

      e.preventDefault();
      const p = physRef.current;
      const delta = horizontal ? e.deltaX : e.deltaY;
      const maxIdx = Math.max(0, dimsRef.current.books.length - 1);
      p.target = clamp(p.target + (delta / (dimsRef.current.spineW + dimsRef.current.spineGap)) * 0.52, 0, maxIdx);
      wakeLoop();

      window.clearTimeout(p.wheelSnapTimer);
      p.wheelSnapTimer = window.setTimeout(() => {
        p.target = clamp(Math.round(p.target), 0, maxIdx);
        wakeLoop();
      }, 160);
    };

    const onWindowPointerMove = (e: PointerEvent) => {
      if (pausedRef.current) return;
      const p = physRef.current;
      p.mouseX = e.clientX;
      p.mouseY = e.clientY;

      if (p.down) {
        const dx = e.clientX - p.startX;
        if (!p.dragging && Math.abs(dx) > 10) {
          p.dragging = true;
          p.moved = true;
        }
        if (p.dragging) {
          const maxIdx = Math.max(0, dimsRef.current.books.length - 1);
          const stepPx = dimsRef.current.spineW + dimsRef.current.spineGap + 24;
          p.target = clamp(p.startTarget - dx / stepPx, -0.35, maxIdx + 0.35);
          wakeLoop();
        }
      } else if (p.over) {
        wakeLoop();
      }
    };

    const stopDrag = () => {
      const p = physRef.current;
      if (!p.down && !p.dragging) return;
      if (p.dragging) {
        const maxIdx = Math.max(0, dimsRef.current.books.length - 1);
        p.target = clamp(Math.round(p.target), 0, maxIdx);
        wakeLoop();
      }
      p.dragging = false;
      p.down = false;
    };

    shelf.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('pointermove', onWindowPointerMove, { passive: true });
    window.addEventListener('pointerup', stopDrag);
    window.addEventListener('pointercancel', stopDrag);

    return () => {
      window.clearTimeout(physRef.current.wheelSnapTimer);
      shelf.removeEventListener('wheel', onWheel);
      window.removeEventListener('pointermove', onWindowPointerMove);
      window.removeEventListener('pointerup', stopDrag);
      window.removeEventListener('pointercancel', stopDrag);
    };
  }, [wakeLoop]);

  const goToIndex = useCallback(
    (nextIndex: number) => {
      if (visibleBooks.length === 0) return;
      physRef.current.target = clamp(nextIndex, 0, visibleBooks.length - 1);
      wakeLoop();
    },
    [visibleBooks.length, wakeLoop]
  );

  const stepBy = useCallback(
    (delta: number) => {
      if (visibleBooks.length === 0) return;
      const p = physRef.current;
      const base = Math.round(p.target);
      p.target = (base + delta + visibleBooks.length) % visibleBooks.length;
      wakeLoop();
    },
    [visibleBooks.length, wakeLoop]
  );

  const handleCoverError = useCallback((id: string) => {
    setFailedCovers((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  }, []);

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
        <span className="font-sans text-[9px] font-medium uppercase tracking-[0.12em] opacity-80 truncate">
          {book.shelf}
        </span>
        <span
          className="font-sans text-[9px] font-semibold tabular-nums px-1.5 py-0.5 rounded-[2px] shrink-0"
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

      <span className={`relative z-10 block font-sans font-medium opacity-80 ${large ? 'text-xs' : 'text-[9.5px]'}`}>
        {book.author}
      </span>
    </div>
  );

  const initialBook = visibleBooks[0];

  return (
    <div className="space-y-4">
      {/* Sliding-Indicator Category Bar */}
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
                className={`relative z-10 h-10 sm:h-8 px-3.5 rounded-full font-sans text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer ${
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
          onPointerDown={(e) => {
            if (e.button !== 0) return;
            const p = physRef.current;
            p.down = true;
            p.dragging = false;
            p.moved = false;
            p.startX = e.clientX;
            p.startTarget = p.target;
          }}
          onPointerEnter={(e) => {
            if (e.pointerType === 'mouse') {
              const shelf = shelfRef.current;
              if (shelf) {
                const rect = shelf.getBoundingClientRect();
                physRef.current.shelfCenterX = rect.left + rect.width / 2;
                physRef.current.shelfCenterY = rect.top + rect.height / 2;
                physRef.current.halfCullW = rect.width / 2 + dimsRef.current.coverW * 1.6;
              }
              physRef.current.over = true;
              wakeLoop();
            }
          }}
          onPointerLeave={() => {
            const p = physRef.current;
            p.over = false;
            p.hoverIdx = -1;
            wakeLoop();
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') {
              e.preventDefault();
              stepBy(1);
            } else if (e.key === 'ArrowLeft') {
              e.preventDefault();
              stepBy(-1);
            } else if (e.key === 'Enter') {
              e.preventDefault();
              const current = visibleBooks[physRef.current.active];
              if (current) setDetailBook(current);
            }
          }}
          style={{ height: `${bookH + 34}px` }}
          className="lr-shelf touch-pan-y overscroll-x-contain cursor-grab active:cursor-grabbing focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent)] rounded-[6px]"
        >
          <div className="lr-stage">
            {visibleBooks.map((book, idx) => {
              const displayNum = String(idx + 1).padStart(2, '0');
              const showCoverImage = Boolean(book.coverUrl && !failedCovers[book.id]);

              return (
                <button
                  key={book.id}
                  ref={(node) => {
                    if (!bookRefs.current[idx]) {
                      bookRefs.current[idx] = { el: null, sp: null, cv: null, lift: 0, visible: true };
                    }
                    if (bookRefs.current[idx].el !== node) {
                      bookRefs.current[idx].el = node;
                      bookRefs.current[idx].lift = 0;
                      bookRefs.current[idx].visible = true;
                    }
                  }}
                  type="button"
                  aria-label={`${book.title} by ${book.author}`}
                  onPointerEnter={() => {
                    physRef.current.hoverIdx = idx;
                    wakeLoop();
                  }}
                  onClick={() => {
                    const p = physRef.current;
                    if (p.moved) {
                      p.moved = false;
                      return;
                    }
                    goToIndex(idx);
                    setDetailBook(book);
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
                  {/* 3D Spine Face */}
                  <div
                    ref={(node) => {
                      if (!bookRefs.current[idx]) {
                        bookRefs.current[idx] = { el: null, sp: null, cv: null, lift: 0, visible: true };
                      }
                      bookRefs.current[idx].sp = node;
                    }}
                    className="lr-face lr-sp"
                  >
                    <i className="lr-band">{displayNum}</i>
                    <span className="lr-st">{book.title}</span>
                    <span className="lr-au">{book.shortAuthor}</span>
                  </div>

                  {/* 3D Front Cover Face */}
                  <div
                    ref={(node) => {
                      if (!bookRefs.current[idx]) {
                        bookRefs.current[idx] = { el: null, sp: null, cv: null, lift: 0, visible: true };
                      }
                      bookRefs.current[idx].cv = node;
                    }}
                    className="lr-face lr-cv"
                  >
                    {showCoverImage ? (
                      <div
                        className="relative w-full h-full overflow-hidden"
                        style={{ backgroundColor: book.spineBg }}
                      >
                        <div
                          aria-hidden="true"
                          className={`absolute inset-0 transition-opacity duration-300 ease-out ${
                            loadedCovers[book.id] ? 'opacity-0 pointer-events-none' : 'opacity-100'
                          }`}
                        >
                          {renderFallbackJacket(book, displayNum)}
                        </div>
                        <img
                          src={book.coverUrl}
                          alt={`Book cover of ${book.title} by ${book.author}`}
                          loading="lazy"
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
                          className={`relative z-[1] w-full h-full object-cover transition-opacity duration-300 ease-out ${
                            loadedCovers[book.id] ? 'opacity-100' : 'opacity-0'
                          }`}
                        />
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

                  {/* Subtle Book Page Edges */}
                  <div className="lr-cv-pages" aria-hidden="true" />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Focused Book Caption + Controls Bar (updated via direct DOM refs for 0 re-render lag) */}
      {initialBook && (
        <div className="px-2 pt-1 border-t border-dashed border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div className="min-w-0 space-y-1 pt-2.5">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <span
                ref={captionNumRef}
                className="font-sans text-[11px] font-medium text-[var(--accent)] tabular-nums"
              >
                01
              </span>
              <h3
                ref={captionTitleRef}
                className="font-serif-editorial text-xl leading-snug text-[var(--text-primary)]"
              >
                {initialBook.title}
              </h3>
              <span className="text-[var(--text-faint)]" aria-hidden="true">·</span>
              <span
                ref={captionAuthorRef}
                className="font-sans text-[11.5px] font-medium text-[var(--text-muted)]"
              >
                {initialBook.author}
              </span>
            </div>
            <p
              ref={captionNoteRef}
              className="font-sans text-[12.5px] leading-relaxed text-[var(--text-secondary)] max-w-[60ch]"
            >
              {initialBook.note}
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0 sm:pt-2.5">
            <button
              type="button"
              onClick={() => {
                const current = visibleBooks[physRef.current.active] ?? visibleBooks[0];
                if (current) setDetailBook(current);
              }}
              className="inline-flex h-10 sm:h-8 items-center gap-1.5 rounded-[5px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 sm:px-2.5 font-sans text-[11px] font-medium text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer whitespace-nowrap"
            >
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Notes</span>
            </button>
            <button
              type="button"
              onClick={() => stepBy(-1)}
              aria-label="Previous book on shelf"
              className="inline-flex h-10 w-10 sm:h-8 sm:w-8 items-center justify-center rounded-[5px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <span
              ref={counterRef}
              className="font-sans text-[11px] font-medium text-[var(--text-faint)] px-1 tabular-nums"
            >
              1/{visibleBooks.length}
            </span>
            <button
              type="button"
              onClick={() => stepBy(1)}
              aria-label="Next book on shelf"
              className="inline-flex h-10 w-10 sm:h-8 sm:w-8 items-center justify-center rounded-[5px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Editorial Two-Column Book Detail Modal */}
      {detailBook &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="book-detail-title"
            onClick={() => setDetailBook(null)}
            className="vd-modal-backdrop fixed inset-0 z-[120] flex items-center justify-center bg-black/72 p-4 sm:p-6"
          >
          <div
            onClick={(e) => e.stopPropagation()}
            className="vd-modal-panel relative w-full max-w-[44rem] max-h-[90dvh] flex flex-col overflow-hidden rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-canvas)] shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-section-bar)] px-5 py-3 shrink-0">
              <div className="flex items-center gap-2 font-sans text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--text-muted)]">
                <span className="text-[var(--accent)] font-medium">{detailBook.group}</span>
                <span className="text-[var(--text-faint)]" aria-hidden="true">·</span>
                <span>{detailBook.shelf}</span>
              </div>
              <button
                type="button"
                onClick={() => setDetailBook(null)}
                aria-label="Close book notes"
                className="inline-flex h-11 w-11 sm:h-8 sm:w-8 items-center justify-center rounded-[4px] text-[var(--text-muted)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)] active:scale-95 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="overflow-y-auto overscroll-contain grid grid-cols-1 sm:grid-cols-[1fr_185px] gap-6 p-5 sm:p-7 items-start">
              <div className="space-y-4">
                <div>
                  <h3
                    id="book-detail-title"
                    className="font-serif-editorial text-[28px] sm:text-[32px] font-normal leading-tight tracking-[-0.015em] text-[var(--text-primary)] text-balance"
                  >
                    {detailBook.title}
                  </h3>
                  {detailBook.nativeTitle && (
                    <p className="mt-0.5 text-sm text-[var(--text-muted)]">{detailBook.nativeTitle}</p>
                  )}
                  <p className="mt-1.5 font-sans text-xs font-medium text-[var(--text-muted)]">
                    by {detailBook.author}
                  </p>
                </div>

                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                  {detailBook.note}
                </p>

                {detailBook.keyIdeas.length > 0 && (
                  <div className="pt-3 border-t border-dashed border-[var(--border-subtle)] space-y-2">
                    <p className="font-sans text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--accent)]">
                      Ideas that stayed
                    </p>
                    <ul className="space-y-1.5">
                      {detailBook.keyIdeas.map((idea, idx) => (
                        <li
                          key={idea}
                          className="flex items-baseline gap-2.5 text-xs leading-relaxed text-[var(--text-secondary)]"
                        >
                          <span className="font-sans text-[10.5px] font-medium text-[var(--text-faint)] tabular-nums">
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
                      className={`relative z-[1] w-full h-full object-cover transition-opacity duration-300 ease-out ${
                        loadedCovers[detailBook.id] ? 'opacity-100' : 'opacity-0'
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
        </div>,
          document.body
        )}
    </div>
  );
};
