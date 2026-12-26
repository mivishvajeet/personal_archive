import fs from 'node:fs';
import path from 'node:path';

const USERNAME = 'mivishvajeet';
const BROWSER_UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

function parseHtmlAttr(tag, attr) {
  const m = tag.match(new RegExp(`\\b${attr}=(?:"([^"]*)"|'([^']*)')`, 'i'));
  return m ? (m[1] ?? m[2] ?? '') : '';
}

function getIstRollingRange() {
  const istNow = new Date(Date.now() + 5.5 * 60 * 60 * 1000);
  const to = istNow.toISOString().slice(0, 10);
  const fromDate = new Date(istNow.getTime() - 364 * 24 * 60 * 60 * 1000);
  const from = fromDate.toISOString().slice(0, 10);
  return { from, to };
}

async function discoverYears() {
  try {
    const res = await fetch(
      `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(USERNAME)}`,
      {
        headers: { 'User-Agent': BROWSER_UA, Accept: 'application/json' },
        signal: AbortSignal.timeout(6000),
      }
    );
    if (res.ok) {
      const data = await res.json();
      if (data?.total && typeof data.total === 'object') {
        const years = Object.entries(data.total)
          .filter(([yr, count]) => /^\d{4}$/.test(yr) && Number(yr) >= 2018 && Number(count) > 0)
          .map(([yr]) => yr)
          .sort((a, b) => Number(b) - Number(a))
          .slice(0, 5);
        if (years.length > 0) return years;
      }
    }
  } catch {
    // Fall back to official HTML year discovery below
  }
  return [];
}

