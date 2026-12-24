import { GithubRepoSnapshot, TOP_PROJECTS, TopProject } from '../data/topProjects';
import { cleanReadmeMarkdown } from './readmeSanitizer';

const GITHUB_OWNER = 'mivishvajeet';
const CLIENT_CACHE_KEY = 'vvd_github_projects_v3';
const CLIENT_CACHE_TTL_MS = 20 * 60 * 1000;

function safeHttpsUrl(raw: unknown): string {
  if (typeof raw !== 'string' || !raw.trim()) return '';
  try {
    const trimmed = raw.trim();
    const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const u = new URL(candidate);
    return u.protocol === 'https:' ? u.toString() : '';
  } catch {
    return '';
  }
}

function normalizeLanguagePercentages(
  rawEntries: Array<[string, number]>
): Array<{ name: string; bytes: number; percent: number }> {
  const sorted = rawEntries
    .filter(([k, v]) => typeof k === 'string' && typeof v === 'number' && v > 0)
    .sort((a, b) => b[1] - a[1]);
  const grandTotal = sorted.reduce((sum, [, v]) => sum + v, 0);
  if (grandTotal <= 0) return [];

  let picked = sorted.filter(([, v]) => (v / grandTotal) * 100 >= 0.5).slice(0, 6);
  if (picked.length === 0) picked = sorted.slice(0, 1);

  const pickedTotal = picked.reduce((sum, [, v]) => sum + v, 0);
  const exact = picked.map(([name, bytes]) => {
    const pct = (bytes / pickedTotal) * 100;
    const floored = Math.floor(pct);
    return { name: name.slice(0, 32), bytes, floored, frac: pct - floored };
  });
  let remainder = 100 - exact.reduce((sum, e) => sum + e.floored, 0);
  const byFrac = [...exact].sort((a, b) => b.frac - a.frac);
  for (let i = 0; i < byFrac.length && remainder > 0; i += 1) {
    byFrac[i].floored += 1;
    remainder -= 1;
  }

  return exact.map((e) => ({
    name: e.name,
    bytes: e.bytes,
    percent: e.floored,
  }));
}

async function fetchRepoFromPublicGitHub(project: TopProject): Promise<GithubRepoSnapshot | null> {
  const headers = { Accept: 'application/vnd.github+json' };
  const baseUrl = `https://api.github.com/repos/${GITHUB_OWNER}/${project.repo}`;

  try {
    const [metaRes, langRes, readmeRes] = await Promise.all([
      fetch(baseUrl, { headers }),
      fetch(`${baseUrl}/languages`, { headers }),
      fetch(`${baseUrl}/readme`, { headers: { Accept: 'application/vnd.github.raw+json' } }),
    ]);

    if (!metaRes.ok) {
      const rawFallbackRes = await fetch(
        `https://raw.githubusercontent.com/${GITHUB_OWNER}/${project.repo}/main/README.md`
      ).catch(() => null);
      if (!rawFallbackRes || !rawFallbackRes.ok) return null;
      return {
        slug: project.slug,
        repo: project.repo,
        fullName: `${GITHUB_OWNER}/${project.repo}`,
        htmlUrl: project.githubUrl,
        homepage: safeHttpsUrl(project.liveUrl),
        description: project.summary,
        language: project.primaryLanguage,
        languages: project.fallbackLanguages,
        topics: [],
        stars: project.stars,
        forks: project.forks,
        defaultBranch: 'main',
        createdAt: '',
        pushedAt: project.pushedAt,
        readme: cleanReadmeMarkdown(await rawFallbackRes.text()),
      };
    }
    const meta = (await metaRes.json()) as {
      full_name?: string;
      html_url?: string;
      homepage?: string | null;
      description?: string | null;
      language?: string | null;
      topics?: string[];
      stargazers_count?: number;
      forks_count?: number;
      default_branch?: string;
      created_at?: string;
      pushed_at?: string;
    };

    let languages: Array<{ name: string; bytes: number; percent: number }> = [];
    if (langRes.ok) {
      const langJson = (await langRes.json()) as Record<string, number>;
      languages = normalizeLanguagePercentages(Object.entries(langJson));
    }

    const readme = readmeRes.ok ? cleanReadmeMarkdown(await readmeRes.text()) : '';

    return {
      slug: project.slug,
      repo: project.repo,
      fullName: typeof meta.full_name === 'string' ? meta.full_name : `${GITHUB_OWNER}/${project.repo}`,
      htmlUrl: safeHttpsUrl(meta.html_url) || project.githubUrl,
      homepage: safeHttpsUrl(meta.homepage),
      description: typeof meta.description === 'string' ? meta.description.slice(0, 400) : '',
      language: typeof meta.language === 'string' ? meta.language : languages[0]?.name || project.primaryLanguage,
      languages,
      topics: Array.isArray(meta.topics)
        ? meta.topics.filter((t): t is string => typeof t === 'string').slice(0, 8)
        : [],
      stars: typeof meta.stargazers_count === 'number' ? meta.stargazers_count : project.stars,
      forks: typeof meta.forks_count === 'number' ? meta.forks_count : project.forks,
      defaultBranch: typeof meta.default_branch === 'string' ? meta.default_branch : 'main',
      createdAt: typeof meta.created_at === 'string' ? meta.created_at : '',
      pushedAt: typeof meta.pushed_at === 'string' ? meta.pushed_at : project.pushedAt,
      readme,
    };
  } catch {
    return null;
  }
}

