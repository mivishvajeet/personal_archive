import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Focus,
  Maximize2,
  Moon,
  Pause,
  Play,
  Scan,
  Sun,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { ReadmeVisualInsight, VisualHotspotStep } from '../data/readmeVisualInsights';
import { ReadmeTourCard } from '../utils/readmeParser';

interface VisualSlide {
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
  /** 'hero' for top masthead banner, 'single' for single README figure, 'gallery' for multi-slide tour */
  variant?: 'hero' | 'single' | 'gallery';
}

function getSlideSteps(slide: VisualSlide): VisualHotspotStep[] {
  if (slide.insight && slide.insight.steps.length > 0) {
    return slide.insight.steps;
  }
  return [
    {
      id: 'overview',
      label: slide.title || 'Overview',
      caption: slide.description || slide.alt || 'Live visual capture from the repository.',
      x: 50,
      y: 50,
      zoom: 1.12,
    },
  ];
}

export const ReadmeVisualStage: React.FC<ReadmeVisualStageProps> = ({
  slides,
  theme,
  variant = slides.length > 1 ? 'gallery' : 'single',
}) => {
  const [slideIdx, setSlideIdx] = useState(0);
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [spotlightZoom, setSpotlightZoom] = useState(false);
  const [surfaceMode, setSurfaceMode] = useState<'auto' | 'light' | 'dark'>('auto');
  const [imgLoaded, setImgLoaded] = useState<Record<string, boolean>>({});
  const [imgError, setImgError] = useState<Record<string, boolean>>({});
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxZoomed, setLightboxZoomed] = useState(false);
  const mainImgRef = useRef<HTMLImageElement | null>(null);

  const safeSlideIdx = Math.min(slideIdx, Math.max(0, slides.length - 1));
  const activeSlide = slides[safeSlideIdx];
  const steps = activeSlide ? getSlideSteps(activeSlide) : [];
  const safeStepIdx = Math.min(stepIdx, Math.max(0, steps.length - 1));
  const activeStep = steps[safeStepIdx];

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

  const nextBeat = useCallback(() => {
    if (!activeSlide) return;
    if (safeStepIdx < steps.length - 1) {
      setStepIdx(safeStepIdx + 1);
    } else if (slides.length > 1) {
      setSlideIdx((prev) => (prev + 1) % slides.length);
      setStepIdx(0);
    } else {
      setStepIdx(0);
    }
  }, [activeSlide, safeStepIdx, slides.length, steps.length]);

  const prevBeat = useCallback(() => {
    if (!activeSlide) return;
    if (safeStepIdx > 0) {
      setStepIdx(safeStepIdx - 1);
    } else if (slides.length > 1) {
      const prevSlide = (safeSlideIdx - 1 + slides.length) % slides.length;
      const prevSteps = getSlideSteps(slides[prevSlide]);
      setSlideIdx(prevSlide);
      setStepIdx(Math.max(0, prevSteps.length - 1));
    } else {
      setStepIdx(Math.max(0, steps.length - 1));
    }
  }, [activeSlide, safeSlideIdx, safeStepIdx, slides, steps.length]);

  // Detect already-cached images synchronously on Safari / fast cache hits
  useEffect(() => {
    const img = mainImgRef.current;
    if (activeImageSrc && img && img.complete && img.naturalWidth > 0) {
      setImgLoaded((prev) => (prev[activeImageSrc] ? prev : { ...prev, [activeImageSrc]: true }));
    }
  }, [activeImageSrc]);

  // Respect prefers-reduced-motion when auto-stepping animations
  useEffect(() => {
    if (!isPlaying) return;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setInterval(() => {
      nextBeat();
    }, 3800);
    return () => window.clearInterval(timer);
  }, [isPlaying, nextBeat]);

  // Keyboard navigation when lightbox is open
  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxOpen(false);
        setLightboxZoomed(false);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setSlideIdx((prev) => (prev + 1) % slides.length);
        setStepIdx(0);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setSlideIdx((prev) => (prev - 1 + slides.length) % slides.length);
        setStepIdx(0);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen, slides.length]);

  if (!activeSlide) return null;

  // Compute clamped GPU transform for spotlight optical magnification around target hotspot
  const zoomScale = spotlightZoom && activeStep ? activeStep.zoom ?? 1.24 : 1;
  const maxPan = ((zoomScale - 1) / zoomScale) * 48;
  const panX = activeStep ? Math.max(-maxPan, Math.min(maxPan, (50 - activeStep.x) * 0.52)) : 0;
  const panY = activeStep ? Math.max(-maxPan, Math.min(maxPan, (50 - activeStep.y) * 0.52)) : 0;

  const isLoaded = Boolean(imgLoaded[activeImageSrc]);
  const hasFailed = Boolean(imgError[activeImageSrc]);

  const isMultiSlide = slides.length > 1;
  const hasInteractiveLens = steps.length > 1 || activeSlide.insight !== null;

  return (
    <div
      className={`my-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden transition-colors ${
        variant === 'hero' ? 'my-4' : ''
      }`}
    >
      {/* Interactive Stage Top Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 sm:px-4 py-2.5 border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/45">
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-mono-code text-[10px] tracking-[0.14em] uppercase text-[var(--text-muted)] truncate">
            {activeSlide.insight?.tag ||
              (isMultiSlide ? `VISUAL TOUR · ${safeSlideIdx + 1}/${slides.length}` : 'README FIGURE')}
          </span>
          {activeSlide.title && (
            <>
              <span className="text-[var(--text-faint)]" aria-hidden="true">
                ·
              </span>
              <span className="text-[12px] font-medium text-[var(--text-primary)] truncate">
                {activeSlide.title}
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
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
              title="Compare Light / Dark screenshot variant from README"
              className="inline-flex h-7 items-center gap-1.5 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 font-mono-code text-[10.5px] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              {effectiveDark ? (
                <Moon className="w-3 h-3" aria-hidden="true" />
              ) : (
                <Sun className="w-3 h-3" aria-hidden="true" />
              )}
              <span>{effectiveDark ? 'Dark UI' : 'Light UI'}</span>
            </button>
          )}

          {hasInteractiveLens && variant !== 'hero' && (
            <button
              type="button"
              onClick={() => setSpotlightZoom((prev) => !prev)}
              aria-pressed={spotlightZoom}
              title={spotlightZoom ? 'Return to full view' : 'Zoom spotlight into active annotation'}
              className={`inline-flex h-7 items-center gap-1 rounded-[6px] border px-2 font-mono-code text-[10.5px] transition-colors cursor-pointer ${
                spotlightZoom
                  ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--bg-canvas)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Focus className="w-3 h-3" aria-hidden="true" />
              <span className="hidden sm:inline">{spotlightZoom ? 'Locked Lens' : 'Focus Lens'}</span>
            </button>
          )}

          {hasInteractiveLens && (
            <button
              type="button"
              onClick={() => setIsPlaying((prev) => !prev)}
              aria-pressed={isPlaying}
              title={isPlaying ? 'Pause guided tour' : 'Play animated guided walkthrough'}
              className={`inline-flex h-7 items-center gap-1 rounded-[6px] border px-2 font-mono-code text-[10.5px] transition-colors cursor-pointer ${
                isPlaying
                  ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--bg-canvas)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
              }`}
            >
              {isPlaying ? (
                <Pause className="w-3 h-3" aria-hidden="true" />
              ) : (
                <Play className="w-3 h-3" aria-hidden="true" />
              )}
              <span>{isPlaying ? 'Pause' : 'Walkthrough'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setLightboxOpen(true);
            }}
            aria-label="Inspect full resolution image"
            title="Expand visual inspection"
            className="inline-flex h-7 w-7 items-center justify-center rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
          >
            <Maximize2 className="w-3 h-3" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Animated Viewport Frame */}
      <div className="relative bg-[var(--bg-secondary)]/35 overflow-hidden group">
        {/* Skeleton backdrop while remote image streams */}
        {!isLoaded && !hasFailed && (
          <div className="aspect-[16/9] w-full flex flex-col items-center justify-center gap-2 bg-[var(--bg-secondary)]/60 animate-pulse">
            <Scan className="w-5 h-5 text-[var(--text-faint)]" aria-hidden="true" />
            <span className="font-mono-code text-[11px] text-[var(--text-faint)]">
              Loading repository asset…
            </span>
          </div>
        )}

        {hasFailed ? (
          <div className="aspect-[16/9] w-full flex flex-col items-center justify-center gap-2 px-6 text-center bg-[var(--bg-secondary)]/45">
            <p className="text-[13px] font-medium text-[var(--text-secondary)]">
              {activeSlide.title || activeSlide.alt || 'Visual preview unavailable'}
            </p>
            <p className="font-mono-code text-[11px] text-[var(--text-faint)] max-w-[44ch] truncate">
              {activeImageSrc}
            </p>
          </div>
        ) : (
          <div
            className={`relative w-full overflow-hidden transition-opacity duration-300 ${
              isLoaded ? 'opacity-100' : 'opacity-0 absolute inset-0 pointer-events-none'
            }`}
          >
            {/* Transformed Canvas containing both image & calibrated hotspot pins so coords match */}
            <div
              className="relative w-full will-change-transform transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                transform: `scale(${zoomScale}) translate3d(${panX}%, ${panY}%, 0)`,
                transformOrigin: 'center center',
              }}
            >
              <img
                ref={mainImgRef}
                src={activeImageSrc}
                alt={activeSlide.alt || activeSlide.title || 'Project screenshot'}
                loading="eager"
                decoding="async"
                onLoad={() =>
                  setImgLoaded((prev) => ({ ...prev, [activeImageSrc]: true }))
                }
                onError={() =>
                  setImgError((prev) => ({ ...prev, [activeImageSrc]: true }))
                }
                className="block w-full h-auto max-h-[520px] object-contain mx-auto select-none"
              />

              {/* Subtle radial optical spotlight dimming around focused region when interactive lens active */}
              {spotlightZoom && activeStep && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 transition-opacity duration-500"
                  style={{
                    background: `radial-gradient(circle 28% at ${activeStep.x}% ${activeStep.y}%, transparent 0%, rgba(10,10,10,0.42) 100%)`,
                  }}
                />
              )}

              {/* Animated interactive hotspot markers */}
              {hasInteractiveLens &&
                variant !== 'hero' &&
                steps.map((step, idx) => {
                  const isActive = idx === safeStepIdx;
                  return (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => {
                        setIsPlaying(false);
                        setStepIdx(idx);
                      }}
                      aria-label={`Inspect ${step.label}`}
                      style={{
                        left: `${step.x}%`,
                        top: `${step.y}%`,
                      }}
                      className={`group/pin absolute -translate-x-1/2 -translate-y-1/2 z-10 flex items-center justify-center rounded-full cursor-pointer transition-transform duration-300 focus:outline-none ${
                        isActive ? 'scale-110 z-20' : 'scale-90 opacity-75 hover:opacity-100 hover:scale-105'
                      }`}
                    >
                      {/* Animated concentric signal ripple */}
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="readme-beacon-ring absolute -inset-2.5 rounded-full border border-[var(--text-primary)]/70 bg-[var(--bg-canvas)]/20"
                        />
                      )}
                      <span
                        className={`relative inline-flex h-6 w-6 items-center justify-center rounded-full font-mono-code text-[10px] font-medium shadow-md border transition-colors ${
                          isActive
                            ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)] border-[var(--bg-canvas)]'
                            : 'bg-[var(--bg-canvas)]/92 text-[var(--text-primary)] border-[var(--border-strong)]'
                        }`}
                      >
                        {idx + 1}
                      </span>
                    </button>
                  );
                })}
            </div>
          </div>
        )}

        {/* Quick Left/Right slide buttons on multi-slide tour */}
        {isMultiSlide && (
          <>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setSlideIdx((prev) => (prev - 1 + slides.length) % slides.length);
                setStepIdx(0);
              }}
              aria-label="Previous screenshot"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 z-20 inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-canvas)]/88 text-[var(--text-primary)] shadow-sm backdrop-blur-sm opacity-85 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity hover:bg-[var(--bg-canvas)] cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setSlideIdx((prev) => (prev + 1) % slides.length);
                setStepIdx(0);
              }}
              aria-label="Next screenshot"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 z-20 inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-canvas)]/88 text-[var(--text-primary)] shadow-sm backdrop-blur-sm opacity-85 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity hover:bg-[var(--bg-canvas)] cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      {/* Synchronized Animated Explanation Console */}
      {activeStep && (
        <div className="border-t border-[var(--border-subtle)] px-4 sm:px-5 py-3.5 bg-[var(--bg-surface)] space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5">
            <div key={`${activeSlide.id}-${activeStep.id}`} className="readme-callout-enter space-y-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-mono-code text-[10.5px] tabular-nums text-[var(--text-faint)]">
                  {String(safeStepIdx + 1).padStart(2, '0')} / {String(steps.length).padStart(2, '0')}
                </span>
                <h4 className="text-[13.5px] font-medium text-[var(--text-primary)]">
                  {activeStep.label}
                </h4>
              </div>
              <p className="text-[13px] leading-[1.6] text-[var(--text-secondary)]">
                {activeStep.caption}
              </p>
              {activeSlide.description && safeStepIdx === 0 && activeSlide.description !== activeStep.caption && (
                <p className="text-[12px] leading-[1.55] text-[var(--text-muted)] pt-0.5">
                  {activeSlide.description}
                </p>
              )}
            </div>

            {steps.length > 1 && (
              <div className="flex items-center gap-1.5 shrink-0 pt-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    prevBeat();
                  }}
                  aria-label="Previous visual callout"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-[6px] border border-[var(--border-subtle)] text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    nextBeat();
                  }}
                  aria-label="Next visual callout"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-[6px] border border-[var(--border-subtle)] text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          {/* Clickable Step Tabs */}
          {steps.length > 1 && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 border-t border-[var(--border-subtle)]/70">
              {steps.map((s, idx) => {
                const active = idx === safeStepIdx;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      setStepIdx(idx);
                    }}
                    className={`inline-flex items-center gap-1.5 font-mono-code text-[11px] py-0.5 transition-colors cursor-pointer ${
                      active
                        ? 'text-[var(--text-primary)] underline underline-offset-4'
                        : 'text-[var(--text-faint)] hover:text-[var(--text-secondary)]'
                    }`}
                  >
                    <span className="tabular-nums">{idx + 1}.</span>
                    <span>{s.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Multi-Slide Interactive Thumbnail Filmstrip (e.g. Nanded-Health 8-view Data Tour) */}
      {isMultiSlide && (
        <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)]/35 px-3 sm:px-4 py-3">
          <div className="flex items-stretch gap-2.5 overflow-x-auto no-scrollbar pb-0.5">
            {slides.map((slide, idx) => {
              const selected = idx === safeSlideIdx;
              const thumbSrc = effectiveDark && slide.darkSrc ? slide.darkSrc : slide.lightSrc;
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setSlideIdx(idx);
                    setStepIdx(0);
                  }}
                  aria-current={selected ? 'true' : undefined}
                  className={`group/thumb flex w-[148px] shrink-0 flex-col rounded-lg border overflow-hidden text-left transition-all cursor-pointer ${
                    selected
                      ? 'border-[var(--text-primary)] bg-[var(--bg-surface)] shadow-sm'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]/70 opacity-75 hover:opacity-100 hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="relative aspect-[16/10] w-full bg-[var(--bg-secondary)] overflow-hidden">
                    <img
                      src={thumbSrc}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover/thumb:scale-[1.03]"
                    />
                    <span
                      className={`absolute top-1.5 left-1.5 inline-flex h-4 px-1 items-center rounded font-mono-code text-[9px] tabular-nums ${
                        selected
                          ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)]'
                          : 'bg-[var(--bg-canvas)]/88 text-[var(--text-primary)]'
                      }`}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <div className="px-2 py-1.5">
                    <p className="text-[11px] font-medium leading-tight text-[var(--text-primary)] line-clamp-2">
                      {slide.title || slide.alt}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* High-Resolution Interactive Lightbox Inspector */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeSlide.title || activeSlide.alt || 'Visual inspection'}
          onClick={() => {
            setLightboxOpen(false);
            setLightboxZoomed(false);
          }}
          className="vd-modal-backdrop fixed inset-0 z-50 flex flex-col justify-between bg-black/88 backdrop-blur-md p-3 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex items-center justify-between gap-3 text-white/90"
          >
            <div className="min-w-0">
              <p className="font-mono-code text-[10.5px] uppercase tracking-[0.14em] text-white/60">
                {activeSlide.insight?.tag || 'INSPECTION'}
                {isMultiSlide ? ` · ${safeSlideIdx + 1}/${slides.length}` : ''}
              </p>
              <p className="text-[14px] font-medium truncate">
                {activeSlide.title || activeSlide.alt}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setLightboxZoomed((prev) => !prev)}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-2.5 font-mono-code text-[11px] text-white hover:bg-white/20 transition-colors cursor-pointer"
              >
                {lightboxZoomed ? (
                  <>
                    <ZoomOut className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Fit</span>
                  </>
                ) : (
                  <>
                    <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Zoom 1.6×</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setLightboxOpen(false);
                  setLightboxZoomed(false);
                }}
                aria-label="Close inspection"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/20 bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div
            onClick={(e) => e.stopPropagation()}
            className="flex-1 min-h-0 my-3 flex items-center justify-center overflow-auto"
          >
            <img
              src={activeImageSrc}
              alt={activeSlide.alt || activeSlide.title}
              onClick={() => setLightboxZoomed((prev) => !prev)}
              className={`rounded-lg border border-white/15 bg-black/40 transition-transform duration-300 cursor-zoom-in ${
                lightboxZoomed
                  ? 'max-w-none scale-[1.35] origin-center cursor-zoom-out'
                  : 'max-h-[74vh] max-w-full object-contain'
              }`}
            />
          </div>

          <div
            onClick={(e) => e.stopPropagation()}
            className="flex flex-wrap items-center justify-between gap-3 text-white/80"
          >
            <p className="text-[12.5px] max-w-[70ch]">
              {activeStep?.caption || activeSlide.description || activeSlide.alt}
            </p>
            {isMultiSlide && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSlideIdx((prev) => (prev - 1 + slides.length) % slides.length);
                    setStepIdx(0);
                  }}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/20 bg-white/10 px-3 font-mono-code text-[11px] hover:bg-white/20 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSlideIdx((prev) => (prev + 1) % slides.length);
                    setStepIdx(0);
                  }}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/20 bg-white/10 px-3 font-mono-code text-[11px] hover:bg-white/20 cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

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
