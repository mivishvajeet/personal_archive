import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, RefreshCw } from 'lucide-react';
import { BUNDLED_GITHUB_CONTRIBUTIONS } from '../data/githubContributionsSnapshot';

interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

interface ContributionResponse {
  total?: Record<string, number>;
  contributions?: unknown[];
}

interface GitHubContributionsProps {
  username: string;
  profileUrl: string;
  theme: 'light' | 'dark';
}

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const LEVEL_COLORS = {
  light: ['#f4f4f5', '#bbf7d0', '#4ade80', '#16a34a', '#15803d'],
  dark: ['#191918', '#064e3b', '#047857', '#10b981', '#34d399'],
};

function formatDateLabel(isoDate: string): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3) return isoDate;
  const dt = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  return dt.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

interface ServerContributionPayload {
  year?: string;
  availableYears?: string[];
  total?: number | Record<string, number>;
  contributions?: unknown[];
}

const STORAGE_PREFIX = 'vd_gh_contrib_v3';

function sanitizeContributionDays(raw: unknown): ContributionDay[] {
  if (!Array.isArray(raw)) return [];
  const clean: ContributionDay[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as { date?: unknown; count?: unknown; level?: unknown };
    if (typeof rec.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(rec.date)) continue;
    const countNum = Number(rec.count);
    const count = Number.isFinite(countNum) && countNum >= 0 ? Math.floor(countNum) : 0;
    const levelNum = Number(rec.level);
    const clampedLevel =
      Number.isFinite(levelNum) && levelNum >= 0 && levelNum <= 4
        ? (Math.floor(levelNum) as 0 | 1 | 2 | 3 | 4)
        : count > 0
          ? 1
          : 0;
    clean.push({
      date: rec.date,
      count,
      level: clampedLevel,
    });
  }
  clean.sort((a, b) => a.date.localeCompare(b.date));
  return clean;
}

function getBundledSnapshot(
  username: string,
  yearParam: string
): { days: ContributionDay[]; total: number; availableYears: string[] } | null {
  if (username.toLowerCase() !== BUNDLED_GITHUB_CONTRIBUTIONS.username.toLowerCase()) {
    return null;
  }
  const entry = BUNDLED_GITHUB_CONTRIBUTIONS.years[yearParam];
  if (!entry || !Array.isArray(entry.days) || entry.days.length === 0) {
    return null;
  }
  const days: ContributionDay[] = entry.days.map(([date, count, level]) => ({
    date,
    count,
    level,
  }));
  return {
    days,
    total:
      typeof entry.total === 'number'
        ? entry.total
        : days.reduce((sum, d) => sum + d.count, 0),
    availableYears: BUNDLED_GITHUB_CONTRIBUTIONS.availableYears,
  };
}

function readStoredSnapshot(
  username: string,
  yearParam: string
): { days: ContributionDay[]; total: number; availableYears?: string[] } | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}:${username}:${yearParam}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as {
      days?: unknown;
      total?: number;
      availableYears?: unknown;
    };
    const days = sanitizeContributionDays(parsed.days);
    if (days.length === 0) return null;
    const availableYears = Array.isArray(parsed.availableYears)
      ? parsed.availableYears.filter((yr): yr is string => typeof yr === 'string' && /^\d{4}$/.test(yr))
      : undefined;
    return {
      days,
      total:
        typeof parsed.total === 'number' && Number.isFinite(parsed.total)
          ? parsed.total
          : days.reduce((sum, d) => sum + d.count, 0),
      availableYears,
    };
  } catch {
    return null;
  }
}

function writeStoredSnapshot(
  username: string,
  yearParam: string,
  snapshot: { days: ContributionDay[]; total: number; availableYears?: string[] }
): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(
      `${STORAGE_PREFIX}:${username}:${yearParam}`,
      JSON.stringify(snapshot)
    );
  } catch {
    // Ignore quota/storage errors
  }
}

