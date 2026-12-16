/**
 * Lightweight, non-blocking visitor & page-hit analytics loader for static hosting (GitHub Pages).
 * Supports GoatCounter (free, privacy-friendly, zero cookies), Google Analytics 4 (GA4),
 * and Cloudflare Web Analytics via Vite environment variables:
 *
 *   VITE_GOATCOUNTER_CODE="your-site-code"        (from https://www.goatcounter.com)
 *   VITE_GA_MEASUREMENT_ID="G-XXXXXXXXXX"         (from https://analytics.google.com)
 *   VITE_CF_BEACON_TOKEN="your-cloudflare-token"  (from Cloudflare Web Analytics)
 *
 * Scripts load asynchronously after mount so they never block first paint or scrolling.
 */

declare global {
  interface Window {
    goatcounter?: {
      count?: (vars?: { path?: string; title?: string; event?: boolean }) => void;
      no_onload?: boolean;
    };
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const GOATCOUNTER_CODE = (import.meta.env.VITE_GOATCOUNTER_CODE || '').trim();
const GA_MEASUREMENT_ID = (import.meta.env.VITE_GA_MEASUREMENT_ID || '').trim();
const CF_BEACON_TOKEN = (import.meta.env.VITE_CF_BEACON_TOKEN || '').trim();

let initialized = false;
let lastTrackedPath = '';

export function initAnalytics(): void {
  if (initialized || typeof window === 'undefined' || typeof document === 'undefined') return;
  initialized = true;

  // 1. GoatCounter (tiny ~3KB script, privacy-friendly, ideal for GitHub Pages)
  if (GOATCOUNTER_CODE && /^[a-z0-9-]+$/i.test(GOATCOUNTER_CODE)) {
    window.goatcounter = { ...(window.goatcounter ?? {}), no_onload: true };
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://gc.zgo.at/count.js';
    script.dataset.goatcounter = `https://${GOATCOUNTER_CODE}.goatcounter.com/count`;
    script.onload = () => {
      if (lastTrackedPath) {
        window.goatcounter?.count?.({ path: lastTrackedPath, title: document.title });
      }
    };
    document.head.appendChild(script);
  }

  // 2. Google Analytics 4 (GA4)
  if (GA_MEASUREMENT_ID && /^G-[A-Z0-9]+$/i.test(GA_MEASUREMENT_ID)) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer?.push(args);
    };
    window.gtag('js', new Date());
    window.gtag('config', GA_MEASUREMENT_ID, { send_page_view: false });

    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_MEASUREMENT_ID)}`;
    document.head.appendChild(script);
  }

  // 3. Cloudflare Web Analytics
  if (CF_BEACON_TOKEN && /^[a-f0-9]+$/i.test(CF_BEACON_TOKEN)) {
    const script = document.createElement('script');
    script.defer = true;
    script.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    script.dataset.cfBeacon = JSON.stringify({ token: CF_BEACON_TOKEN });
    document.head.appendChild(script);
  }
}

export function trackPageView(path: string, title?: string): void {
  if (typeof window === 'undefined') return;
  const normalizedPath = path || '/';
  if (normalizedPath === lastTrackedPath) return;
  lastTrackedPath = normalizedPath;

  const pageTitle = title || document.title;

  if (GOATCOUNTER_CODE && typeof window.goatcounter?.count === 'function') {
    window.goatcounter.count({ path: normalizedPath, title: pageTitle });
  }

  if (GA_MEASUREMENT_ID && typeof window.gtag === 'function') {
    window.gtag('event', 'page_view', {
      page_path: normalizedPath,
      page_title: pageTitle,
    });
  }
}
