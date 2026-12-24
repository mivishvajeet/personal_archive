import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  FileText,
  FolderTree,
  GitFork,
  Github,
  Layers,
  ListChecks,
  Moon,
  Search,
  Sparkles,
  Star,
  Sun,
  X,
} from 'lucide-react';
import {
  GithubRepoSnapshot,
  TopProject,
  formatRepoDate,
} from '../data/topProjects';
import { BUNDLED_README_SNAPSHOTS } from '../data/readmeSnapshots';
import {
  ParsedReadmeDocument,
  ReadmeBlock,
  ReadmeChapter,
  parseReadmeDocument,
  resolveRepoLinkUrl,
  slugifyAnchor,
} from '../utils/readmeParser';
import { FrameGutters } from './FrameGutters';
import { ProjectDiagram } from './ProjectDiagram';
import { MermaidFlowDiagram } from './MermaidFlowDiagram';
import { ReadmeVisualStage, mapTourCardsToSlides } from './ReadmeVisualStage';

interface ProjectBlogPageProps {
  project: TopProject;
  liveRepo?: GithubRepoSnapshot;
  nextProject?: TopProject;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onBack: () => void;
  onOpenProject: (slug: TopProject['slug']) => void;
}

type ChapterFocusMode = 'all' | 'visuals' | 'specs';

function renderInlineMarkdown(
  text: string,
  githubUrl: string,
  branch: string,
  keyPrefix: string,
  onJumpAnchor: (anchor: string) => void,
  depth = 0
): React.ReactNode[] {
  if (depth > 3) return [text];
  const nodes: React.ReactNode[] = [];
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
            onJumpAnchor,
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
            onJumpAnchor,
            depth + 1
          )}
        </em>
      );
    } else if (token.startsWith('[')) {
      const m = token.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
      if (m) {
        const label = m[1];
        const rawHref = m[2];
        if (rawHref.startsWith('#')) {
          nodes.push(
            <button
              key={`${keyPrefix}-a-${idx}`}
              type="button"
              onClick={() => onJumpAnchor(rawHref.slice(1))}
              className="text-[var(--text-primary)] underline decoration-[var(--border-strong)] underline-offset-4 hover:decoration-[var(--text-primary)] transition-colors cursor-pointer"
            >
              {renderInlineMarkdown(
                label,
                githubUrl,
                branch,
                `${keyPrefix}-l-${idx}`,
                onJumpAnchor,
                depth + 1
              )}
            </button>
          );
        } else {
          const href = resolveRepoLinkUrl(rawHref, githubUrl, branch);
          if (href) {
            nodes.push(
              <a
                key={`${keyPrefix}-l-${idx}`}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--text-primary)] underline decoration-[var(--border-strong)] underline-offset-4 hover:decoration-[var(--text-primary)] transition-colors"
              >
                {renderInlineMarkdown(
                  label,
                  githubUrl,
                  branch,
                  `${keyPrefix}-lbl-${idx}`,
                  onJumpAnchor,
                  depth + 1
                )}
              </a>
            );
          } else {
            nodes.push(label);
          }
        }
      } else {
        nodes.push(token);
      }
    } else {
      nodes.push(
        <a
          key={`${keyPrefix}-u-${idx}`}
          href={token}
          target="_blank"
          rel="noopener noreferrer"
          className="font-mono-code text-[0.9em] text-[var(--text-primary)] underline decoration-[var(--border-strong)] underline-offset-4 hover:decoration-[var(--text-primary)] transition-colors break-all"
        >
          {token.replace(/^https?:\/\//, '')}
        </a>
      );
    }

    lastIndex = match.index + token.length;
    idx += 1;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }
  return nodes;
}

const InteractiveCodeBlock: React.FC<{
  lang: string;
  code: string;
  isTree: boolean;
}> = ({ lang, code, isTree }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="my-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/45 overflow-hidden">
      <div className="flex items-center justify-between gap-3 px-3.5 py-2 border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/65">
        <div className="flex items-center gap-2 font-mono-code text-[10.5px] uppercase tracking-[0.12em] text-[var(--text-muted)]">
          {isTree && <FolderTree className="w-3.5 h-3.5" aria-hidden="true" />}
          <span>{isTree ? 'Repository Structure' : lang || 'code'}</span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-[5px] px-2 py-0.5 font-mono-code text-[10.5px] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)] transition-colors cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-3 h-3 text-[var(--text-primary)]" aria-hidden="true" />
              <span className="text-[var(--text-primary)]">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" aria-hidden="true" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto px-4 py-3.5 font-mono-code text-[12px] leading-[1.65] text-[var(--text-primary)]">
        <code>{code}</code>
      </pre>
    </div>
  );
};