/*
 * Cache telemetry confession: yes, sessionStorage caches 4 GitHub repo JSON objects.
 * Yes, it uses a single network fallback. No, there is no tracking pixel hiding inside.
 */
export async function loadLiveGithubProjects(): Promise<Record<string, GithubRepoSnapshot> | null> {
  // 1. Try server-side proxy first (active in dev/Express hosting)
  try {
    const res = await fetch('/api/github-projects', { headers: { Accept: 'application/json' } });
    const ct = res.headers.get('content-type') || '';
    if (res.ok && ct.includes('application/json')) {
      const data = (await res.json()) as { projects?: GithubRepoSnapshot[] };
      if (data && Array.isArray(data.projects) && data.projects.length > 0) {
        const map: Record<string, GithubRepoSnapshot> = {};
        for (const repo of data.projects) {
          const fallbackProject = repo
            ? TOP_PROJECTS.find((p) => p.slug === repo.slug)
            : undefined;
          if (repo && fallbackProject) {
            const hasMeta = Boolean(repo.language || repo.pushedAt);
            map[repo.slug] = {
              ...repo,
              htmlUrl: safeHttpsUrl(repo.htmlUrl) || fallbackProject.githubUrl,
              homepage: safeHttpsUrl(repo.homepage) || safeHttpsUrl(fallbackProject.liveUrl),
              description: repo.description || fallbackProject.summary,
              language: repo.language || fallbackProject.primaryLanguage,
              languages:
                repo.languages && repo.languages.length > 0
                  ? repo.languages
                  : fallbackProject.fallbackLanguages,
              stars: hasMeta ? repo.stars : fallbackProject.stars,
              forks: hasMeta ? repo.forks : fallbackProject.forks,
              pushedAt: repo.pushedAt || fallbackProject.pushedAt,
            };
          }
        }
        if (Object.keys(map).length > 0) return map;
      }
    }
  } catch {
    // Expected on static hosts like GitHub Pages — fall back to direct public GitHub API
  }

  // 2. Check short session cache so navigating or reloading on GitHub Pages doesn't burn API rate limits
  try {
    const cachedRaw = window.sessionStorage.getItem(CLIENT_CACHE_KEY);
    if (cachedRaw) {
      const parsed = JSON.parse(cachedRaw) as {
        expiresAt?: number;
        map?: Record<string, GithubRepoSnapshot>;
      };
      if (parsed.expiresAt && parsed.expiresAt > Date.now() && parsed.map && typeof parsed.map === 'object') {
        const sanitizedMap: Record<string, GithubRepoSnapshot> = {};
        for (const project of TOP_PROJECTS) {
          const entry = parsed.map[project.slug];
          if (entry && typeof entry === 'object' && typeof entry.repo === 'string') {
            sanitizedMap[project.slug] = {
              ...entry,
              slug: project.slug,
              htmlUrl: safeHttpsUrl(entry.htmlUrl) || project.githubUrl,
              homepage: safeHttpsUrl(entry.homepage),
            };
          }
        }
        if (Object.keys(sanitizedMap).length > 0) {
          return sanitizedMap;
        }
      }
    }
  } catch {
    // Ignore storage access errors
  }

  // 3. Direct public GitHub REST API fallback (works on static GitHub Pages)
  const settled = await Promise.allSettled(TOP_PROJECTS.map((p) => fetchRepoFromPublicGitHub(p)));
  const map: Record<string, GithubRepoSnapshot> = {};
  for (const result of settled) {
    if (result.status === 'fulfilled' && result.value) {
      map[result.value.slug] = result.value;
    }
  }

  if (Object.keys(map).length === 0) return null;

  try {
    window.sessionStorage.setItem(
      CLIENT_CACHE_KEY,
      JSON.stringify({ expiresAt: Date.now() + CLIENT_CACHE_TTL_MS, map })
    );
  } catch {
    // Ignore quota errors
  }

  return map;
}
