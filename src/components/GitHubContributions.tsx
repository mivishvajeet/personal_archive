import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, RefreshCw } from 'lucide-react';

interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

interface ContributionResponse {
  total?: Record<string, number>;
  contributions?: ContributionDay[];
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
  contributions?: ContributionDay[];
}

const STORAGE_PREFIX = 'vd_gh_contrib_v2';

function readStoredSnapshot(
  username: string,
  yearParam: string
): { days: ContributionDay[]; total: number; availableYears?: string[] } | null {
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}:${username}:${yearParam}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as {
      days?: ContributionDay[];
      total?: number;
      availableYears?: string[];
    };
    if (!Array.isArray(parsed.days) || parsed.days.length === 0) return null;
    return {
      days: parsed.days,
      total: typeof parsed.total === 'number' ? parsed.total : 0,
      availableYears: Array.isArray(parsed.availableYears) ? parsed.availableYears : undefined,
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
    window.localStorage.setItem(
      `${STORAGE_PREFIX}:${username}:${yearParam}`,
      JSON.stringify(snapshot)
    );
  } catch {
    // Ignore quota/storage errors
  }
}

async function fetchJsonWithTimeout(url: string, timeoutMs: number): Promise<unknown> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      cache: 'no-store',
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      throw new Error('Non-JSON response');
    }
    return await res.json();
  } finally {
    window.clearTimeout(timer);
  }
}

const MEM_CACHE_TTL_MS = 30 * 1000;

export const GitHubContributions: React.FC<GitHubContributionsProps> = ({
  username,
  profileUrl,
  theme,
}) => {
  const [selectedYear, setSelectedYear] = useState<string>('last');
  const [availableYears, setAvailableYears] = useState<string[]>([]);
  const [days, setDays] = useState<ContributionDay[]>([]);
  const [totalCount, setTotalCount] = useState<number | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [hoveredDay, setHoveredDay] = useState<ContributionDay | null>(null);
  const cacheRef = useRef<
    Record<string, { days: ContributionDay[]; total: number; fetchedAt: number }>
  >({});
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
      if (memCached && now - memCached.fetchedAt < MEM_CACHE_TTL_MS) {
        setDays(memCached.days);
        setTotalCount(memCached.total);
        setHoveredDay(null);
        setStatus('ready');
        setIsRefreshing(false);
        return;
      }

      const stored = readStoredSnapshot(username, yearParam);
      if (memCached) {
        setDays(memCached.days);
        setTotalCount(memCached.total);
        setStatus('ready');
        setIsRefreshing(true);
      } else if (stored) {
        setDays(stored.days);
        setTotalCount(stored.total);
        if (stored.availableYears && stored.availableYears.length > 0) {
          setAvailableYears(stored.availableYears);
        }
        setStatus('ready');
        setIsRefreshing(true);
      } else if (manualRefresh || Object.keys(cacheRef.current).length > 0) {
        setIsRefreshing(true);
      } else {
        setStatus('loading');
      }

      const applyData = (
        list: ContributionDay[],
        total: number,
        years?: string[]
      ) => {
        if (!mountedRef.current || seq !== requestSeqRef.current) return;
        cacheRef.current[yearParam] = { days: list, total, fetchedAt: Date.now() };
        if (years && years.length > 0) {
          setAvailableYears(years);
        }
        writeStoredSnapshot(username, yearParam, {
          days: list,
          total,
          availableYears: years,
        });
        setDays(list);
        setTotalCount(total);
        setHoveredDay(null);
        setStatus('ready');
      };

      try {
        try {
          // 1. Primary resilient server endpoint (GitHub official calendar + short live cache)
          const serverUrl = `/api/github-contributions?y=${encodeURIComponent(yearParam)}${
            manualRefresh ? `&refresh=1&_=${Date.now()}` : ''
          }`;
          const serverData = (await fetchJsonWithTimeout(
            serverUrl,
            8000
          )) as ServerContributionPayload;
          const list = Array.isArray(serverData.contributions) ? serverData.contributions : [];
          if (list.length > 0) {
            const total =
              typeof serverData.total === 'number'
                ? serverData.total
                : list.reduce((sum, d) => sum + (d.count || 0), 0);
            applyData(list, total, serverData.availableYears);
            return;
          }
        } catch {
          // Fall through to client fallback (handles static hosting or transient proxy issue)
        }

        if (!mountedRef.current || seq !== requestSeqRef.current) return;

        // 2. Single fast direct client fallback (e.g. static GitHub Pages deploy)
        try {
          const res = (await fetchJsonWithTimeout(
            `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=${encodeURIComponent(yearParam)}`,
            4500
          )) as ContributionResponse;
          const list = Array.isArray(res.contributions) ? res.contributions : [];
          if (list.length > 0) {
            const key = yearParam === 'last' ? 'lastYear' : yearParam;
            const total =
              typeof res.total?.[key] === 'number'
                ? res.total[key]
                : list.reduce((sum, d) => sum + (d.count || 0), 0);
            const inferredYears = Array.from(
              new Set(
                list
                  .filter((d) => d.count > 0 && /^\d{4}-/.test(d.date))
                  .map((d) => d.date.slice(0, 4))
              )
            ).sort((a, b) => Number(b) - Number(a));
            applyData(list, total, inferredYears);
            return;
          }
        } catch {
          // Handled below if no cached snapshot exists
        }

        if (
          mountedRef.current &&
          seq === requestSeqRef.current &&
          !stored &&
          !memCached &&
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

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el || weeks.length === 0) return;
    if (el.scrollWidth > el.clientWidth + 4) {
      el.scrollLeft = el.scrollWidth;
    }
  }, [weeks.length, selectedYear]);

  const palette = LEVEL_COLORS[theme];

  return (
    <div className="space-y-3">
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
                style={{ width: `${weeks.length * 13}px` }}
                aria-hidden="true"
              >
                {monthLabels.map((m) => (
                  <span
                    key={`${m.col}-${m.label}`}
                    style={{ left: `${m.col * 13}px` }}
                    className="absolute top-0 leading-none"
                  >
                    {m.label}
                  </span>
                ))}
              </div>

              {/* 7-row x N-week Daily Squares */}
              <div
                className="flex gap-[3px]"
                role="grid"
                aria-label={`Daily GitHub contributions for ${username}`}
                onMouseLeave={() => setHoveredDay(null)}
              >
                {weeks.map((week, wIdx) => (
                  <div key={wIdx} className="flex flex-col gap-[3px]" role="row">
                    {week.map((day, dIdx) => {
                      if (!day) {
                        return <span key={dIdx} className="block w-[10px] h-[10px]" aria-hidden="true" />;
                      }
                      const isActive = hoveredDay?.date === day.date;
                      return (
                        <button
                          key={day.date}
                          type="button"
                          onMouseEnter={() => setHoveredDay(day)}
                          onFocus={() => setHoveredDay(day)}
                          onClick={() => setHoveredDay(day)}
                          aria-label={`${day.count} ${day.count === 1 ? 'contribution' : 'contributions'} on ${formatDateLabel(day.date)}`}
                          style={{ backgroundColor: palette[day.level] ?? palette[0] }}
                          className={`block w-[10px] h-[10px] rounded-[2px] cursor-pointer transition-transform duration-150 ${
                            isActive ? 'scale-125 ring-1 ring-[var(--text-primary)]' : 'hover:scale-115'
                          }`}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Dynamic Stats Readout + Intensity Legend */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 font-mono-code text-[11px] text-[var(--text-muted)]">
            <span className="truncate">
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