const InteractiveChecklistBlock: React.FC<{
  items: Array<{ checked: boolean; text: string }>;
  githubUrl: string;
  branch: string;
  keyPrefix: string;
  onJumpAnchor: (anchor: string) => void;
}> = ({ items, githubUrl, branch, keyPrefix, onJumpAnchor }) => {
  const [filter, setFilter] = useState<'all' | 'done' | 'open'>('all');
  const completed = items.filter((i) => i.checked).length;
  const pct = items.length > 0 ? Math.round((completed / items.length) * 100) : 0;

  const visibleItems = items.filter((item) => {
    if (filter === 'done') return item.checked;
    if (filter === 'open') return !item.checked;
    return true;
  });

  return (
    <div className="my-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/40">
        <div className="flex items-center gap-3">
          <ListChecks className="w-4 h-4 text-[var(--text-muted)]" aria-hidden="true" />
          <div className="space-y-1">
            <div className="flex items-baseline gap-2 font-mono-code text-[11px] tabular-nums">
              <span className="font-medium text-[var(--text-primary)]">
                {completed} / {items.length} shipped
              </span>
              <span className="text-[var(--text-faint)]">({pct}%)</span>
            </div>
            <div className="h-[3px] w-40 rounded-full bg-[var(--bg-secondary)] overflow-hidden">
              <div
                className="h-full bg-[var(--text-primary)] transition-all duration-500"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 font-mono-code text-[11px]">
          {(['all', 'done', 'open'] as const).map((tab) => {
            const active = filter === tab;
            const label = tab === 'all' ? 'All' : tab === 'done' ? 'Completed' : 'Planned';
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`pb-0.5 cursor-pointer transition-colors ${
                  active
                    ? 'text-[var(--text-primary)] underline underline-offset-4'
                    : 'text-[var(--text-faint)] hover:text-[var(--text-secondary)]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <ul className="divide-y divide-[var(--border-subtle)]/70">
        {visibleItems.map((item, idx) => (
          <li
            key={`${keyPrefix}-chk-${idx}`}
            className="flex items-start gap-3 px-4 py-2.5 text-[14px] leading-[1.6]"
          >
            <span
              className={`mt-1 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border ${
                item.checked
                  ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--bg-canvas)]'
                  : 'border-[var(--border-strong)] text-transparent'
              }`}
              aria-hidden="true"
            >
              <Check className="w-2.5 h-2.5" strokeWidth={2.5} />
            </span>
            <span className={item.checked ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)]'}>
              {renderInlineMarkdown(
                item.text,
                githubUrl,
                branch,
                `${keyPrefix}-chk-${idx}`,
                onJumpAnchor
              )}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};

const InteractiveTableBlock: React.FC<{
  headers: string[];
  rows: string[][];
  githubUrl: string;
  branch: string;
  keyPrefix: string;
  onJumpAnchor: (anchor: string) => void;
}> = ({ headers, rows, githubUrl, branch, keyPrefix, onJumpAnchor }) => {
  const [query, setQuery] = useState('');
  const searchable = rows.length >= 6;

  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((row) => row.some((cell) => cell.toLowerCase().includes(q)));
  }, [query, rows]);

  return (
    <div className="my-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
      {searchable && (
        <div className="flex items-center justify-between gap-2 px-3.5 py-2 border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/35">
          <div className="flex flex-1 items-center gap-2">
            <Search className="w-3.5 h-3.5 text-[var(--text-faint)] shrink-0" aria-hidden="true" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Filter ${rows.length} rows…`}
              className="w-full bg-transparent font-mono-code text-[11.5px] text-[var(--text-primary)] placeholder:text-[var(--text-faint)] focus:outline-none"
            />
          </div>
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear table filter"
              className="text-[var(--text-faint)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-[13.5px]">
          <thead>
            <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/45">
              {headers.map((header, hi) => (
                <th
                  key={`${keyPrefix}-th-${hi}`}
                  className="px-3.5 py-2.5 font-mono-code text-[10.5px] font-medium uppercase tracking-[0.1em] text-[var(--text-muted)] whitespace-nowrap"
                >
                  {renderInlineMarkdown(
                    header,
                    githubUrl,
                    branch,
                    `${keyPrefix}-th-${hi}`,
                    onJumpAnchor
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]/75">
            {filteredRows.map((row, ri) => (
              <tr
                key={`${keyPrefix}-tr-${ri}`}
                className="transition-colors hover:bg-[var(--bg-secondary)]/30"
              >
                {headers.map((_, ci) => (
                  <td
                    key={`${keyPrefix}-td-${ri}-${ci}`}
                    className={`px-3.5 py-2.5 align-top leading-[1.55] ${
                      ci === 0
                        ? 'font-medium text-[var(--text-primary)]'
                        : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {renderInlineMarkdown(
                      row[ci] ?? '',
                      githubUrl,
                      branch,
                      `${keyPrefix}-td-${ri}-${ci}`,
                      onJumpAnchor
                    )}
                  </td>
                ))}
              </tr>
            ))}
            {filteredRows.length === 0 && (
              <tr>
                <td
                  colSpan={Math.max(1, headers.length)}
                  className="px-3.5 py-4 text-center font-mono-code text-[11.5px] text-[var(--text-faint)]"
                >
                  No rows match “{query}”
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const InteractiveDetailsBlock: React.FC<{
  summary: string;
  blocks: ReadmeBlock[];
  githubUrl: string;
  branch: string;
  theme: 'dark' | 'light';
  keyPrefix: string;
  onJumpAnchor: (anchor: string) => void;
}> = ({ summary, blocks, githubUrl, branch, theme, keyPrefix, onJumpAnchor }) => {
  const containsVisual = blocks.some(
    (b) => b.type === 'figure' || b.type === 'picture' || b.type === 'tour-gallery'
  );
  // Auto-open visual walkthrough accordions (e.g. Airlytics walkthrough GIF) so README animations appear immediately
  const [isOpen, setIsOpen] = useState(containsVisual);

  return (
    <div className="my-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-[var(--bg-secondary)]/55 cursor-pointer"
      >
        <span className="text-[13.5px] font-medium text-[var(--text-primary)]">
          {renderInlineMarkdown(summary, githubUrl, branch, `${keyPrefix}-sum`, onJumpAnchor)}
        </span>
        <ChevronDown
          className={`w-4 h-4 shrink-0 text-[var(--text-muted)] transition-transform duration-300 ${
            isOpen ? 'rotate-180 text-[var(--text-primary)]' : 'rotate-0'
          }`}
          aria-hidden="true"
        />
      </button>

      <div className="ak-accordion" data-open={isOpen ? 'true' : 'false'}>
        <div className="ak-accordion-inner">
          <div className="border-t border-[var(--border-subtle)] px-4 py-3.5 space-y-3">
            {blocks.map((subBlock, idx) => (
              <ReadmeBlockRenderer
                key={`${keyPrefix}-det-${idx}`}
                block={subBlock}
                githubUrl={githubUrl}
                branch={branch}
                theme={theme}
                keyPrefix={`${keyPrefix}-det-${idx}`}
                onJumpAnchor={onJumpAnchor}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const ReadmeBlockRenderer: React.FC<{
  block: ReadmeBlock;
  githubUrl: string;
  branch: string;
  theme: 'dark' | 'light';
  keyPrefix: string;
  onJumpAnchor: (anchor: string) => void;
}> = ({ block, githubUrl, branch, theme, keyPrefix, onJumpAnchor }) => {
  switch (block.type) {
    case 'subheading':
      return block.level === 3 ? (
        <h3
          id={`sub-${block.id}`}
          className="pt-5 pb-1 text-[17px] sm:text-[18px] font-medium tracking-[-0.015em] text-[var(--text-primary)] scroll-mt-24"
        >
          {renderInlineMarkdown(block.text, githubUrl, branch, keyPrefix, onJumpAnchor)}
        </h3>
      ) : (
        <h4
          id={`sub-${block.id}`}
          className="pt-3 text-[15px] font-medium text-[var(--text-primary)] scroll-mt-24"
        >
          {renderInlineMarkdown(block.text, githubUrl, branch, keyPrefix, onJumpAnchor)}
        </h4>
      );

    case 'paragraph':
      return (
        <p className="text-[15px] sm:text-[15.5px] leading-[1.78] text-[var(--text-secondary)]">
          {renderInlineMarkdown(block.text, githubUrl, branch, keyPrefix, onJumpAnchor)}
        </p>
      );

    case 'picture':
      return (
        <ReadmeVisualStage
          theme={theme}
          variant="single"
          slides={[
            {
              id: `${keyPrefix}-pic`,
              lightSrc: block.media.lightSrc,
              darkSrc: block.media.darkSrc,
              alt: block.media.alt,
              title: block.media.insight?.headline || block.media.alt,
              description: block.media.caption,
              insight: block.media.insight,
            },
          ]}
        />
      );

    case 'figure':
      return (
        <ReadmeVisualStage
          theme={theme}
          variant="single"
          slides={[
            {
              id: `${keyPrefix}-fig`,
              lightSrc: block.src,
              alt: block.alt,
              title: block.insight?.headline || block.alt,
              description: block.caption,
              insight: block.insight,
            },
          ]}
        />
      );

    case 'tour-gallery':
      return (
        <ReadmeVisualStage
          theme={theme}
          variant="gallery"
          slides={mapTourCardsToSlides(block.cards)}
        />
      );

    case 'mermaid':
      return <MermaidFlowDiagram graph={block.graph} />;

    case 'code':
      return <InteractiveCodeBlock lang={block.lang} code={block.code} isTree={block.isTree} />;

    case 'checklist':
      return (
        <InteractiveChecklistBlock
          items={block.items}
          githubUrl={githubUrl}
          branch={branch}
          keyPrefix={keyPrefix}
          onJumpAnchor={onJumpAnchor}
        />
      );

    case 'list': {
      const ListTag = block.ordered ? 'ol' : 'ul';
      return (
        <ListTag className="space-y-2.5 pl-1">
          {block.items.map((item, idx) => (
            <li
              key={`${keyPrefix}-li-${idx}`}
              className="flex items-start gap-3 text-[15px] leading-[1.72] text-[var(--text-secondary)]"
            >
              <span
                className="font-mono-code text-[11px] tabular-nums text-[var(--text-faint)] mt-1.5 shrink-0 select-none"
                aria-hidden="true"
              >
                {block.ordered ? `${String(idx + 1).padStart(2, '0')}.` : '—'}
              </span>
              <span className="min-w-0">
                {renderInlineMarkdown(item, githubUrl, branch, `${keyPrefix}-li-${idx}`, onJumpAnchor)}
              </span>
            </li>
          ))}
        </ListTag>
      );
    }

    case 'callout':
      return (
        <div className="my-4 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-secondary)]/55 px-4 sm:px-5 py-3.5 space-y-1.5">
          <p className="font-mono-code text-[10px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
            {block.kind}
          </p>
          {block.lines.map((line, li) => (
            <p
              key={`${keyPrefix}-cal-${li}`}
              className="text-[14px] leading-[1.68] text-[var(--text-primary)]"
            >
              {renderInlineMarkdown(line, githubUrl, branch, `${keyPrefix}-cal-${li}`, onJumpAnchor)}
            </p>
          ))}
        </div>
      );

    case 'quote':
      return (
        <blockquote className="my-5 border-t border-b border-[var(--border-subtle)] py-4 px-2 font-serif-editorial italic text-[19px] sm:text-[21px] leading-[1.55] text-[var(--text-primary)] text-center">
          {block.lines.map((line, li) => (
            <p key={`${keyPrefix}-q-${li}`}>
              {renderInlineMarkdown(line, githubUrl, branch, `${keyPrefix}-q-${li}`, onJumpAnchor)}
            </p>
          ))}
        </blockquote>
      );

    case 'table':
      return (
        <InteractiveTableBlock
          headers={block.headers}
          rows={block.rows}
          githubUrl={githubUrl}
          branch={branch}
          keyPrefix={keyPrefix}
          onJumpAnchor={onJumpAnchor}
        />
      );

    case 'details':
      return (
        <InteractiveDetailsBlock
          summary={block.summary}
          blocks={block.blocks}
          githubUrl={githubUrl}
          branch={branch}
          theme={theme}
          keyPrefix={keyPrefix}
          onJumpAnchor={onJumpAnchor}
        />
      );

    case 'divider':
      return <hr className="my-6 border-0 border-t border-[var(--border-subtle)]" />;
  }
};

export const ProjectBlogPage: React.FC<ProjectBlogPageProps> = ({
  project,
  liveRepo,
  nextProject,
  theme,
  onToggleTheme,
  onBack,
  onOpenProject,
}) => {
  const [readProgress, setReadProgress] = useState(0);
  const [focusMode, setFocusMode] = useState<ChapterFocusMode>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [tocOpen, setTocOpen] = useState(false);
  const [activeChapterId, setActiveChapterId] = useState<string>('');

  const repoUrl = liveRepo?.htmlUrl || project.githubUrl;
  const liveSite = liveRepo?.homepage || project.liveUrl;
  const language = liveRepo?.language || project.primaryLanguage;
  const stars = liveRepo?.stars ?? project.stars;
  const forks = liveRepo?.forks ?? project.forks;
  const pushedAt = liveRepo?.pushedAt || project.pushedAt;
  const bundled = BUNDLED_README_SNAPSHOTS[project.slug];
  const branch = liveRepo?.defaultBranch || bundled?.defaultBranch || 'main';
  const rawReadme =
    liveRepo?.readme && liveRepo.readme.trim().length > 0
      ? liveRepo.readme
      : bundled?.readme || '';

  const langs =
    liveRepo && liveRepo.languages.length > 0
      ? liveRepo.languages
      : project.fallbackLanguages;

  const parsedDoc: ParsedReadmeDocument = useMemo(
    () => parseReadmeDocument(rawReadme, repoUrl, branch),
    [rawReadme, repoUrl, branch]
  );

  // Pick one chapter where ProjectDiagram embeds seamlessly as an interactive system explorer
  const diagramAnchorChapterId = useMemo(() => {
    const preferred = parsedDoc.chapters.find((c) => {
      const t = c.title.toLowerCase();
      if (project.slug === 'nanded-health') return t.includes('map') || t.includes('data');
      return t.includes('architecture') || t.includes('explore') || t.includes('application areas');
    });
    return preferred?.id || parsedDoc.chapters[0]?.id || '';
  }, [parsedDoc.chapters, project.slug]);

  const filteredChapters: ReadmeChapter[] = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return parsedDoc.chapters.filter((ch) => {
      if (focusMode === 'visuals') {
        if (ch.category !== 'visuals' && ch.category !== 'architecture' && !ch.hasInteractiveDiagram) {
          return false;
        }
      } else if (focusMode === 'specs') {
        if (ch.category !== 'usage' && ch.category !== 'architecture' && ch.category !== 'reference') {
          return false;
        }
      }

      if (!q) return true;
      if (ch.title.toLowerCase().includes(q)) return true;
      return ch.blocks.some((b) => {
        if (b.type === 'paragraph') return b.text.toLowerCase().includes(q);
        if (b.type === 'subheading') return b.text.toLowerCase().includes(q);
        if (b.type === 'list') return b.items.some((i) => i.toLowerCase().includes(q));
        if (b.type === 'checklist') return b.items.some((i) => i.text.toLowerCase().includes(q));
        if (b.type === 'code') return b.code.toLowerCase().includes(q);
        if (b.type === 'table') {
          return (
            b.headers.some((h) => h.toLowerCase().includes(q)) ||
            b.rows.some((r) => r.some((c) => c.toLowerCase().includes(q)))
          );
        }
        return false;
      });
    });
  }, [focusMode, parsedDoc.chapters, searchQuery]);

  // Reset filters & scroll cleanly only when switching projects (not when liveRepo refreshes)
  useEffect(() => {
    setFocusMode('all');
    setSearchQuery('');
    setTocOpen(false);
    setActiveChapterId(parsedDoc.chapters[0]?.id || '');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project.slug]);

  // Scroll progress tracking + chapter scroll-spy via rAF
  useEffect(() => {
    let rafId = 0;
    const updateScroll = () => {
      rafId = 0;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
      setReadProgress(pct);

      const triggerY = window.scrollY + 140;
      let current = filteredChapters[0]?.id || '';
      for (const ch of filteredChapters) {
        const el = document.getElementById(ch.id);
        if (el && el.offsetTop <= triggerY) {
          current = ch.id;
        }
      }
      if (current) setActiveChapterId(current);
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateScroll);
    };

    updateScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, [filteredChapters]);

  const jumpToChapter = useCallback(
    (rawAnchor: string) => {
      const normalized = slugifyAnchor(rawAnchor);
      const matchedChapter = parsedDoc.chapters.find(
        (c) => c.id === rawAnchor || c.slugAnchor === normalized || c.slugAnchor.includes(normalized)
      );
      if (matchedChapter) {
        // Ensure chapter is visible if currently filtered out
        setFocusMode('all');
        setSearchQuery('');
        setTocOpen(false);
        window.requestAnimationFrame(() => {
          document.getElementById(matchedChapter.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
        return;
      }
      const subEl = document.getElementById(`sub-${normalized}`);
      if (subEl) {
        setTocOpen(false);
        subEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    },
    [parsedDoc.chapters]
  );

  const activeChapterObj = parsedDoc.chapters.find((c) => c.id === activeChapterId) ?? parsedDoc.chapters[0];
  const heroSubtitle = project.nativeTitle || parsedDoc.subtitle;
  const heroLead =
    liveRepo?.description && liveRepo.description.trim().length > 20
      ? liveRepo.description
      : project.summary;

  return (
    <div className="ak-page-enter relative min-h-screen overflow-x-clip bg-[var(--bg-canvas)] text-[var(--text-primary)] selection:bg-[var(--accent)] selection:text-[var(--accent-ink)]">
      <FrameGutters />

      {/* Top Reading HUD */}
      <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-header)] backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[48rem] items-center justify-between gap-2 px-4 sm:px-6">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[7px] px-2 text-[13px] font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)] shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back</span>
          </button>

          {/* Interactive Chapter Selector Switcher */}
          {parsedDoc.chapters.length > 0 && (
            <div className="relative min-w-0">
              <button
                type="button"
                aria-expanded={tocOpen}
                onClick={() => setTocOpen((prev) => !prev)}
                className="inline-flex max-w-[190px] sm:max-w-[300px] items-center gap-1.5 rounded-[7px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 font-mono-code text-[11px] text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
              >
                <span className="text-[var(--text-faint)] tabular-nums shrink-0">
                  {activeChapterObj?.index || '01'}
                </span>
                <span className="truncate">{activeChapterObj?.title || project.title}</span>
                <ChevronDown
                  className={`w-3 h-3 shrink-0 text-[var(--text-muted)] transition-transform duration-200 ${
                    tocOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {tocOpen && (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setTocOpen(false)}
                    aria-hidden="true"
                  />
                  <nav
                    aria-label="Chapter jump menu"
                    className="ak-modal-panel absolute left-1/2 -translate-x-1/2 top-full mt-2 z-40 w-[300px] sm:w-[340px] max-h-[64vh] overflow-y-auto rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-2 shadow-xl"
                  >
                    <p className="px-2.5 py-1.5 font-mono-code text-[10px] uppercase tracking-[0.14em] text-[var(--text-faint)]">
                      Jump to chapter ({parsedDoc.chapters.length})
                    </p>
                    <ul className="space-y-0.5">
                      {parsedDoc.chapters.map((ch) => {
                        const isCur = ch.id === activeChapterId;
                        return (
                          <li key={ch.id}>
                            <button
                              type="button"
                              onClick={() => jumpToChapter(ch.id)}
                              className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-[12.5px] transition-colors cursor-pointer ${
                                isCur
                                  ? 'bg-[var(--bg-secondary)] font-medium text-[var(--text-primary)]'
                                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]/55 hover:text-[var(--text-primary)]'
                              }`}
                            >
                              <span className="flex items-baseline gap-2 min-w-0">
                                <span className="font-mono-code text-[10.5px] tabular-nums text-[var(--text-faint)] shrink-0">
                                  {ch.index}
                                </span>
                                <span className="truncate">{ch.title}</span>
                              </span>
                              <span className="font-mono-code text-[10px] tabular-nums text-[var(--text-faint)] shrink-0">
                                {ch.visualCount > 0 ? `${ch.visualCount} fig` : `${ch.readingMinutes}m`}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </nav>
                </>
              )}
            </div>
          )}

          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden sm:inline font-mono-code text-[10.5px] tabular-nums text-[var(--text-faint)]">
              {Math.round(readProgress * 100)}%
            </span>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="aden-chip h-8 w-8 cursor-pointer"
            >
              {theme === 'dark' ? (
                <Sun className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Moon className="w-3.5 h-3.5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Hairline Scroll Progress Track */}
        <div className="h-[1.5px] w-full bg-transparent">
          <div
            className="h-full bg-[var(--text-primary)] origin-left transition-transform duration-100"
            style={{ transform: `scaleX(${readProgress})` }}
          />
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-[48rem] px-5 sm:px-6 pt-10 pb-20">
        <article>
          {/* ===============================================================
              EDITORIAL MASTHEAD
             =============================================================== */}
          <header className="space-y-4 pb-8 border-b border-[var(--border-subtle)]">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono-code text-[11px] uppercase tracking-[0.14em] text-[var(--text-faint)] tabular-nums">
              <span>Case Essay {project.index}</span>
              <span aria-hidden="true">·</span>
              <span>{project.year}</span>
              <span aria-hidden="true">·</span>
              <span>{parsedDoc.totalMinutes} min interactive read</span>
              {parsedDoc.totalVisuals > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{parsedDoc.totalVisuals} animated visuals</span>
                </>
              )}
            </div>

            <div className="space-y-1.5">
              <h1 className="font-sans text-[30px] sm:text-[42px] font-normal leading-[1.08] tracking-[-0.032em] text-[var(--text-primary)]">
                {project.title}
              </h1>
              {heroSubtitle && (
                <p className="font-serif-editorial text-[20px] sm:text-[23px] leading-snug text-[var(--text-muted)]">
                  {heroSubtitle}
                </p>
              )}
            </div>

            <p className="max-w-[60ch] text-[15.5px] sm:text-[16.5px] leading-[1.68] text-[var(--text-secondary)]">
              {heroLead}
            </p>

            {/* Repo Metrics & External Actions */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 font-mono-code text-[11.5px] tabular-nums text-[var(--text-muted)]">
                <span className="text-[var(--text-primary)] font-medium">{language}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <Star className="w-3 h-3" aria-hidden="true" />
                  {stars}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <GitFork className="w-3 h-3" aria-hidden="true" />
                  {forks}
                </span>
                {pushedAt && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>Updated {formatRepoDate(pushedAt)}</span>
                  </>
                )}
              </div>

              <div className="flex items-center gap-4">
                {liveSite && (
                  <a
                    href={liveSite}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--text-primary)] underline decoration-[var(--border-strong)] underline-offset-4 hover:decoration-[var(--text-primary)]"
                  >
                    <span>Live site</span>
                    <ArrowUpRight
                      className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </a>
                )}
                <a
                  href={repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-mono-code text-[11.5px] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
                >
                  <Github className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Repository</span>
                </a>
              </div>
            </div>

            {/* Subtle Language Proportion Line */}
            {langs.length > 0 && (
              <div className="pt-1 space-y-1.5">
                <div className="flex h-[2.5px] max-w-md overflow-hidden rounded-full bg-[var(--bg-secondary)] gap-[2px]">
                  {langs.map((l, idx) => (
                    <span
                      key={l.name}
                      style={{
                        width: `${l.percent}%`,
                        opacity: Math.max(0.22, 1 - idx * 0.24),
                      }}
                      className="h-full bg-[var(--text-primary)]"
                    />
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono-code text-[10.5px] text-[var(--text-faint)] tabular-nums">
                  {langs.map((l) => (
                    <span key={l.name}>
                      {l.name} {l.percent}%
                    </span>
                  ))}
                </div>
              </div>
            )}
          </header>

          {/* Adaptive Lead Hero Media from README (e.g. Airlytics hero-light.svg / hero-dark.svg) */}
          {parsedDoc.leadHeroMedia && (
            <div className="pt-4">
              <ReadmeVisualStage
                theme={theme}
                variant="hero"
                slides={[
                  {
                    id: `${project.slug}-hero-media`,
                    lightSrc: parsedDoc.leadHeroMedia.lightSrc,
                    darkSrc: parsedDoc.leadHeroMedia.darkSrc,
                    alt: parsedDoc.leadHeroMedia.alt,
                    title: parsedDoc.leadHeroMedia.insight?.headline || `${project.title} Identity`,
                    description: parsedDoc.leadHeroMedia.caption,
                    insight: parsedDoc.leadHeroMedia.insight,
                  },
                ]}
              />
            </div>
          )}

          {/* Opening README Intro Blocks (e.g. Important notices, concise project pitch) */}
          {parsedDoc.introBlocks.length > 0 && (
            <section className="py-6 space-y-4 border-b border-[var(--border-subtle)]">
              {parsedDoc.introBlocks.map((block, idx) => (
                <ReadmeBlockRenderer
                  key={`intro-${idx}`}
                  block={block}
                  githubUrl={repoUrl}
                  branch={branch}
                  theme={theme}
                  keyPrefix={`intro-${idx}`}
                  onJumpAnchor={jumpToChapter}
                />
              ))}
            </section>
          )}

          {/* Interactive Essay Lens & Chapter Search Bar */}
          {parsedDoc.chapters.length > 0 && (
            <div className="py-5 border-b border-[var(--border-subtle)] space-y-3.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-4 font-mono-code text-[11.5px]">
                  {(
                    [
                      { id: 'all', label: `Full Essay (${parsedDoc.chapters.length})`, icon: FileText },
                      { id: 'visuals', label: 'Visuals & Flow', icon: Sparkles },
                      { id: 'specs', label: 'Architecture & Setup', icon: Layers },
                    ] as const
                  ).map((mode) => {
                    const Icon = mode.icon;
                    const active = focusMode === mode.id;
                    return (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => setFocusMode(mode.id)}
                        aria-pressed={active}
                        className={`inline-flex items-center gap-1.5 pb-0.5 transition-colors cursor-pointer ${
                          active
                            ? 'text-[var(--text-primary)] underline underline-offset-4 font-medium'
                            : 'text-[var(--text-faint)] hover:text-[var(--text-secondary)]'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{mode.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Live Search Within README Essay */}
                <div className="flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 sm:w-60 focus-within:border-[var(--border-strong)]">
                  <Search className="w-3.5 h-3.5 text-[var(--text-faint)] shrink-0" aria-hidden="true" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Find inside essay…"
                    aria-label="Filter sections within project write-up"
                    className="w-full bg-transparent font-mono-code text-[11.5px] text-[var(--text-primary)] placeholder:text-[var(--text-faint)] focus:outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear filter"
                      className="text-[var(--text-faint)] hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>

              {/* Compact Clickable Chapter Index Strip */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono-code text-[11px] text-[var(--text-muted)]">
                {filteredChapters.map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => jumpToChapter(ch.id)}
                    className={`inline-flex items-baseline gap-1 hover:text-[var(--text-primary)] transition-colors cursor-pointer ${
                      ch.id === activeChapterId ? 'text-[var(--text-primary)] underline underline-offset-4' : ''
                    }`}
                  >
                    <span className="text-[var(--text-faint)] tabular-nums">{ch.index}</span>
                    <span>{ch.title}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ===============================================================
              UNIFIED README CHAPTERS + ANIMATED VISUALS & DIAGRAMS
             =============================================================== */}
          <div className="divide-y divide-[var(--border-subtle)]">
            {filteredChapters.map((chapter) => {
              const showInteractiveSystemDiagram = chapter.id === diagramAnchorChapterId;
              return (
                <section
                  key={chapter.id}
                  id={chapter.id}
                  className="py-9 space-y-5 scroll-mt-16"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex items-baseline gap-3 min-w-0">
                      <span className="font-mono-code text-[11px] tabular-nums text-[var(--text-faint)] shrink-0">
                        {chapter.index}
                      </span>
                      <h2 className="text-[21px] sm:text-[24px] font-normal tracking-[-0.024em] text-[var(--text-primary)]">
                        {chapter.title}
                      </h2>
                    </div>
                    <span className="font-mono-code text-[10.5px] tabular-nums text-[var(--text-faint)]">
                      {chapter.visualCount > 0
                        ? `${chapter.visualCount} interactive visual${chapter.visualCount > 1 ? 's' : ''}`
                        : `${chapter.readingMinutes} min`}
                    </span>
                  </div>

                  {/* Seamless README Blocks (Visual Tours, Annotated Figures, Mermaid Flow, Tables, Checklists, Code) */}
                  <div className="space-y-4">
                    {chapter.blocks.map((block, bIdx) => (
                      <ReadmeBlockRenderer
                        key={`${chapter.id}-b-${bIdx}`}
                        block={block}
                        githubUrl={repoUrl}
                        branch={branch}
                        theme={theme}
                        keyPrefix={`${chapter.id}-b-${bIdx}`}
                        onJumpAnchor={jumpToChapter}
                      />
                    ))}
                  </div>

                  {/* Interactive System Blueprint Companion Embedded in Architecture / Map Chapter */}
                  {showInteractiveSystemDiagram && (
                    <div className="pt-2">
                      <ProjectDiagram
                        slug={project.slug}
                        caption={project.figureCaption}
                      />
                    </div>
                  )}
                </section>
              );
            })}

            {filteredChapters.length === 0 && (
              <div className="py-14 text-center space-y-3">
                <p className="text-[14.5px] text-[var(--text-secondary)]">
                  No chapters matched the active filter.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setFocusMode('all');
                    setSearchQuery('');
                  }}
                  className="font-mono-code text-[12px] text-[var(--text-primary)] underline underline-offset-4 cursor-pointer"
                >
                  Reset to full essay
                </button>
              </div>
            )}
          </div>
        </article>

        {/* Bottom Navigation & Continue Reading Next Project */}
        <footer className="mt-10 pt-8 border-t border-[var(--border-subtle)] space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex cursor-pointer items-center gap-1.5 text-[13.5px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>All selected projects</span>
            </button>

            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex cursor-pointer items-center gap-1.5 font-mono-code text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
            >
              <ArrowUp className="w-3 h-3" aria-hidden="true" />
              <span>Back to top</span>
            </button>
          </div>

          {nextProject && (
            <button
              type="button"
              onClick={() => onOpenProject(nextProject.slug)}
              className="group flex w-full cursor-pointer items-center justify-between gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-4 text-left transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-secondary)]/55"
            >
              <div className="space-y-0.5 min-w-0">
                <p className="font-mono-code text-[10px] uppercase tracking-[0.14em] text-[var(--text-faint)]">
                  Continue Reading · {nextProject.index}
                </p>
                <p className="text-[16px] font-medium text-[var(--text-primary)] group-hover:underline underline-offset-4 truncate">
                  {nextProject.title}
                </p>
                <p className="text-[13px] text-[var(--text-muted)] truncate">
                  {nextProject.tagline}
                </p>
              </div>
              <ArrowRight
                className="w-4 h-4 shrink-0 text-[var(--text-muted)] transition-transform duration-200 group-hover:translate-x-1 group-hover:text-[var(--text-primary)]"
                aria-hidden="true"
              />
            </button>
          )}
        </footer>
      </main>
    </div>
  );
};
