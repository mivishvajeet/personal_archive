import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Check,
  ChevronDown,
  GitFork,
  Github,
  Link2,
  Moon,
  Star,
  Sun,
} from 'lucide-react';
import {
  GithubRepoSnapshot,
  TopProject,
  formatRepoDate,
} from '../data/topProjects';
import { FrameGutters } from './FrameGutters';
import { ProjectDiagram } from './ProjectDiagram';

interface ProjectBlogPageProps {
  project: TopProject;
  liveRepo?: GithubRepoSnapshot;
  nextProject?: TopProject;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onBack: () => void;
  onOpenProject: (slug: TopProject['slug']) => void;
}

type MdListItem = { text: string; checked?: boolean };

type MdBlock =
  | { type: 'heading'; level: 2 | 3; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'list'; items: MdListItem[] }
  | { type: 'quote'; text: string }
  | { type: 'code'; lang: string; code: string }
  | { type: 'table'; headers: string[]; rows: string[][] };

function sanitizeLinkHref(raw: string, githubUrl: string, branch: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.startsWith('#')) return null;
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    return trimmed;
  }
  // Resolve relative README docs links safely against the GitHub repo
  const cleanRel = trimmed.replace(/^\.\//, '');
  if (/^[a-zA-Z0-9._\-/]+$/.test(cleanRel)) {
    return `${githubUrl.replace(/\/$/, '')}/blob/${branch}/${cleanRel}`;
  }
  return null;
}

