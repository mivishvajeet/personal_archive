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
  const cacheRef = useRef<Record<string, { days: ContributionDay[]; total: number }>>({});

  // Discover available active contribution years dynamically from live GitHub API
  useEffect(() => {
    let active = true;
    fetch(`https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}`, {
      cache: 'no-store',
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: ContributionResponse | null) => {
        if (!active || !data?.total) return;
        const yearsWithActivity = Object.entries(data.total)
          .filter(([yr, count]) => /^\d{4}$/.test(yr) && Number(yr) >= 2018 && count > 0)
          .map(([yr]) => yr)
          .sort((a, b) => Number(b) - Number(a))
          .slice(0, 4);
        setAvailableYears(yearsWithActivity);
      })
      .catch(() => {
        // Fallback silently to Last Year view
      });
    return () => {
      active = false;
    };
  }, [username]);

  const fetchContributions = useCallback(
    async (yearParam: string, manualRefresh = false) => {
      const cached = !manualRefresh ? cacheRef.current[yearParam] : undefined;
      if (cached) {
        setDays(cached.days);
        setTotalCount(cached.total);
        setHoveredDay(null);
        setStatus('ready');
        return;
      }

      if (manualRefresh || Object.keys(cacheRef.current).length > 0) {
        setIsRefreshing(true);
      } else {
        setStatus('loading');
      }

      try {
        const res = await fetch(
          `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=${encodeURIComponent(yearParam)}`,
          { cache: 'no-store' }
        );
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data: ContributionResponse = await res.json();

        const list = Array.isArray(data.contributions) ? data.contributions : [];
        const key = yearParam === 'last' ? 'lastYear' : yearParam;
        const total =
          typeof data.total?.[key] === 'number'
            ? data.total[key]
            : list.reduce((sum, d) => sum + (d.count || 0), 0);

        cacheRef.current[yearParam] = { days: list, total };
        setDays(list);
        setTotalCount(total);
        setHoveredDay(null);
        setStatus('ready');
      } catch {
        if (Object.keys(cacheRef.current).length === 0) {
          setStatus('error');
        }
      } finally {
        setIsRefreshing(false);
      }
    },
    [username]
  );

  useEffect(() => {
    fetchContributions(selectedYear);
  }, [selectedYear, fetchContributions]);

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
          onClick={() => fetchContributions(selectedYear, true)}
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
        <div className="flex items-center justify-between gap-3 rounded-[6px] border border-[var(--border-subtle)] px-4 py-3 font-mono-code text-xs text-[var(--text-muted)]">
          <span>GitHub contribution graph unavailable right now.</span>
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
      ) : (
        <div
          className={`space-y-3 transition-opacity duration-200 ${
            isRefreshing ? 'opacity-60' : 'opacity-100'
          }`}
        >
          <div className="overflow-x-auto overscroll-x-contain pb-1" style={{ scrollbarWidth: 'thin' }}>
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