function getImmediateSnapshot(
  username: string,
  yearParam: string
): { days: ContributionDay[]; total: number; availableYears?: string[] } | null {
  return readStoredSnapshot(username, yearParam) ?? getBundledSnapshot(username, yearParam);
}

async function fetchJsonWithTimeout(url: string, timeoutMs: number): Promise<unknown> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      cache: 'no-store',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    const trimmed = text.trim();
    if (!trimmed || trimmed.startsWith('<')) {
      throw new Error('Non-JSON response');
    }
    return JSON.parse(trimmed) as unknown;
  } finally {
    window.clearTimeout(timer);
  }
}

interface StaticContributionsSnapshot {
  availableYears?: string[];
  years?: Record<string, { total?: number; contributions?: unknown[] }>;
}

const MEM_CACHE_TTL_MS = 30 * 1000;

export const GitHubContributions: React.FC<GitHubContributionsProps> = ({
  username,
  profileUrl,
  theme,
}) => {
  const initialSnapshot = useMemo(() => getImmediateSnapshot(username, 'last'), [username]);

  const [selectedYear, setSelectedYear] = useState<string>('last');
  const [availableYears, setAvailableYears] = useState<string[]>(() =>
    initialSnapshot?.availableYears && initialSnapshot.availableYears.length > 0
      ? initialSnapshot.availableYears
      : username.toLowerCase() === BUNDLED_GITHUB_CONTRIBUTIONS.username.toLowerCase()
        ? BUNDLED_GITHUB_CONTRIBUTIONS.availableYears
        : []
  );
  const [days, setDays] = useState<ContributionDay[]>(() => initialSnapshot?.days ?? []);
  const [totalCount, setTotalCount] = useState<number | null>(() =>
    initialSnapshot ? initialSnapshot.total : null
  );
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>(() =>
    initialSnapshot && initialSnapshot.days.length > 0 ? 'ready' : 'loading'
  );
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [hoveredDay, setHoveredDay] = useState<ContributionDay | null>(null);
  const cacheRef = useRef<
    Record<string, { days: ContributionDay[]; total: number; fetchedAt: number; isLive: boolean }>
  >({});
  const staticSnapshotRef = useRef<StaticContributionsSnapshot | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const requestSeqRef = useRef(0);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const fetchContributions = useCallback(
    async (yearParam: string, manualRefresh = false) => {
      const seq = ++requestSeqRef.current;
      const now = Date.now();
      const memCached = !manualRefresh ? cacheRef.current[yearParam] : undefined;
      if (memCached && memCached.isLive && now - memCached.fetchedAt < MEM_CACHE_TTL_MS) {
        setDays(memCached.days);
        setTotalCount(memCached.total);
        setHoveredDay(null);
        setStatus('ready');
        setIsRefreshing(false);
        return;
      }

      let hasImmediateData = false;
      const immediate = memCached ?? getImmediateSnapshot(username, yearParam);
      if (immediate && immediate.days.length > 0) {
        setDays(immediate.days);
        setTotalCount(immediate.total);
        if ('availableYears' in immediate && immediate.availableYears && immediate.availableYears.length > 0) {
          setAvailableYears(immediate.availableYears);
        }
        setHoveredDay(null);
        setStatus('ready');
        setIsRefreshing(true);
        hasImmediateData = true;
      } else if (manualRefresh || Object.keys(cacheRef.current).length > 0) {
        setIsRefreshing(true);
      } else {
        setStatus('loading');
      }

      const applyData = (
        list: ContributionDay[],
        total: number,
        years: string[] | undefined,
        options: { isLive: boolean; persist: boolean; allowDowngrade?: boolean }
      ) => {
        if (!mountedRef.current || seq !== requestSeqRef.current || list.length === 0) return;
        const currentBest =
          cacheRef.current[yearParam] ?? getImmediateSnapshot(username, yearParam);
        if (options.allowDowngrade === false && currentBest && currentBest.days.length > 0) {
          const prevLast = currentBest.days[currentBest.days.length - 1]?.date ?? '';
          const nextLast = list[list.length - 1]?.date ?? '';
          if (nextLast < prevLast || (nextLast === prevLast && total < currentBest.total)) {
            return;
          }
        }
        hasImmediateData = true;
        cacheRef.current[yearParam] = {
          days: list,
          total,
          fetchedAt: Date.now(),
          isLive: options.isLive,
        };
        if (years && years.length > 0) {
          setAvailableYears((prev) => {
            const merged = Array.from(
              new Set([...prev, ...years].filter((yr) => /^\d{4}$/.test(yr)))
            ).sort((a, b) => Number(b) - Number(a));
            return merged.slice(0, 6);
          });
        }
        if (options.persist) {
          writeStoredSnapshot(username, yearParam, {
            days: list,
            total,
            availableYears: years,
          });
        }
        setDays(list);
        setTotalCount(total);
        setHoveredDay(null);
        setStatus('ready');
      };

      const loadStaticSnapshot = async (): Promise<boolean> => {
        try {
          if (!staticSnapshotRef.current) {
            const snap = (await fetchJsonWithTimeout(
              `${import.meta.env.BASE_URL}github-contributions-live.json`,
              4000
            )) as StaticContributionsSnapshot;
            staticSnapshotRef.current = snap;
          }
          const snap = staticSnapshotRef.current;
          const entry = snap?.years?.[yearParam];
          const list = sanitizeContributionDays(entry?.contributions);
          if (list.length === 0) return false;
          const total =
            typeof entry?.total === 'number'
              ? entry.total
              : list.reduce((sum, d) => sum + d.count, 0);
          applyData(
            list,
            total,
            Array.isArray(snap.availableYears) ? snap.availableYears : undefined,
            { isLive: false, persist: false, allowDowngrade: false }
          );
          return true;
        } catch {
          return false;
        }
      };

      try {
        // Kick off same-origin static snapshot right away if no immediate data is available
        const staticPromise = !hasImmediateData ? loadStaticSnapshot() : Promise.resolve(false);

        try {
          // 1. Primary server endpoint (GitHub official calendar + short live cache)
          const serverUrl = `/api/github-contributions?y=${encodeURIComponent(yearParam)}${
            manualRefresh ? `&refresh=1&_=${Date.now()}` : ''
          }`;
          const serverData = (await fetchJsonWithTimeout(
            serverUrl,
            6000
          )) as ServerContributionPayload;
          const list = sanitizeContributionDays(serverData.contributions);
          if (list.length > 0) {
            const total =
              typeof serverData.total === 'number'
                ? serverData.total
                : list.reduce((sum, d) => sum + d.count, 0);
            applyData(list, total, serverData.availableYears, {
              isLive: true,
              persist: true,
              allowDowngrade: true,
            });
            return;
          }
        } catch {
          // Fall through to direct client API & static snapshot (e.g. GitHub Pages static deploy)
        }

        if (!mountedRef.current || seq !== requestSeqRef.current) return;

        // 2. Direct client live API fallback (works on static hosts when jogruber.de is reachable)
        try {
          const res = (await fetchJsonWithTimeout(
            `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=${encodeURIComponent(yearParam)}`,
            8000
          )) as ContributionResponse;
          const list = sanitizeContributionDays(res.contributions);
          if (list.length > 0) {
            const key = yearParam === 'last' ? 'lastYear' : yearParam;
            const total =
              typeof res.total?.[key] === 'number'
                ? res.total[key]
                : list.reduce((sum, d) => sum + d.count, 0);
            const inferredYears =
              yearParam === 'last'
                ? Array.from(
                    new Set(
                      list
                        .filter((d) => d.count > 0 && /^\d{4}-/.test(d.date))
                        .map((d) => d.date.slice(0, 4))
                    )
                  ).sort((a, b) => Number(b) - Number(a))
                : undefined;
            applyData(list, total, inferredYears, {
              isLive: true,
              persist: true,
              allowDowngrade: false,
            });
            return;
          }
        } catch {
          // Fall back to static/bundled snapshot verified below
        }

        await staticPromise;

        if (
          mountedRef.current &&
          seq === requestSeqRef.current &&
          !hasImmediateData &&
          Object.keys(cacheRef.current).length === 0
        ) {
          setStatus('error');
        }
      } finally {
        if (mountedRef.current && seq === requestSeqRef.current) {
          setIsRefreshing(false);
        }
      }
    },
    [username]
  );

  useEffect(() => {
    fetchContributions(selectedYear);
  }, [selectedYear, fetchContributions]);

  const handleManualSync = () => {
    fetchContributions(selectedYear, true);
  };

  const { weeks, monthLabels, activeDaysCount, longestStreak, bestDay } = useMemo(() => {
    if (days.length === 0) {
      return {
        weeks: [] as (ContributionDay | null)[][],
        monthLabels: [] as { col: number; label: string }[],
        activeDaysCount: 0,
        longestStreak: 0,
        bestDay: null as ContributionDay | null,
      };
    }

    const firstParts = days[0].date.split('-').map(Number);
    const firstDate = new Date(Date.UTC(firstParts[0], firstParts[1] - 1, firstParts[2]));
    const padStart = firstDate.getUTCDay();

    const padded: (ContributionDay | null)[] = [
      ...Array.from({ length: padStart }, () => null),
      ...days,
    ];

    const cols: (ContributionDay | null)[][] = [];
    for (let i = 0; i < padded.length; i += 7) {
      const slice = padded.slice(i, i + 7);
      while (slice.length < 7) slice.push(null);
      cols.push(slice);
    }

    const labels: { col: number; label: string }[] = [];
    let lastMonth = -1;
    cols.forEach((col, colIdx) => {
      const firstReal = col.find((c) => c !== null);
      if (!firstReal) return;
      const month = Number(firstReal.date.split('-')[1]) - 1;
      if (month !== lastMonth) {
        if (labels.length === 0 || colIdx - labels[labels.length - 1].col >= 3) {
          labels.push({ col: colIdx, label: MONTH_NAMES[month] });
        }
        lastMonth = month;
      }
    });

    let activeDays = 0;
    let maxStreak = 0;
    let runningStreak = 0;
    let topDay: ContributionDay | null = null;

    for (const d of days) {
      if (d.count > 0) {
        activeDays++;
        runningStreak++;
        if (runningStreak > maxStreak) maxStreak = runningStreak;
        if (!topDay || d.count > topDay.count) topDay = d;
      } else {
        runningStreak = 0;
      }
    }

    return {
      weeks: cols,
      monthLabels: labels,
      activeDaysCount: activeDays,
      longestStreak: maxStreak,
      bestDay: topDay,
    };
  }, [days]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const gridWrapperRef = useRef<HTMLDivElement | null>(null);
  const isOnscreenRef = useRef(true);
  const dirtyRef = useRef(true);
  const animRafRef = useRef(0);
  const hoveredCellRef = useRef<{ col: number; row: number } | null>(null);
  const highlightMapRef = useRef<Map<string, number>>(new Map());
  const drawDataRef = useRef<{
    weeks: (ContributionDay | null)[][];
    palette: string[];
    ringColor: string;
    subtleColor: string;
  }>({
    weeks: [],
    palette: LEVEL_COLORS[theme],
    ringColor: theme === 'dark' ? '#ededeb' : '#0a0a0a',
    subtleColor: theme === 'dark' ? '#242422' : '#e5e5e3',
  });

  const CELL_SIZE = 10;
  const CELL_GAP = 3;
  const CELL_STRIDE = CELL_SIZE + CELL_GAP;
  const CELL_RADIUS = 2;
  const CANVAS_PAD = 2;

  const palette = LEVEL_COLORS[theme];

  // Keep latest render inputs synchronized without recreating observers
  drawDataRef.current.weeks = weeks;
  drawDataRef.current.palette = palette;

  const syncThemeColors = useCallback(() => {
    const el = canvasRef.current;
    if (!el || typeof window === 'undefined') return;
    const cs = window.getComputedStyle(el);
    const primary = cs.getPropertyValue('--text-primary').trim();
    const subtle = cs.getPropertyValue('--border-subtle').trim();
    drawDataRef.current.ringColor = primary || (theme === 'dark' ? '#ededeb' : '#0a0a0a');
    drawDataRef.current.subtleColor = subtle || (theme === 'dark' ? '#242422' : '#e5e5e3');
  }, [theme]);

  const drawHeatmapCanvas = useCallback((): boolean => {
    const canvas = canvasRef.current;
    if (!canvas) return false;
    if (!isOnscreenRef.current || document.hidden) {
      dirtyRef.current = true;
      return false;
    }

    const { weeks: gridWeeks, palette: pal, ringColor } = drawDataRef.current;
    if (gridWeeks.length === 0) return false;

    const gridW = gridWeeks.length * CELL_STRIDE - CELL_GAP;
    const gridH = 7 * CELL_STRIDE - CELL_GAP;
    const cssW = gridW + CANVAS_PAD * 2;
    const cssH = gridH + CANVAS_PAD * 2;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(cssW * dpr);
    const targetH = Math.round(cssH * dpr);

    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
      canvas.style.width = `${cssW}px`;
      canvas.style.height = `${cssH}px`;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return false;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);

    const active = hoveredCellRef.current;
    const animMap = highlightMapRef.current;
    let needsMoreFrames = false;

    // Advance per-cell hover/focus highlight ease without idle loops
    if (active) {
      const key = `${active.col}:${active.row}`;
      if (!animMap.has(key)) animMap.set(key, 0.01);
    }
    for (const [key, val] of animMap) {
      const isActiveKey = active ? key === `${active.col}:${active.row}` : false;
      const target = isActiveKey ? 1 : 0;
      const next = val + (target - val) * 0.34;
      if (Math.abs(target - next) < 0.01) {
        if (target === 0) {
          animMap.delete(key);
        } else {
          animMap.set(key, 1);
        }
      } else {
        animMap.set(key, next);
        needsMoreFrames = true;
      }
    }

    // Base pass: draw all non-elevated cells cleanly
    for (let col = 0; col < gridWeeks.length; col += 1) {
      const week = gridWeeks[col];
      const baseX = CANVAS_PAD + col * CELL_STRIDE;
      for (let row = 0; row < week.length; row += 1) {
        const day = week[row];
        if (!day) continue;
        const boost = animMap.get(`${col}:${row}`) ?? 0;
        if (boost > 0.02) continue;

        ctx.fillStyle = pal[day.level] ?? pal[0];
        ctx.beginPath();
        if (typeof ctx.roundRect === 'function') {
          ctx.roundRect(baseX, CANVAS_PAD + row * CELL_STRIDE, CELL_SIZE, CELL_SIZE, CELL_RADIUS);
        } else {
          ctx.rect(baseX, CANVAS_PAD + row * CELL_STRIDE, CELL_SIZE, CELL_SIZE);
        }
        ctx.fill();
      }
    }

    // Overlay pass: draw active/easing cells on top with subtle pop + crisp focus ring
    for (const [key, boost] of animMap) {
      if (boost <= 0.02) continue;
      const [colStr, rowStr] = key.split(':');
      const col = Number(colStr);
      const row = Number(rowStr);
      const day = gridWeeks[col]?.[row];
      if (!day) continue;

      const cx = CANVAS_PAD + col * CELL_STRIDE + CELL_SIZE * 0.5;
      const cy = CANVAS_PAD + row * CELL_STRIDE + CELL_SIZE * 0.5;
      const scaled = CELL_SIZE * (1 + boost * 0.25);
      const half = scaled * 0.5;

      ctx.fillStyle = pal[day.level] ?? pal[0];
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(cx - half, cy - half, scaled, scaled, CELL_RADIUS);
      } else {
        ctx.rect(cx - half, cy - half, scaled, scaled);
      }
      ctx.fill();

      ctx.save();
      ctx.globalAlpha = boost * 0.9;
      ctx.strokeStyle = ringColor;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
    dirtyRef.current = false;
    return needsMoreFrames;
  }, []);

  const scheduleCanvasFrame = useCallback(() => {
    if (!isOnscreenRef.current || document.hidden) {
      dirtyRef.current = true;
      if (animRafRef.current) {
        window.cancelAnimationFrame(animRafRef.current);
        animRafRef.current = 0;
      }
      return;
    }
    if (animRafRef.current) return;

    const tick = () => {
      animRafRef.current = 0;
      if (!isOnscreenRef.current || document.hidden) {
        dirtyRef.current = true;
        return;
      }
      const more = drawHeatmapCanvas();
      if (more) {
        animRafRef.current = window.requestAnimationFrame(tick);
      }
    };
    animRafRef.current = window.requestAnimationFrame(tick);
  }, [drawHeatmapCanvas]);

  // Pause all canvas redraws/animations when offscreen or hidden; flush when visible
  useEffect(() => {
    const target = gridWrapperRef.current;
    if (!target) return;

    const obs =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            ([entry]) => {
              const visible = Boolean(entry?.isIntersecting);
              isOnscreenRef.current = visible;
              if (!visible) {
                if (animRafRef.current) {
                  window.cancelAnimationFrame(animRafRef.current);
                  animRafRef.current = 0;
                }
              } else if (dirtyRef.current || highlightMapRef.current.size > 0) {
                syncThemeColors();
                scheduleCanvasFrame();
              }
            },
            { rootMargin: '80px 0px' }
          )
        : null;
    obs?.observe(target);

    const onVisibility = () => {
      if (document.hidden) {
        if (animRafRef.current) {
          window.cancelAnimationFrame(animRafRef.current);
          animRafRef.current = 0;
        }
      } else if (isOnscreenRef.current && (dirtyRef.current || highlightMapRef.current.size > 0)) {
        syncThemeColors();
        scheduleCanvasFrame();
      }
    };

    const onResize = () => {
      dirtyRef.current = true;
      if (isOnscreenRef.current && !document.hidden) {
        scheduleCanvasFrame();
      }
    };

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('resize', onResize);

    return () => {
      if (animRafRef.current) {
        window.cancelAnimationFrame(animRafRef.current);
        animRafRef.current = 0;
      }
      obs?.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('resize', onResize);
    };
  }, [scheduleCanvasFrame, syncThemeColors]);

  useEffect(() => {
    hoveredCellRef.current = null;
    highlightMapRef.current.clear();
    setHoveredDay(null);
  }, [selectedYear]);

  useEffect(() => {
    syncThemeColors();
    dirtyRef.current = true;
    if (weeks.length > 0 && isOnscreenRef.current && !document.hidden) {
      drawHeatmapCanvas();
    }
  }, [weeks, theme, status, syncThemeColors, drawHeatmapCanvas]);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el || weeks.length === 0) return;
    if (el.scrollWidth > el.clientWidth + 4) {
      el.scrollLeft = el.scrollWidth;
    }
  }, [weeks.length, selectedYear]);

  const selectCanvasCell = useCallback(
    (col: number, row: number) => {
      const day = weeks[col]?.[row] ?? null;
      const prev = hoveredCellRef.current;
      if (!day) {
        if (prev !== null) {
          hoveredCellRef.current = null;
          setHoveredDay(null);
          scheduleCanvasFrame();
        }
        return;
      }
      if (!prev || prev.col !== col || prev.row !== row) {
        hoveredCellRef.current = { col, row };
        setHoveredDay(day);
        scheduleCanvasFrame();
      }
    },
    [weeks, scheduleCanvasFrame]
  );

  const handleCanvasPointer = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas || weeks.length === 0) return;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left - CANVAS_PAD;
      const y = e.clientY - rect.top - CANVAS_PAD;
      if (x < 0 || y < 0) {
        selectCanvasCell(-1, -1);
        return;
      }
      const col = Math.floor(x / CELL_STRIDE);
      const row = Math.floor(y / CELL_STRIDE);
      const inSquareX = x - col * CELL_STRIDE <= CELL_SIZE;
      const inSquareY = y - row * CELL_STRIDE <= CELL_SIZE;
      if (!inSquareX || !inSquareY || col < 0 || col >= weeks.length || row < 0 || row >= 7) {
        selectCanvasCell(-1, -1);
        return;
      }
      selectCanvasCell(col, row);
    },
    [weeks.length, selectCanvasCell]
  );

  const handleCanvasPointerLeave = useCallback(() => {
    if (hoveredCellRef.current !== null) {
      hoveredCellRef.current = null;
      setHoveredDay(null);
      scheduleCanvasFrame();
    }
  }, [scheduleCanvasFrame]);

  const handleCanvasKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLCanvasElement>) => {
      if (weeks.length === 0) return;
      const key = e.key;
      if (key === 'Escape') {
        handleCanvasPointerLeave();
        return;
      }
      if (key !== 'ArrowLeft' && key !== 'ArrowRight' && key !== 'ArrowUp' && key !== 'ArrowDown') {
        return;
      }
      e.preventDefault();
      let col = hoveredCellRef.current?.col ?? weeks.length - 1;
      let row = hoveredCellRef.current?.row ?? 0;

      if (!hoveredCellRef.current) {
        while (row < 7 && !weeks[col]?.[row]) row += 1;
        if (row >= 7) {
          col = Math.max(0, col - 1);
          row = 0;
        }
      } else if (key === 'ArrowLeft') {
        col = Math.max(0, col - 1);
      } else if (key === 'ArrowRight') {
        col = Math.min(weeks.length - 1, col + 1);
      } else if (key === 'ArrowUp') {
        row = Math.max(0, row - 1);
      } else if (key === 'ArrowDown') {
        row = Math.min(6, row + 1);
      }

      if (weeks[col]?.[row]) {
        selectCanvasCell(col, row);
      }
    },
    [weeks, selectCanvasCell, handleCanvasPointerLeave]
  );

  return (
    <div ref={gridWrapperRef} className="space-y-3">
      {/* Dynamic Year Selector + Live Refresh Control */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1" role="tablist" aria-label="Select contribution timeframe">
          <button
            type="button"
            role="tab"
            aria-selected={selectedYear === 'last'}
            onClick={() => setSelectedYear('last')}
            className={`px-2 py-0.5 rounded-[4px] font-mono-code text-[11px] transition-colors cursor-pointer ${
              selectedYear === 'last'
                ? 'bg-[var(--bg-secondary)] text-[var(--accent)] font-medium border border-[var(--border-subtle)]'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            Last year
          </button>
          {availableYears.map((yr) => (
            <button
              key={yr}
              type="button"
              role="tab"
              aria-selected={selectedYear === yr}
              onClick={() => setSelectedYear(yr)}
              className={`px-2 py-0.5 rounded-[4px] font-mono-code text-[11px] transition-colors cursor-pointer ${
                selectedYear === yr
                  ? 'bg-[var(--bg-secondary)] text-[var(--accent)] font-medium border border-[var(--border-subtle)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              {yr}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleManualSync}
          disabled={isRefreshing}
          title="Refresh live GitHub data"
          className="inline-flex items-center gap-1 rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono-code text-[10px] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer disabled:opacity-60"
        >
          <RefreshCw
            className={`w-2.5 h-2.5 ${isRefreshing ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          <span>Live sync</span>
        </button>
      </div>

      {/* Heatmap Body */}
      {status === 'loading' ? (
        <div className="space-y-2.5" aria-busy="true" aria-label="Loading GitHub contributions">
          <div className="h-[104px] w-full rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-section-bar)] animate-pulse" />
          <div className="font-mono-code text-[11px] text-[var(--text-muted)]">
            Fetching live daily contributions for @{username}...
          </div>
        </div>
      ) : status === 'error' || weeks.length === 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[6px] border border-[var(--border-subtle)] px-4 py-3 font-mono-code text-xs text-[var(--text-muted)]">
          <span>Unable to reach GitHub right now.</span>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleManualSync}
              className="inline-flex items-center gap-1 text-[var(--text-primary)] hover:underline cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" aria-hidden="true" />
              <span>Retry</span>
            </button>
            <a
              href={profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[var(--accent)] hover:underline shrink-0"
            >
              <span>View @{username}</span>
              <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
            </a>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div
            ref={scrollContainerRef}
            className="overflow-x-auto overscroll-x-contain pb-1"
            style={{ scrollbarWidth: 'thin' }}
          >
            <div className="inline-block min-w-full">
              {/* Month labels */}
              <div
                className="relative h-4 mb-1 font-mono-code text-[10px] text-[var(--text-muted)] select-none"
                style={{ width: `${weeks.length * CELL_STRIDE}px` }}
                aria-hidden="true"
              >
                {monthLabels.map((m) => (
                  <span
                    key={`${m.col}-${m.label}`}
                    style={{ left: `${m.col * CELL_STRIDE}px` }}
                    className="absolute top-0 leading-none"
                  >
                    {m.label}
                  </span>
                ))}
              </div>

              {/* 7-row x N-week DPR Canvas Heatmap */}
              <canvas
                ref={canvasRef}
                tabIndex={0}
                role="img"
                aria-label={
                  hoveredDay
                    ? `${hoveredDay.count} ${hoveredDay.count === 1 ? 'contribution' : 'contributions'} on ${formatDateLabel(hoveredDay.date)}`
                    : `Daily GitHub contributions heatmap for ${username}: ${totalCount?.toLocaleString() ?? 0} contributions`
                }
                onPointerMove={handleCanvasPointer}
                onPointerDown={handleCanvasPointer}
                onPointerLeave={handleCanvasPointerLeave}
                onKeyDown={handleCanvasKeyDown}
                onBlur={handleCanvasPointerLeave}
                className="-m-[2px] block cursor-pointer outline-none focus-visible:ring-1 focus-visible:ring-[var(--focus-ring)] rounded-[4px]"
              />
            </div>
          </div>

          {/* Dynamic Stats Readout + Intensity Legend */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 font-mono-code text-[11px] text-[var(--text-muted)]">
            <span className="truncate" aria-live="polite">
              {hoveredDay ? (
                <>
                  <strong className="font-medium text-[var(--text-primary)]">
                    {hoveredDay.count} {hoveredDay.count === 1 ? 'contribution' : 'contributions'}
                  </strong>{' '}
                  on {formatDateLabel(hoveredDay.date)}
                </>
              ) : (
                <>
                  <strong className="font-medium text-[var(--text-primary)]">
                    {totalCount?.toLocaleString()} contributions
                  </strong>{' '}
                  · {activeDaysCount} active days
                  {longestStreak > 1 ? ` · ${longestStreak}d best streak` : ''}
                  {bestDay ? ` · peak ${bestDay.count}/day` : ''}
                </>
              )}
            </span>

            <div className="flex items-center gap-3 shrink-0">
              <div className="flex items-center gap-1" aria-hidden="true">
                <span className="text-[10px] mr-0.5">Less</span>
                {palette.map((color, idx) => (
                  <span
                    key={idx}
                    style={{ backgroundColor: color }}
                    className="inline-block w-[9px] h-[9px] rounded-[2px] border border-[var(--border-subtle)]"
                  />
                ))}
                <span className="text-[10px] ml-0.5">More</span>
              </div>

              <a
                href={profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-0.5 text-[var(--text-secondary)] hover:text-[var(--accent)] transition-colors"
              >
                <span>@{username}</span>
                <ArrowUpRight
                  className="w-3 h-3 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
