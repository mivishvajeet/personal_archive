import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Moon,
  Sun,
  X,
} from 'lucide-react';
import { ReadmeVisualInsight } from '../data/readmeVisualInsights';
import { ReadmeTourCard } from '../utils/readmeParser';

export interface VisualSlide {
  id: string;
  lightSrc: string;
  darkSrc?: string;
  alt: string;
  title?: string;
  description?: string;
  insight: ReadmeVisualInsight | null;
}

interface ReadmeVisualStageProps {
  slides: VisualSlide[];
  theme: 'dark' | 'light';
  variant?: 'hero' | 'single' | 'gallery';
}

export const ReadmeVisualStage: React.FC<ReadmeVisualStageProps> = memo(
  ({ slides, theme, variant = slides.length > 1 ? 'gallery' : 'single' }) => {
    const [slideIdx, setSlideIdx] = useState(0);
    const [surfaceMode, setSurfaceMode] = useState<'auto' | 'light' | 'dark'>('auto');
    const [imgLoaded, setImgLoaded] = useState<Record<string, boolean>>({});
    const [imgError, setImgError] = useState<Record<string, boolean>>({});
    const [lightboxOpen, setLightboxOpen] = useState(false);
    const mainImgRef = useRef<HTMLImageElement | null>(null);

    const safeSlideIdx = Math.min(slideIdx, Math.max(0, slides.length - 1));
    const activeSlide = slides[safeSlideIdx];

    const effectiveDark =
      surfaceMode === 'dark' ? true : surfaceMode === 'light' ? false : theme === 'dark';
    const hasThemeVariants = Boolean(
      activeSlide?.darkSrc && activeSlide.darkSrc !== activeSlide.lightSrc
    );
    const activeImageSrc = activeSlide
      ? effectiveDark && activeSlide.darkSrc
        ? activeSlide.darkSrc
        : activeSlide.lightSrc
      : '';

    const isMultiSlide = slides.length > 1;
    const isGif = /\.gif(?:$|[?#])/i.test(activeImageSrc);

    const goNext = useCallback(() => {
      if (slides.length <= 1) return;
      setSlideIdx((prev) => (prev + 1) % slides.length);
    }, [slides.length]);

    const goPrev = useCallback(() => {
      if (slides.length <= 1) return;
      setSlideIdx((prev) => (prev - 1 + slides.length) % slides.length);
    }, [slides.length]);

    useEffect(() => {
      const img = mainImgRef.current;
      if (activeImageSrc && img && img.complete && img.naturalWidth > 0) {
        setImgLoaded((prev) => (prev[activeImageSrc] ? prev : { ...prev, [activeImageSrc]: true }));
      }
    }, [activeImageSrc]);

    useEffect(() => {
      if (!lightboxOpen) return;
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          setLightboxOpen(false);
        } else if (e.key === 'ArrowRight' && isMultiSlide) {
          e.preventDefault();
          goNext();
        } else if (e.key === 'ArrowLeft' && isMultiSlide) {
          e.preventDefault();
          goPrev();
        }
      };
      window.addEventListener('keydown', onKey);
      return () => window.removeEventListener('keydown', onKey);
    }, [goNext, goPrev, isMultiSlide, lightboxOpen]);

    if (!activeSlide) return null;

    const isLoaded = Boolean(imgLoaded[activeImageSrc]);
    const hasFailed = Boolean(imgError[activeImageSrc]);
    const captionTitle = activeSlide.title || activeSlide.alt;
    const captionDetail =
      activeSlide.description && activeSlide.description !== captionTitle
        ? activeSlide.description
        : undefined;

    return (
      <figure className="my-5 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
        {/* Stable aspect-locked media frame (zero scroll-height jumping while loading) */}
        <div className="relative aspect-[16/10] w-full bg-[var(--bg-secondary)]/35 overflow-hidden">
          {!isLoaded && !hasFailed && (
            <div className="absolute inset-0 flex items-center justify-center px-4 text-center">
              <span className="font-sans text-[11.5px] text-[var(--text-faint)]">
                Loading {isGif ? 'walkthrough' : 'preview'}…
              </span>
            </div>
          )}

          {hasFailed ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 px-6 text-center">
              <p className="text-[13px] font-medium text-[var(--text-secondary)]">
                {captionTitle || 'Preview unavailable'}
              </p>
              <span className="font-sans text-[11.5px] text-[var(--text-faint)]">
                Image could not be loaded
              </span>
            </div>
          ) : (
            <img
              ref={mainImgRef}
              src={activeImageSrc}
              alt={activeSlide.alt || activeSlide.title || 'Project visual'}
              loading={variant === 'hero' ? 'eager' : 'lazy'}
              decoding="async"
              referrerPolicy="no-referrer"
              onClick={() => setLightboxOpen(true)}
              onLoad={() =>
                setImgLoaded((prev) => ({ ...prev, [activeImageSrc]: true }))
              }
              onError={() =>
                setImgError((prev) => ({ ...prev, [activeImageSrc]: true }))
              }
              className={`h-full w-full object-contain select-none cursor-zoom-in transition-opacity duration-200 ${
                isLoaded ? 'opacity-100' : 'opacity-0'
              }`}
            />
          )}

          {isMultiSlide && (
            <>
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous screenshot"
                className="absolute left-2 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-canvas)]/92 text-[var(--text-primary)] shadow-sm transition-colors hover:bg-[var(--bg-canvas)] cursor-pointer touch-manipulation"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next screenshot"
                className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-canvas)]/92 text-[var(--text-primary)] shadow-sm transition-colors hover:bg-[var(--bg-canvas)] cursor-pointer touch-manipulation"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </>
          )}
        </div>

        {/* Minimal caption & essential controls */}
        <figcaption className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[var(--border-subtle)] px-3.5 sm:px-4 py-2.5 bg-[var(--bg-surface)]">
          <div className="min-w-0 flex-1 space-y-0.5">
            {captionTitle && (
              <p className="text-[12.5px] sm:text-[13px] font-medium text-[var(--text-primary)] leading-snug">
                {captionTitle}
              </p>
            )}
            {captionDetail && (
              <p className="text-[12px] text-[var(--text-muted)] leading-relaxed line-clamp-2 sm:line-clamp-none">
                {captionDetail}
              </p>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {isMultiSlide && (
              <span className="font-sans text-[11px] font-medium tabular-nums text-[var(--text-faint)] pr-1">
                {safeSlideIdx + 1} / {slides.length}
              </span>
            )}

            {hasThemeVariants && (
              <button
                type="button"
                onClick={() =>
                  setSurfaceMode((prev) =>
                    prev === 'auto'
                      ? theme === 'dark'
                        ? 'light'
                        : 'dark'
                      : prev === 'dark'
                        ? 'light'
                        : 'dark'
                  )
                }
                aria-label="Toggle light and dark UI screenshot"
                className="inline-flex h-8 items-center gap-1.5 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 font-sans text-[11px] font-medium text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] transition-colors cursor-pointer touch-manipulation"
              >
                {effectiveDark ? (
                  <Moon className="w-3 h-3" aria-hidden="true" />
                ) : (
                  <Sun className="w-3 h-3" aria-hidden="true" />
                )}
                <span>{effectiveDark ? 'Dark' : 'Light'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label="Expand image"
              className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] transition-colors cursor-pointer touch-manipulation"
            >
              <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </figcaption>

        {/* Clean full-screen lightbox */}
        {lightboxOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={captionTitle || 'Image preview'}
            onClick={() => setLightboxOpen(false)}
            className="vd-modal-backdrop fixed inset-0 z-50 flex flex-col justify-between bg-black/92 p-3 sm:p-6"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex items-center justify-between gap-3 text-white"
            >
              <p className="text-[13.5px] font-medium truncate">
                {captionTitle}
                {isMultiSlide ? ` (${safeSlideIdx + 1}/${slides.length})` : ''}
              </p>

              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close preview"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/20 bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer shrink-0 touch-manipulation"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div
              onClick={(e) => e.stopPropagation()}
              className="flex-1 min-h-0 my-3 flex items-center justify-center overflow-auto"
            >
              <img
                src={activeImageSrc}
                alt={activeSlide.alt || activeSlide.title}
                referrerPolicy="no-referrer"
                className="max-h-[80vh] max-w-full rounded-lg border border-white/15 object-contain"
              />
            </div>

            <div
              onClick={(e) => e.stopPropagation()}
              className="flex flex-wrap items-center justify-between gap-3 text-white/80"
            >
              <p className="text-[12.5px] max-w-[68ch]">
                {captionDetail || activeSlide.alt}
              </p>
              {isMultiSlide && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={goPrev}
                    className="inline-flex h-9 items-center gap-1 rounded-lg border border-white/20 bg-white/10 px-3 font-sans text-[11px] font-medium hover:bg-white/20 cursor-pointer touch-manipulation"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Prev</span>
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    className="inline-flex h-9 items-center gap-1 rounded-lg border border-white/20 bg-white/10 px-3 font-sans text-[11px] font-medium hover:bg-white/20 cursor-pointer touch-manipulation"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </figure>
    );
  }
);

ReadmeVisualStage.displayName = 'ReadmeVisualStage';

export function mapTourCardsToSlides(cards: ReadmeTourCard[]): VisualSlide[] {
  return cards.map((card) => ({
    id: card.id,
    lightSrc: card.src,
    darkSrc: card.darkSrc,
    alt: card.alt,
    title: card.title,
    description: card.description,
    insight: card.insight,
  }));
}