async function fetchOfficialYear(yearParam) {
  const rolling = yearParam === 'last' ? getIstRollingRange() : null;
  const url = rolling
    ? `https://github.com/users/${encodeURIComponent(USERNAME)}/contributions?from=${rolling.from}&to=${rolling.to}`
    : `https://github.com/users/${encodeURIComponent(USERNAME)}/contributions?from=${yearParam}-01-01&to=${yearParam}-12-31`;

  const res = await fetch(url, {
    headers: { 'User-Agent': BROWSER_UA, Accept: 'text/html,application/xhtml+xml' },
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) return null;
  const html = await res.text();

  const htmlYears = Array.from(
    new Set(
      Array.from(html.matchAll(/year-link-(\d{4})/g), (m) => m[1]).filter(
        (yr) => Number(yr) >= 2018
      )
    )
  ).sort((a, b) => Number(b) - Number(a));

  const tooltipCounts = new Map();
  const tipRe = /<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>([\s\S]*?)<\/tool-tip>/gi;
  let tipMatch;
  while ((tipMatch = tipRe.exec(html)) !== null) {
    const targetId = tipMatch[1];
    const text = tipMatch[2].replace(/<[^>]+>/g, '').trim();
    const numMatch = text.match(/([\d,]+)\s+contribution/i);
    tooltipCounts.set(targetId, numMatch ? Number(numMatch[1].replace(/,/g, '')) : 0);
  }

  const contributions = [];
  const tdRe = /<td\b[^>]*\bdata-date="(\d{4}-\d{2}-\d{2})"[^>]*>/gi;
  let tdMatch;
  while ((tdMatch = tdRe.exec(html)) !== null) {
    const tag = tdMatch[0];
    const date = tdMatch[1];
    const levelNum = Number(parseHtmlAttr(tag, 'data-level'));
    const level = Number.isFinite(levelNum) && levelNum >= 0 && levelNum <= 4 ? levelNum : 0;
    const cellId = parseHtmlAttr(tag, 'id');
    let count = cellId && tooltipCounts.has(cellId) ? (tooltipCounts.get(cellId) ?? 0) : 0;
    if (count === 0 && level > 0 && !tooltipCounts.has(cellId)) {
      count = level;
    }
    contributions.push({ date, count, level });
  }

  if (contributions.length === 0) return null;
  contributions.sort((a, b) => a.date.localeCompare(b.date));
  const filtered = rolling
    ? contributions.filter((d) => d.date <= rolling.to)
    : contributions;
  if (filtered.length === 0) return null;

  const sumCount = filtered.reduce((sum, d) => sum + d.count, 0);
  const h2Match = html.match(
    /<h2\b[^>]*id="js-contribution-activity-description"[^>]*>([\s\S]*?)<\/h2>/i
  );
  const h2NumMatch = h2Match?.[1]?.match(/([\d,]+)\s+contribution/i);
  const h2Total = h2NumMatch ? Number(h2NumMatch[1].replace(/,/g, '')) : 0;
  const total = yearParam === 'last' ? (sumCount || h2Total) : (h2Total || sumCount);

  return { total, contributions: filtered, htmlYears };
}

async function fetchJogruberYear(yearParam) {
  const res = await fetch(
    `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(USERNAME)}?y=${encodeURIComponent(yearParam)}`,
    {
      headers: { 'User-Agent': BROWSER_UA, Accept: 'application/json' },
      signal: AbortSignal.timeout(8000),
    }
  );
  if (!res.ok) return null;
  const data = await res.json();
  const list = Array.isArray(data.contributions) ? data.contributions : [];
  if (list.length === 0) return null;
  const key = yearParam === 'last' ? 'lastYear' : yearParam;
  const total =
    typeof data.total?.[key] === 'number'
      ? data.total[key]
      : list.reduce((sum, d) => sum + (d.count || 0), 0);
  return { total, contributions: list };
}

async function fetchYearData(yearParam) {
  const official = await fetchOfficialYear(yearParam).catch(() => null);
  if (official) return official;
  const fallback = await fetchJogruberYear(yearParam).catch(() => null);
  return fallback ? { ...fallback, htmlYears: [] } : null;
}

async function main() {
  const [discoveredYears, lastData] = await Promise.all([
    discoverYears(),
    fetchYearData('last'),
  ]);

  if (!lastData || lastData.contributions.length === 0) {
    console.log('GitHub contributions sync skipped (upstream blocked or offline).');
    return;
  }

  const availableYears = Array.from(
    new Set([...discoveredYears, ...(lastData.htmlYears || [])])
  )
    .sort((a, b) => Number(b) - Number(a))
    .slice(0, 5);

  const years = {
    last: {
      total: lastData.total,
      contributions: lastData.contributions,
    },
  };

  await Promise.all(
    availableYears.map(async (yr) => {
      const data = await fetchYearData(yr);
      if (data && data.contributions.length > 0) {
        years[yr] = {
          total: data.total,
          contributions: data.contributions,
        };
      }
    })
  );

  const payload = {
    source: 'snapshot',
    updatedAt: new Date().toISOString(),
    username: USERNAME,
    availableYears,
    years,
  };

  const publicOutPath = path.resolve(process.cwd(), 'public', 'github-contributions-live.json');
  fs.writeFileSync(publicOutPath, JSON.stringify(payload));

  // Compact tuple encoding [date, count, level] for bundled TS fallback (~18KB raw / ~4KB gzip)
  const compactYears = {};
  for (const [key, entry] of Object.entries(years)) {
    compactYears[key] = {
      total: entry.total,
      days: entry.contributions.map((d) => [d.date, d.count, d.level]),
    };
  }

  const tsOutPath = path.resolve(process.cwd(), 'src', 'data', 'githubContributionsSnapshot.ts');
  const tsContent = `// Auto-generated by scripts/sync-github-contributions.mjs — bundled guaranteed fallback for static & server deployments.
export type BundledContributionTuple = [date: string, count: number, level: 0 | 1 | 2 | 3 | 4];

export interface BundledGithubContributionsSnapshot {
  updatedAt: string;
  username: string;
  availableYears: string[];
  years: Record<string, { total: number; days: BundledContributionTuple[] }>;
}

export const BUNDLED_GITHUB_CONTRIBUTIONS: BundledGithubContributionsSnapshot = ${JSON.stringify({
    updatedAt: payload.updatedAt,
    username: USERNAME,
    availableYears,
    years: compactYears,
  })};
`;
  fs.writeFileSync(tsOutPath, tsContent, 'utf8');

  console.log(
    `Synced GitHub contributions to public/github-contributions-live.json & src/data/githubContributionsSnapshot.ts (last=${lastData.total}, years=${availableYears.join(',')})`
  );
}

main().catch((err) => {
  console.log('GitHub contributions sync skipped:', err.message);
});