function renderInlineMarkdown(
  text: string,
  githubUrl: string,
  branch: string,
  keyPrefix: string,
  linkTabIndex?: number,
  depth = 0
): React.ReactNode[] {
  if (depth > 3) return [text];
  const nodes: React.ReactNode[] = [];
  // Matches markdown links, inline code, bold **...**, italic *...*, or bare https URLs
  const pattern =
    /(\[[^\]]+\]\([^)\s]+\)|`[^`]+`|\*\*(?!\s)(?:[^*]|\*(?!\*))+?\*\*|\*(?!\s)[^*\n]+?(?<!\s)\*|https?:\/\/[^\s),<>]+)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];

    if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(
        <code
          key={`${keyPrefix}-c-${idx}`}
          className="rounded-[4px] bg-[var(--bg-secondary)] px-1.5 py-0.5 font-mono-code text-[0.86em] text-[var(--text-primary)] break-words"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('**') && token.endsWith('**')) {
      nodes.push(
        <strong key={`${keyPrefix}-b-${idx}`} className="font-medium text-[var(--text-primary)]">
          {renderInlineMarkdown(
            token.slice(2, -2),
            githubUrl,
            branch,
            `${keyPrefix}-b-${idx}`,
            linkTabIndex,
            depth + 1
          )}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*') && token.length > 2) {
      nodes.push(
        <em key={`${keyPrefix}-i-${idx}`} className="italic text-[var(--text-primary)]">
          {renderInlineMarkdown(
            token.slice(1, -1),
            githubUrl,
            branch,
            `${keyPrefix}-i-${idx}`,
            linkTabIndex,
            depth + 1
          )}
        </em>
      );
    } else if (token.startsWith('[')) {
      const m = token.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
      if (m) {
        const label = m[1];
        const href = sanitizeLinkHref(m[2], githubUrl, branch);
        if (href) {
          nodes.push(
            <a
              key={`${keyPrefix}-a-${idx}`}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={linkTabIndex}
              className="text-[var(--text-primary)] underline decoration-[var(--border-strong)] underline-offset-4 transition-colors hover:decoration-[var(--text-primary)] break-words"
            >
              {renderInlineMarkdown(
                label,
                githubUrl,
                branch,
                `${keyPrefix}-a-${idx}`,
                linkTabIndex,
                depth + 1
              )}
            </a>
          );
        } else {
          nodes.push(
            renderInlineMarkdown(
              label,
              githubUrl,
              branch,
              `${keyPrefix}-al-${idx}`,
              linkTabIndex,
              depth + 1
            )
          );
        }
      } else {
        nodes.push(token);
      }
    } else if (token.startsWith('http://') || token.startsWith('https://')) {
      const trailingPunct = token.match(/[.;:!?]+$/)?.[0] ?? '';
      const cleanUrl = trailingPunct ? token.slice(0, -trailingPunct.length) : token;
      const href = sanitizeLinkHref(cleanUrl, githubUrl, branch);
      if (href) {
        nodes.push(
          <a
            key={`${keyPrefix}-u-${idx}`}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={linkTabIndex}
            className="text-[var(--text-primary)] underline decoration-[var(--border-strong)] underline-offset-4 transition-colors hover:decoration-[var(--text-primary)] break-all"
          >
            {cleanUrl.replace(/^https?:\/\//, '')}
          </a>
        );
        if (trailingPunct) nodes.push(trailingPunct);
      } else {
        nodes.push(token);
      }
    }
    lastIndex = match.index + token.length;
    idx += 1;
  }
  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }
  return nodes;
}

function parseReadmeBlocks(markdown: string): MdBlock[] {
  if (!markdown.trim()) return [];
  const lines = markdown.split(/\r?\n/);
  const blocks: MdBlock[] = [];
  let i = 0;

  while (i < lines.length && blocks.length < 220) {
    const raw = lines[i];
    const line = raw.trim();

    if (!line || line === '---' || line === '***') {
      i += 1;
      continue;
    }

    // Skip badge-only lines
    if (
      /^(\[!\[[^\]]*\]\([^)]*\)\]\([^)]*\)\s*)+$/.test(line) ||
      /^(!\[[^\]]*\]\([^)]*\)\s*)+$/.test(line)
    ) {
      i += 1;
      continue;
    }

    // Skip raw centered nav bar lines like "[Issues](...) · [Docs](...)"
    if (
      line.includes('·') &&
      (line.match(/\[[^\]]+\]\([^)]+\)/g)?.length ?? 0) >= 2 &&
      line.length < 320 &&
      line.replace(/\[[^\]]+\]\([^)]+\)/g, '').replace(/[·\s|]/g, '').length === 0
    ) {
      i += 1;
      continue;
    }

    // Fenced code blocks — supports BOTH ``` and ~~~ fences
    const fenceMatch = line.match(/^(`{3,}|~{3,})(.*)$/);
    if (fenceMatch) {
      const fenceChar = fenceMatch[1][0];
      const fenceLen = fenceMatch[1].length;
      const lang = fenceMatch[2].trim().split(/\s+/)[0] || '';
      const closeRe = new RegExp(`^${fenceChar}{${fenceLen},}\\s*$`);
      i += 1;
      const codeLines: string[] = [];
      while (i < lines.length && !closeRe.test(lines[i].trim())) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1; // skip closing fence
      if (lang.toLowerCase() !== 'mermaid' && codeLines.length > 0) {
        blocks.push({ type: 'code', lang, code: codeLines.join('\n').replace(/^\n+|\n+$/g, '') });
      }
      continue;
    }

    // Markdown headings (skip top-level H1 since masthead already shows title)
    const headingMatch = line.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const depth = headingMatch[1].length;
      const text = headingMatch[2].trim();
      if (depth >= 2 && text) {
        blocks.push({ type: 'heading', level: depth === 2 ? 2 : 3, text });
      }
      i += 1;
      continue;
    }

    // Blockquote
    if (line.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        const q = lines[i].trim().replace(/^>\s?/, '').replace(/^\[![A-Z]+\]\s*/, '').trim();
        if (q) quoteLines.push(q);
        i += 1;
      }
      if (quoteLines.length > 0) {
        blocks.push({ type: 'quote', text: quoteLines.join(' ') });
      }
      continue;
    }

    // Markdown table
    if (line.startsWith('|') && i + 1 < lines.length && /^\s*\|[\s\-:|]+\|\s*$/.test(lines[i + 1])) {
      const parseRow = (row: string) =>
        row
          .trim()
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((cell) => cell.trim());
      const headers = parseRow(line);
      i += 2; // skip separator
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith('|') && rows.length < 60) {
        rows.push(parseRow(lines[i]));
        i += 1;
      }
      if (headers.length > 0 && rows.length > 0) {
        blocks.push({ type: 'table', headers, rows });
      }
      continue;
    }

    // Bullet / numbered / checkbox lists
    if (/^([-*]|\d+\.)\s+/.test(line)) {
      const items: MdListItem[] = [];
      while (i < lines.length && /^([-*]|\d+\.)\s+/.test(lines[i].trim())) {
        const content = lines[i].trim().replace(/^([-*]|\d+\.)\s+/, '').trim();
        const taskMatch = content.match(/^\[([ xX])\]\s+(.*)$/);
        if (taskMatch) {
          items.push({
            checked: taskMatch[1].toLowerCase() === 'x',
            text: taskMatch[2].trim(),
          });
        } else {
          items.push({ text: content });
        }
        i += 1;
      }
      if (items.length > 0) {
        blocks.push({ type: 'list', items });
      }
      continue;
    }

    // Paragraph (join contiguous non-structural lines)
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('#') &&
      !lines[i].trim().startsWith('>') &&
      !lines[i].trim().startsWith('|') &&
      !/^(`{3,}|~{3,})/.test(lines[i].trim()) &&
      !/^([-*]|\d+\.)\s+/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }
    const joined = paraLines.join(' ').trim();
    if (joined) {
      blocks.push({ type: 'paragraph', text: joined });
    }
  }

  return blocks;
}

