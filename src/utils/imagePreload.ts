import type React from 'react';

const preloadedUrls = new Set<string>();

/** Preload a list of image URLs once into the browser cache without blocking paint. */
export function preloadImages(urls: readonly string[]): void {
  if (typeof window === 'undefined') return;
  for (const url of urls) {
    if (!url || preloadedUrls.has(url)) continue;
    preloadedUrls.add(url);
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
  }
}

export function getHomeFooterAssetUrls(theme: 'light' | 'dark'): string[] {
  const isDesktop =
    typeof window !== 'undefined' && window.matchMedia('(min-width: 768px)').matches;
  const variant = theme === 'dark' ? 'obsidian' : 'parchment';
  return [
    isDesktop
      ? `/art/home-footer-${variant}.webp?v=3`
      : `/art/home-footer-${variant}-md.webp?v=3`,
  ];
}

const ROUTE_ASSETS: Record<'about' | 'tech' | 'visuals', readonly string[]> = {
  about: ['/art/rider-dusk-wide.webp'],
  tech: [
    '/art/tech-golden-pear.webp',
    '/art/tech-plates/bharatmarg.webp',
    '/art/tech-plates/lokdarpan.webp',
    '/art/tech-plates/nanded-health.webp',
    '/art/tech-plates/airlytics.webp',
    '/art/roman-forum-tech.webp',
  ],
  visuals: [
    '/art/socrates-wide.webp',
    '/art/battle-hydaspes-md.webp',
    '/art/writing-senate.webp',
  ],
};

/** Prewarm hero paintings and plates on nav link hover/touch intent. */
export function preloadRouteAssets(key: string): void {
  if (key === 'about' || key === 'tech' || key === 'visuals') {
    preloadImages(ROUTE_ASSETS[key]);
  }
}

/** Gently warm the active theme footer and subpage hero art once the browser is idle. */
export function warmSiteImagesOnIdle(theme: 'light' | 'dark'): () => void {
  if (typeof window === 'undefined') return () => {};

  const run = () => {
    preloadImages([
      ...getHomeFooterAssetUrls(theme),
      '/art/credo-childhood.webp',
      '/art/atlas-plinth.webp',
      '/art/rider-dusk-wide.webp',
      '/art/socrates-wide.webp',
      '/art/tech-golden-pear-md.webp',
      '/art/writing-senate.webp',
    ]);
  };

  type IdleWindow = Window & {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
    cancelIdleCallback?: (id: number) => void;
  };
  const win = window as IdleWindow;

  if (typeof win.requestIdleCallback === 'function') {
    const id = win.requestIdleCallback(run, { timeout: 1500 });
    return () => {
      if (typeof win.cancelIdleCallback === 'function') win.cancelIdleCallback(id);
    };
  }
  const timer = window.setTimeout(run, 900);
  return () => window.clearTimeout(timer);
}

/** Callback ref for `.img-smooth` — skips fade for already-cached images so zero flicker happens. */
export function smoothImgRef(el: HTMLImageElement | null): void {
  if (!el) return;
  if (el.complete && el.naturalWidth > 0) {
    el.dataset.loaded = 'true';
  }
}

/** onLoad handler for `.img-smooth` — triggers smooth 260ms fade-in directly on DOM (zero re-render). */
export function handleSmoothImgLoad(e: React.SyntheticEvent<HTMLImageElement>): void {
  e.currentTarget.dataset.loaded = 'true';
}
