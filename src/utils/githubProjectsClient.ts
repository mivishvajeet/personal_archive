import { GithubRepoSnapshot, TOP_PROJECTS, TopProject } from '../data/topProjects';
import { cleanReadmeMarkdown } from './readmeSanitizer';

const GITHUB_OWNER = 'mivishvajeet';
const CLIENT_CACHE_KEY = 'vvd_github_projects_v4';
const CLIENT_CACHE_TTL_MS = 60 * 1000;

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs: number
): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    window.clearTimeout(timer);
  }
}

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

interface PublicGithubRepoItem {
  name?: string;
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
}

async function fetchPublicRawReadme(repo: string, branch: string): Promise<string> {
  try {
    const res = await fetchWithTimeout(
      `https://raw.githubusercontent.com/${GITHUB_OWNER}/${repo}/${branch}/README.md`,
      {},
      5000
    );
    if (res.ok) return cleanReadmeMarkdown(await res.text());
  } catch {
    // Ignore transient network errors
  }
  return '';
}

async function loadFromPublicGitHubFallback(): Promise<Record<string, GithubRepoSnapshot>> {
  let repoByName = new Map<string, PublicGithubRepoItem>();

  try {
    const listRes = await fetchWithTimeout(
      `https://api.github.com/users/${GITHUB_OWNER}/repos?per_page=100&sort=pushed`,
      { headers: { Accept: 'application/vnd.github+json' } },
      6000
    );
    if (listRes.ok) {
      const listJson = (await listRes.json()) as PublicGithubRepoItem[];
      if (Array.isArray(listJson)) {
        repoByName = new Map(
          listJson
            .filter((r) => typeof r?.name === 'string')
            .map((r) => [String(r.name).toLowerCase(), r])
        );
      }
    }
  } catch {
    // Continue to raw.githubusercontent.com README fallback
  }

  const settled = await Promise.all(
    TOP_PROJECTS.map(async (project): Promise<GithubRepoSnapshot | null> => {
      const meta = repoByName.get(project.repo.toLowerCase());
      const branch =
        meta && typeof meta.default_branch === 'string' && meta.default_branch
          ? meta.default_branch
          : 'main';
      const readme = await fetchPublicRawReadme(project.repo, branch);
      if (!meta && !readme) return null;

      return {
        slug: project.slug,
        repo: project.repo,
        fullName:
          meta && typeof meta.full_name === 'string'
            ? meta.full_name
            : `${GITHUB_OWNER}/${project.repo}`,
        htmlUrl: (meta && safeHttpsUrl(meta.html_url)) || project.githubUrl,
        homepage:
          (meta && safeHttpsUrl(meta.homepage)) || safeHttpsUrl(project.liveUrl),
        description:
          meta && typeof meta.description === 'string' && meta.description.trim()
            ? meta.description.slice(0, 400)
            : project.summary,
        language:
          (meta && typeof meta.language === 'string' && meta.language) ||
          project.primaryLanguage,
        languages: project.fallbackLanguages,
        topics:
          meta && Array.isArray(meta.topics)
            ? meta.topics.filter((t): t is string => typeof t === 'string').slice(0, 8)
            : [],
        stars:
          meta && typeof meta.stargazers_count === 'number'
            ? meta.stargazers_count
            : project.stars,
        forks:
          meta && typeof meta.forks_count === 'number'
            ? meta.forks_count
            : project.forks,
        defaultBranch: branch,
        createdAt: meta && typeof meta.created_at === 'string' ? meta.created_at : '',
        pushedAt:
          meta && typeof meta.pushed_at === 'string'
            ? meta.pushed_at
            : project.pushedAt,
        readme,
      };
    })
  );

  const map: Record<string, GithubRepoSnapshot> = {};
  for (const item of settled) {
    if (item) map[item.slug] = item;
  }
  return map;
}

export async function loadLiveGithubProjects(): Promise<Record<string, GithubRepoSnapshot> | null> {
  // 1. Try server-side proxy first (active in dev/Express hosting)
  try {
    const res = await fetchWithTimeout(
      '/api/github-projects',
      {
        headers: { Accept: 'application/json' },
        cache: 'no-store',
      },
      6500
    );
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

  // 2. Short 2-minute session cache for static GitHub Pages hosts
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

  // 3. Single-call public GitHub REST API fallback (works on static GitHub Pages)
  const map = await loadFromPublicGitHubFallback();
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