export const ProjectBlogPage: React.FC<ProjectBlogPageProps> = ({
  project,
  liveRepo,
  nextProject,
  theme,
  onToggleTheme,
  onBack,
  onOpenProject,
}) => {
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [readmeOpen, setReadmeOpen] = useState(true);

  const githubUrl = liveRepo?.htmlUrl || project.githubUrl;
  const liveUrl = liveRepo?.homepage || project.liveUrl || '';
  const stars = liveRepo?.stars ?? project.stars;
  const forks = liveRepo?.forks ?? project.forks;
  const primaryLanguage = liveRepo?.language || project.primaryLanguage;
  const languages =
    liveRepo && liveRepo.languages.length > 0 ? liveRepo.languages : project.fallbackLanguages;
  const pushedAt = liveRepo?.pushedAt || project.pushedAt;
  const defaultBranch = liveRepo?.defaultBranch || 'main';
  const readmeText = liveRepo?.readme || '';

  const readmeBlocks = useMemo(() => parseReadmeBlocks(readmeText), [readmeText]);

  useEffect(() => {
    setReadmeOpen(true);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [project.slug]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onBack();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onBack]);

  useEffect(() => {
    let rafId = 0;
    const updateProgress = () => {
      rafId = 0;
      const bar = progressBarRef.current;
      if (!bar) return;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
      bar.style.transform = `scaleX(${ratio})`;
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [project.slug, readmeBlocks.length, readmeOpen]);

  const jumpTo = (sectionId: string, openReadme?: boolean) => {
    if (openReadme) {
      setReadmeOpen(true);
      window.setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
      return;
    }
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleCopyShareLink = () => {
    navigator.clipboard
      ?.writeText(window.location.href)
      .then(() => {
        setCopiedLink(true);
        window.setTimeout(() => setCopiedLink(false), 2000);
      })
      .catch(() => {});
  };

  return (
    <div className="ak-page-enter relative min-h-screen overflow-x-clip bg-[var(--bg-canvas)] text-[var(--text-primary)] selection:bg-[var(--accent)] selection:text-[var(--accent-ink)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[120] focus:rounded-[6px] focus:bg-[var(--bg-surface)] focus:px-3 focus:py-2 focus:font-mono-code focus:text-xs focus:text-[var(--text-primary)] focus:ring-2 focus:ring-[var(--accent)]"
      >
        Skip to content
      </a>
      <FrameGutters />

      {/* Sticky Editorial Top Bar with Live Scroll Progress */}
      <header className="sticky top-0 z-30 w-full border-b border-[var(--border-subtle)] bg-[var(--bg-header)]">
        <div className="relative mx-auto flex h-13 w-full max-w-[48rem] items-center justify-between gap-3 px-5 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="group inline-flex items-center gap-1.5 rounded-[5px] px-2 py-1.5 -ml-2 font-mono-code text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer shrink-0"
            >
              <ArrowLeft
                className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-x-0.5"
                aria-hidden="true"
              />
              <span>Back</span>
            </button>
            <span className="text-[var(--border-strong)] select-none" aria-hidden="true">
              /
            </span>
            <span className="font-mono-code text-xs text-[var(--text-muted)] truncate">
              Work · {project.title}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <a
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="ak-util-btn inline-flex h-8 items-center gap-1.5 px-2.5 rounded-[6px] font-mono-code text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <Github className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Source</span>
            </a>

            <button
              type="button"
              onClick={handleCopyShareLink}
              aria-label="Copy project link"
              className="ak-util-btn inline-flex h-8 items-center gap-1.5 px-2.5 rounded-[6px] font-mono-code text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              {copiedLink ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[var(--text-primary)]" aria-hidden="true" />
                  <span className="hidden sm:inline">Copied</span>
                </>
              ) : (
                <>
                  <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Share</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="ak-util-btn inline-flex h-8 w-8 items-center justify-center rounded-[6px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              {theme === 'dark' ? (
                <Sun className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Moon className="w-3.5 h-3.5" aria-hidden="true" />
              )}
            </button>
          </div>

          <div
            ref={progressBarRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 -bottom-[1px] h-[2px] origin-left bg-[var(--accent)] will-change-transform"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>
      </header>

      <main id="main-content" className="relative z-10 mx-auto w-full max-w-[48rem] bg-[var(--bg-canvas)]">
        <article className="pb-16">
          {/* Masthead */}
          <header className="px-5 sm:px-8 pt-10 sm:pt-14 pb-8 border-b border-[var(--border-subtle)] space-y-5">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono-code text-[11px] tabular-nums text-[var(--text-muted)]">
              <span>{project.index}</span>
              <span aria-hidden="true" className="text-[var(--text-faint)]">·</span>
              <span>{project.repo}</span>
              <span aria-hidden="true" className="text-[var(--text-faint)]">·</span>
              <span>{project.readTime}</span>
            </div>

            <div className="space-y-2">
              <h1 className="flex flex-wrap items-baseline gap-x-3 gap-y-1 font-sans text-[30px] sm:text-[42px] font-normal leading-[1.08] tracking-[-0.03em] text-[var(--text-primary)] text-balance">
                <span>{project.title}</span>
                {project.nativeTitle && (
                  <span className="text-[20px] sm:text-[26px] text-[var(--text-faint)] font-normal">
                    {project.nativeTitle}
                  </span>
                )}
              </h1>
              <p className="text-[16px] sm:text-[18px] leading-[1.55] text-[var(--text-muted)] max-w-[58ch]">
                {project.tagline}
              </p>
            </div>

            {/* Clean Unboxed GitHub Metadata Strip */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-2 font-mono-code text-[11.5px] tabular-nums text-[var(--text-secondary)]">
              <span>{primaryLanguage}</span>
              <span aria-hidden="true" className="text-[var(--text-faint)]">·</span>
              <span className="inline-flex items-center gap-1">
                <Star className="w-3 h-3 text-[var(--text-faint)]" aria-hidden="true" />
                {stars}
              </span>
              <span aria-hidden="true" className="text-[var(--text-faint)]">·</span>
              <span className="inline-flex items-center gap-1">
                <GitFork className="w-3 h-3 text-[var(--text-faint)]" aria-hidden="true" />
                {forks}
              </span>
              {pushedAt && (
                <>
                  <span aria-hidden="true" className="text-[var(--text-faint)]">·</span>
                  <span className="text-[var(--text-muted)]">
                    Updated {formatRepoDate(pushedAt)}
                  </span>
                </>
              )}
              {liveRepo && (
                <>
                  <span aria-hidden="true" className="text-[var(--text-faint)]">·</span>
                  <span className="text-[var(--text-faint)]">Synced from GitHub</span>
                </>
              )}
            </div>

            {/* Primary Links */}
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex min-h-[38px] items-center gap-2 rounded-[8px] bg-[var(--text-primary)] px-4 text-[12.5px] font-medium text-[var(--bg-canvas)] transition-opacity hover:opacity-85"
              >
                <Github className="w-3.5 h-3.5" aria-hidden="true" />
                <span>View on GitHub</span>
                <ArrowUpRight
                  className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </a>

              {liveUrl && (
                <a
                  href={liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex min-h-[38px] items-center gap-1.5 text-[13px] text-[var(--text-primary)] underline decoration-[var(--border-strong)] underline-offset-4 transition-colors hover:decoration-[var(--text-primary)]"
                >
                  <span>Visit live site</span>
                  <ArrowUpRight
                    className="w-3.5 h-3.5 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </a>
              )}
            </div>

            {/* Quiet Key Metrics Strip */}
            {project.stats.length > 0 && (
              <dl className="grid grid-cols-3 gap-3 sm:gap-4 pt-5 mt-2 border-t border-[var(--border-subtle)]">
                {project.stats.map((stat) => (
                  <div key={stat.label} className="space-y-0.5 min-w-0">
                    <dt className="font-mono-code text-[10.5px] text-[var(--text-faint)] truncate">
                      {stat.label}
                    </dt>
                    <dd className="text-[18px] sm:text-[24px] font-normal tracking-[-0.025em] tabular-nums text-[var(--text-primary)]">
                      {stat.value}
                    </dd>
                  </div>
                ))}
              </dl>
            )}

            {/* Quiet Language Breakdown Strip */}
            {languages.length > 0 && (
              <div className="pt-2 space-y-2">
                <div className="flex h-[3px] w-full overflow-hidden rounded-full bg-[var(--bg-secondary)] gap-[2px]">
                  {languages.map((lang, i) => (
                    <span
                      key={lang.name}
                      style={{
                        width: `${lang.percent}%`,
                        opacity: Math.max(0.22, 1 - i * 0.22),
                      }}
                      className="h-full bg-[var(--text-primary)]"
                    />
                  ))}
                </div>
                <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono-code text-[10.5px] tabular-nums text-[var(--text-faint)]">
                  {languages.map((lang) => (
                    <span key={lang.name}>
                      <span className="text-[var(--text-secondary)]">{lang.name}</span>{' '}
                      {lang.percent}%
                    </span>
                  ))}
                </p>
              </div>
            )}

            {/* Subtle In-Page Navigation Strip */}
            <nav
              aria-label="Article sections"
              className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-2 font-mono-code text-[11px] text-[var(--text-faint)]"
            >
              {[
                { id: 'proj-overview', label: 'Overview' },
                { id: 'proj-architecture', label: 'Architecture' },
                { id: 'proj-built', label: 'What we built' },
                { id: 'proj-decisions', label: 'Decisions' },
                { id: 'proj-notes', label: 'Notes' },
              ].map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => jumpTo(link.id)}
                  className="cursor-pointer transition-colors hover:text-[var(--text-primary)] underline-offset-4 hover:underline"
                >
                  {link.label}
                </button>
              ))}
              {readmeBlocks.length > 0 && (
                <button
                  type="button"
                  onClick={() => jumpTo('proj-readme', true)}
                  className="cursor-pointer transition-colors hover:text-[var(--text-primary)] underline-offset-4 hover:underline"
                >
                  README
                </button>
              )}
            </nav>
          </header>

          {/* 01 — What It Is All About */}
          <section
            id="proj-overview"
            className="scroll-mt-16 px-5 sm:px-8 py-9 border-b border-[var(--border-subtle)] space-y-4"
          >
            <div className="flex items-baseline gap-3">
              <span className="font-mono-code text-[11px] tabular-nums text-[var(--text-faint)]">01</span>
              <h2 className="text-[20px] sm:text-[22px] font-normal tracking-[-0.022em] text-[var(--text-primary)]">
                {project.aboutHeading}
              </h2>
            </div>
            <div className="max-w-[60ch] space-y-4 text-[15.5px] leading-[1.76] text-[var(--text-secondary)]">
              {project.aboutParagraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
          </section>

          {/* 02 — Subtle Architectural Visual / Cover Schematic */}
          <section
            id="proj-architecture"
            className="scroll-mt-16 px-5 sm:px-8 py-9 border-b border-[var(--border-subtle)] space-y-5"
          >
            <div className="flex items-baseline gap-3">
              <span className="font-mono-code text-[11px] tabular-nums text-[var(--text-faint)]">02</span>
              <h2 className="text-[20px] sm:text-[22px] font-normal tracking-[-0.022em] text-[var(--text-primary)]">
                How it fits together
              </h2>
            </div>
            <ProjectDiagram slug={project.slug} caption={project.figureCaption} />
          </section>

          {/* 03 — What We Built */}
          <section
            id="proj-built"
            className="scroll-mt-16 px-5 sm:px-8 py-9 border-b border-[var(--border-subtle)] space-y-5"
          >
            <div className="flex items-baseline gap-3">
              <span className="font-mono-code text-[11px] tabular-nums text-[var(--text-faint)]">03</span>
              <h2 className="text-[20px] sm:text-[22px] font-normal tracking-[-0.022em] text-[var(--text-primary)]">
                What we built
              </h2>
            </div>
            <div className="divide-y divide-[var(--border-subtle)]">
              {project.whatWeBuilt.map((item, idx) => (
                <div
                  key={item.title}
                  className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-baseline gap-1.5 sm:gap-6"
                >
                  <span className="sm:w-52 shrink-0 flex items-baseline gap-2.5">
                    <span className="font-mono-code text-[11px] tabular-nums text-[var(--text-faint)]">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="text-[14.5px] font-medium text-[var(--text-primary)]">
                      {item.title}
                    </span>
                  </span>
                  <p className="text-[14.5px] leading-[1.68] text-[var(--text-secondary)]">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 04 — Key Engineering Decisions & Trade-offs */}
          {project.decisions.length > 0 && (
            <section
              id="proj-decisions"
              className="scroll-mt-16 px-5 sm:px-8 py-9 border-b border-[var(--border-subtle)] space-y-5"
            >
              <div className="flex items-baseline gap-3">
                <span className="font-mono-code text-[11px] tabular-nums text-[var(--text-faint)]">04</span>
                <h2 className="text-[20px] sm:text-[22px] font-normal tracking-[-0.022em] text-[var(--text-primary)]">
                  Decisions & trade-offs
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {project.decisions.map((decision) => (
                  <div
                    key={decision.title}
                    className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-2"
                  >
                    <h3 className="text-[14.5px] font-medium tracking-[-0.01em] text-[var(--text-primary)]">
                      {decision.title}
                    </h3>
                    <p className="text-[13.5px] leading-[1.65] text-[var(--text-secondary)]">
                      {decision.detail}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 05 — Key Highlights & Stack */}
          <section
            id="proj-notes"
            className="scroll-mt-16 px-5 sm:px-8 py-9 border-b border-[var(--border-subtle)] space-y-5"
          >
            <div className="flex items-baseline gap-3">
              <span className="font-mono-code text-[11px] tabular-nums text-[var(--text-faint)]">05</span>
              <h2 className="text-[20px] sm:text-[22px] font-normal tracking-[-0.022em] text-[var(--text-primary)]">
                Key notes & stack
              </h2>
            </div>
            <ul className="space-y-2.5 text-[15px] leading-[1.65] text-[var(--text-secondary)] max-w-[60ch]">
              {project.highlights.map((item) => (
                <li key={item} className="flex items-baseline gap-3">
                  <span aria-hidden="true" className="text-[var(--text-faint)]">—</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="pt-2 font-mono-code text-[11.5px] text-[var(--text-muted)]">
              {project.technologies.join(' · ')}
            </p>
          </section>

          {/* 06 — Collapsible Live GitHub README Notes (Hidden behind toggle by default) */}
          {readmeBlocks.length > 0 && (
            <section
              id="proj-readme"
              className="scroll-mt-16 border-b border-[var(--border-subtle)]"
              aria-labelledby="proj-readme-heading"
            >
              <h2 id="proj-readme-heading" className="m-0">
                <button
                  type="button"
                  aria-expanded={readmeOpen}
                  onClick={() => setReadmeOpen((prev) => !prev)}
                  className="group flex w-full cursor-pointer items-center justify-between gap-3 px-5 sm:px-8 py-6 text-left transition-colors hover:bg-[var(--bg-section-bar)]/60 focus:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-[var(--accent)]"
                >
                  <span className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3">
                    <span className="text-[19px] sm:text-[21px] font-normal tracking-[-0.022em] text-[var(--text-primary)]">
                      From the repository README
                    </span>
                    <span className="font-mono-code text-[11px] text-[var(--text-faint)]">
                      {project.repo}/README.md
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-2 font-mono-code text-[11px] text-[var(--text-faint)] shrink-0">
                    <span className="hidden sm:inline tabular-nums">
                      {readmeOpen ? 'Hide' : `Show (${readmeBlocks.length} sections)`}
                    </span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-[var(--text-muted)] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:text-[var(--text-primary)] ${
                        readmeOpen ? 'rotate-180' : 'rotate-0'
                      }`}
                      aria-hidden="true"
                    />
                  </span>
                </button>
              </h2>

              <div
                className={`grid transition-[grid-template-rows,opacity] duration-350 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  readmeOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                }`}
                aria-hidden={!readmeOpen}
              >
                <div className="overflow-hidden">
                  <div className="px-5 sm:px-8 pb-9 pt-2 space-y-4 text-[15px] leading-[1.72] text-[var(--text-secondary)] border-t border-[var(--border-subtle)]">
                    <div className="flex justify-end pb-1">
                      <a
                        href={`${githubUrl}#readme`}
                        target="_blank"
                        rel="noopener noreferrer"
                        tabIndex={readmeOpen ? 0 : -1}
                        className="inline-flex items-center gap-1 font-mono-code text-[11px] text-[var(--text-faint)] hover:text-[var(--text-primary)] transition-colors"
                      >
                        <span>View on GitHub</span>
                        <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                      </a>
                    </div>

                    {readmeBlocks.map((block, bIdx) => {
                      const tabIdx = readmeOpen ? 0 : -1;
                      if (block.type === 'heading') {
                        return block.level === 2 ? (
                          <h3
                            key={bIdx}
                            className="pt-4 text-[17px] font-medium tracking-[-0.015em] text-[var(--text-primary)]"
                          >
                            {renderInlineMarkdown(block.text, githubUrl, defaultBranch, `h2-${bIdx}`, tabIdx)}
                          </h3>
                        ) : (
                          <h4
                            key={bIdx}
                            className="pt-2 text-[14.5px] font-medium text-[var(--text-primary)]"
                          >
                            {renderInlineMarkdown(block.text, githubUrl, defaultBranch, `h3-${bIdx}`, tabIdx)}
                          </h4>
                        );
                      }
                      if (block.type === 'quote') {
                        return (
                          <blockquote
                            key={bIdx}
                            className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-[13.5px] leading-[1.65] text-[var(--text-muted)]"
                          >
                            {renderInlineMarkdown(block.text, githubUrl, defaultBranch, `q-${bIdx}`, tabIdx)}
                          </blockquote>
                        );
                      }
                      if (block.type === 'code') {
                        return (
                          <div
                            key={bIdx}
                            className="overflow-hidden rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
                          >
                            {block.lang && (
                              <div className="flex justify-end border-b border-[var(--border-subtle)] px-3 py-1 font-mono-code text-[10px] text-[var(--text-faint)]">
                                {block.lang}
                              </div>
                            )}
                            <pre className="overflow-x-auto p-4 font-mono-code text-[12px] leading-[1.6] text-[var(--text-primary)]">
                              <code>{block.code}</code>
                            </pre>
                          </div>
                        );
                      }
                      if (block.type === 'list') {
                        return (
                          <ul key={bIdx} className="space-y-2 max-w-[60ch]">
                            {block.items.map((item, idx) => (
                              <li key={idx} className="flex items-baseline gap-3">
                                {typeof item.checked === 'boolean' ? (
                                  <span
                                    aria-label={item.checked ? 'Completed' : 'Planned'}
                                    className={`font-mono-code text-[11px] shrink-0 ${
                                      item.checked ? 'text-[var(--accent)]' : 'text-[var(--text-faint)]'
                                    }`}
                                  >
                                    {item.checked ? '✓' : '○'}
                                  </span>
                                ) : (
                                  <span aria-hidden="true" className="text-[var(--text-faint)] shrink-0">
                                    •
                                  </span>
                                )}
                                <span className="min-w-0">
                                  {renderInlineMarkdown(
                                    item.text,
                                    githubUrl,
                                    defaultBranch,
                                    `l-${bIdx}-${idx}`,
                                    tabIdx
                                  )}
                                </span>
                              </li>
                            ))}
                          </ul>
                        );
                      }
                      if (block.type === 'table') {
                        return (
                          <div
                            key={bIdx}
                            className="overflow-x-auto rounded-[8px] border border-[var(--border-subtle)]"
                          >
                            <table className="w-full text-left border-collapse min-w-[480px] text-[13px]">
                              <thead>
                                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] font-mono-code text-[10.5px] text-[var(--text-muted)]">
                                  {block.headers.map((h, hIdx) => (
                                    <th key={hIdx} className="py-2.5 px-3 font-medium">
                                      {renderInlineMarkdown(
                                        h,
                                        githubUrl,
                                        defaultBranch,
                                        `th-${bIdx}-${hIdx}`,
                                        tabIdx
                                      )}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-[var(--border-subtle)]">
                                {block.rows.map((row, rIdx) => (
                                  <tr key={rIdx}>
                                    {row.map((cell, cIdx) => (
                                      <td key={cIdx} className="py-2.5 px-3 text-[var(--text-secondary)]">
                                        {renderInlineMarkdown(
                                          cell,
                                          githubUrl,
                                          defaultBranch,
                                          `td-${bIdx}-${rIdx}-${cIdx}`,
                                          tabIdx
                                        )}
                                      </td>
                                    ))}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        );
                      }
                      return (
                        <p key={bIdx} className="max-w-[60ch]">
                          {renderInlineMarkdown(block.text, githubUrl, defaultBranch, `p-${bIdx}`, tabIdx)}
                        </p>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Bottom Navigation Strip */}
          <footer className="px-5 sm:px-8 pt-8 flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={onBack}
              className="group inline-flex items-center gap-2 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 font-mono-code text-xs text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
            >
              <ArrowLeft
                className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-x-0.5"
                aria-hidden="true"
              />
              <span>Back to Work</span>
            </button>

            <div className="flex items-center gap-3">
              {nextProject && (
                <button
                  type="button"
                  onClick={() => onOpenProject(nextProject.slug)}
                  className="group inline-flex items-center gap-2 font-mono-code text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                >
                  <span>Next: {nextProject.title}</span>
                  <ArrowRight
                    className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </button>
              )}
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                aria-label="Scroll back to top"
                className="inline-flex items-center gap-1 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 font-mono-code text-xs text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              >
                <ArrowUp className="w-3 h-3" aria-hidden="true" />
                <span>Top</span>
              </button>
            </div>
          </footer>
        </article>
      </main>
    </div>
  );
};
