import React, { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  FolderTree,
  Github,
  Moon,
  Sun,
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

const CodeBlockView: React.FC<{
  lang: string;
  code: string;
  isTree: boolean;
}> = memo(({ lang, code, isTree }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="my-4 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/40 overflow-hidden">
      <div className="flex items-center justify-between gap-3 px-3.5 py-2 border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/60">
        <div className="flex items-center gap-2 font-mono-code text-[11px] text-[var(--text-muted)]">
          {isTree && <FolderTree className="w-3.5 h-3.5" aria-hidden="true" />}
          <span>{isTree ? 'Structure' : lang || 'code'}</span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-[5px] px-2 py-1 font-sans text-[11px] font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)] transition-colors cursor-pointer touch-manipulation"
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
      <pre className="overflow-x-auto px-3.5 sm:px-4 py-3 font-mono-code text-[11.5px] sm:text-[12px] leading-[1.65] text-[var(--text-primary)]">
        <code>{code}</code>
      </pre>
    </div>
  );
});

CodeBlockView.displayName = 'CodeBlockView';

const TableBlockView: React.FC<{
  headers: string[];
  rows: string[][];
  githubUrl: string;
  branch: string;
  keyPrefix: string;
  onJumpAnchor: (anchor: string) => void;
}> = memo(({ headers, rows, githubUrl, branch, keyPrefix, onJumpAnchor }) => (
  <div className="my-4 w-full min-w-0 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
    <div className="w-full overflow-x-auto [-webkit-overflow-scrolling:touch]">
      <table className="w-full min-w-[440px] border-collapse text-left text-[13px] sm:text-[13.5px]">
        <thead>
          <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/45">
            {headers.map((header, hi) => (
              <th
                key={`${keyPrefix}-th-${hi}`}
                className="px-3 sm:px-3.5 py-2.5 font-sans text-[10.5px] font-medium uppercase tracking-[0.1em] text-[var(--text-muted)] whitespace-nowrap"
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
          {rows.map((row, ri) => (
            <tr key={`${keyPrefix}-tr-${ri}`}>
              {headers.map((_, ci) => (
                <td
                  key={`${keyPrefix}-td-${ri}-${ci}`}
                  className={`px-3 sm:px-3.5 py-2.5 align-top leading-[1.55] break-words ${
                    ci === 0
                      ? 'font-medium text-[var(--text-primary)] whitespace-nowrap sm:whitespace-normal'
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
        </tbody>
      </table>
    </div>
  </div>
));

TableBlockView.displayName = 'TableBlockView';

const DetailsBlockView: React.FC<{
  summary: string;
  blocks: ReadmeBlock[];
  githubUrl: string;
  branch: string;
  theme: 'dark' | 'light';
  keyPrefix: string;
  onJumpAnchor: (anchor: string) => void;
}> = memo(({ summary, blocks, githubUrl, branch, theme, keyPrefix, onJumpAnchor }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="my-4 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-[var(--bg-secondary)]/50 cursor-pointer touch-manipulation"
      >
        <span className="text-[13.5px] font-medium text-[var(--text-primary)]">
          {renderInlineMarkdown(summary, githubUrl, branch, `${keyPrefix}-sum`, onJumpAnchor)}
        </span>
        <ChevronDown
          className={`w-4 h-4 shrink-0 text-[var(--text-muted)] transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-[var(--text-primary)]' : 'rotate-0'
          }`}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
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
      )}
    </div>
  );
});

DetailsBlockView.displayName = 'DetailsBlockView';

const ReadmeBlockRenderer: React.FC<{
  block: ReadmeBlock;
  githubUrl: string;
  branch: string;
  theme: 'dark' | 'light';
  keyPrefix: string;
  onJumpAnchor: (anchor: string) => void;
}> = memo(({ block, githubUrl, branch, theme, keyPrefix, onJumpAnchor }) => {
  switch (block.type) {
    case 'subheading':
      return block.level === 3 ? (
        <h3
          id={`sub-${block.id}`}
          className="pt-4 pb-0.5 text-[17px] sm:text-[18px] font-medium tracking-[-0.015em] text-[var(--text-primary)] scroll-mt-20"
        >
          {renderInlineMarkdown(block.text, githubUrl, branch, keyPrefix, onJumpAnchor)}
        </h3>
      ) : (
        <h4
          id={`sub-${block.id}`}
          className="pt-2.5 text-[15px] font-medium text-[var(--text-primary)] scroll-mt-20"
        >
          {renderInlineMarkdown(block.text, githubUrl, branch, keyPrefix, onJumpAnchor)}
        </h4>
      );

    case 'paragraph':
      return (
        <p className="text-[15px] sm:text-[15.5px] leading-[1.76] text-[var(--text-secondary)]">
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
              title: block.media.alt,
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
              title: block.alt,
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
      return <CodeBlockView lang={block.lang} code={block.code} isTree={block.isTree} />;

    case 'checklist':
      return (
        <ul className="space-y-2 pl-1">
          {block.items.map((item, idx) => (
            <li
              key={`${keyPrefix}-chk-${idx}`}
              className="flex items-start gap-2.5 text-[14.5px] leading-[1.68]"
            >
              <span
                className="font-sans text-[11px] mt-1 shrink-0 text-[var(--text-faint)] select-none"
                aria-hidden="true"
              >
                {item.checked ? '✓' : '·'}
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
                className="font-sans text-[11px] tabular-nums text-[var(--text-faint)] mt-1.5 shrink-0 select-none"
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
        <div className="my-4 rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-secondary)]/45 px-4 sm:px-5 py-3.5 space-y-1.5">
          <p className="font-sans text-[10.5px] font-medium uppercase tracking-[0.14em] text-[var(--text-muted)]">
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
        <TableBlockView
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
        <DetailsBlockView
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
});

ReadmeBlockRenderer.displayName = 'ReadmeBlockRenderer';

const ChapterSection: React.FC<{
  chapter: ReadmeChapter;
  showDiagram: boolean;
  project: TopProject;
  repoUrl: string;
  branch: string;
  theme: 'dark' | 'light';
  onJumpAnchor: (anchor: string) => void;
}> = memo(({ chapter, showDiagram, project, repoUrl, branch, theme, onJumpAnchor }) => (
  <section
    id={chapter.id}
    data-chapter-id={chapter.id}
    className="py-8 sm:py-9 space-y-4 scroll-mt-16"
  >
    <div className="flex items-baseline gap-3 min-w-0">
      <span className="font-sans text-[11px] font-medium tabular-nums text-[var(--text-faint)] shrink-0">
        {chapter.index}
      </span>
      <h2 className="text-[20px] sm:text-[23px] font-normal tracking-[-0.024em] text-[var(--text-primary)]">
        {chapter.title}
      </h2>
    </div>

    <div className="space-y-4">
      {chapter.blocks.map((block, bIdx) => (
        <ReadmeBlockRenderer
          key={`${chapter.id}-b-${bIdx}`}
          block={block}
          githubUrl={repoUrl}
          branch={branch}
          theme={theme}
          keyPrefix={`${chapter.id}-b-${bIdx}`}
          onJumpAnchor={onJumpAnchor}
        />
      ))}
    </div>

    {showDiagram && (
      <div className="pt-2">
        <ProjectDiagram slug={project.slug} caption={project.figureCaption} />
      </div>
    )}
  </section>
));

ChapterSection.displayName = 'ChapterSection';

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
  const activeChapterRef = useRef<string>('');
  const [tocOpen, setTocOpen] = useState(false);
  const [activeChapterId, setActiveChapterId] = useState<string>('');

  const repoUrl = liveRepo?.htmlUrl || project.githubUrl;
  const liveSite = liveRepo?.homepage || project.liveUrl;
  const language = liveRepo?.language || project.primaryLanguage;
  const pushedAt = liveRepo?.pushedAt || project.pushedAt;
  const bundled = BUNDLED_README_SNAPSHOTS[project.slug];
  const branch = liveRepo?.defaultBranch || bundled?.defaultBranch || 'main';
  const rawReadme =
    liveRepo?.readme && liveRepo.readme.trim().length > 0
      ? liveRepo.readme
      : bundled?.readme || '';

  const parsedDoc: ParsedReadmeDocument = useMemo(
    () => parseReadmeDocument(rawReadme, repoUrl, branch),
    [rawReadme, repoUrl, branch]
  );

  // Pick one chapter where ProjectDiagram embeds cleanly as a system overview
  const diagramAnchorChapterId = useMemo(() => {
    const preferred = parsedDoc.chapters.find((c) => {
      const t = c.title.toLowerCase();
      if (project.slug === 'nanded-health') return t.includes('map') || t.includes('data');
      return t.includes('architecture') || t.includes('application areas');
    });
    return preferred?.id || parsedDoc.chapters[0]?.id || '';
  }, [parsedDoc.chapters, project.slug]);

  // Reset scroll cleanly BEFORE first paint when opening or switching projects
  useLayoutEffect(() => {
    setTocOpen(false);
    const firstId = parsedDoc.chapters[0]?.id || '';
    activeChapterRef.current = firstId;
    setActiveChapterId(firstId);
    if (progressBarRef.current) {
      progressBarRef.current.style.transform = 'scaleX(0)';
    }
    window.scrollTo(0, 0);
  }, [project.slug, parsedDoc.chapters]);

  // Escape closes TOC dropdown first, otherwise navigates back cleanly
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (tocOpen) {
          setTocOpen(false);
        } else {
          onBack();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onBack, tocOpen]);

  // Zero-rerender GPU progress bar driven by rAF + ref (never calls setState during scroll)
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
  }, []);

  // Layout-free IntersectionObserver for active chapter indicator
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined' || parsedDoc.chapters.length === 0) return;
    const sections = parsedDoc.chapters
      .map((ch) => document.getElementById(ch.id))
      .filter((el): el is HTMLElement => el !== null);
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('data-chapter-id') || entry.target.id;
            if (id && id !== activeChapterRef.current) {
              activeChapterRef.current = id;
              setActiveChapterId(id);
            }
          }
        }
      },
      { rootMargin: '-18% 0px -70% 0px', threshold: 0 }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, [parsedDoc.chapters]);

  const jumpToChapter = useCallback(
    (rawAnchor: string) => {
      const normalized = slugifyAnchor(rawAnchor);
      const matchedChapter = parsedDoc.chapters.find(
        (c) => c.id === rawAnchor || c.slugAnchor === normalized || c.slugAnchor.includes(normalized)
      );
      if (matchedChapter) {
        setTocOpen(false);
        document
          .getElementById(matchedChapter.id)
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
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

  const activeChapterObj =
    parsedDoc.chapters.find((c) => c.id === activeChapterId) ?? parsedDoc.chapters[0];
  const heroSubtitle = project.nativeTitle || parsedDoc.subtitle;
  const heroLead =
    liveRepo?.description && liveRepo.description.trim().length > 20
      ? liveRepo.description
      : project.summary;

  return (
    <div className="vd-page-enter relative min-h-screen overflow-x-clip bg-[var(--bg-canvas)] text-[var(--text-primary)] selection:bg-[var(--accent)] selection:text-[var(--accent-ink)]">
      <FrameGutters />

      {/* Fixed single-row header (viewport-locked so mobile touch scrolling never shakes) */}
      <header className="fixed top-0 inset-x-0 z-40 bg-[var(--bg-canvas)] md:bg-[var(--bg-canvas)]/92 md:backdrop-blur-md border-b border-[var(--border-subtle)]/75">
        <div className="relative mx-auto flex h-14 max-w-[48rem] items-center justify-between gap-2 px-4 sm:px-6">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[7px] px-2 -ml-2 text-[13px] font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] shrink-0 touch-manipulation"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back</span>
          </button>

          {parsedDoc.chapters.length > 0 && (
            <div className="relative min-w-0">
              <button
                type="button"
                aria-expanded={tocOpen}
                onClick={() => setTocOpen((prev) => !prev)}
                className="inline-flex h-9 max-w-[190px] sm:max-w-[300px] items-center gap-1.5 rounded-[7px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 font-sans text-[11.5px] font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer touch-manipulation"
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
                    aria-label="Jump to section"
                    className="vd-modal-panel fixed inset-x-4 top-15 z-40 mx-auto max-w-[340px] sm:absolute sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 sm:top-full sm:mt-2 sm:w-[320px] max-h-[60vh] overflow-y-auto rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-1.5 shadow-xl"
                  >
                    <ul className="space-y-0.5">
                      {parsedDoc.chapters.map((ch) => {
                        const isCur = ch.id === activeChapterId;
                        return (
                          <li key={ch.id}>
                            <button
                              type="button"
                              onClick={() => jumpToChapter(ch.id)}
                              className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-[12.5px] transition-colors cursor-pointer touch-manipulation ${
                                isCur
                                  ? 'bg-[var(--bg-secondary)] font-medium text-[var(--text-primary)]'
                                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]/55 hover:text-[var(--text-primary)]'
                              }`}
                            >
                              <span className="flex items-baseline gap-2 min-w-0">
                                <span className="font-sans text-[10.5px] tabular-nums text-[var(--text-faint)] shrink-0">
                                  {ch.index}
                                </span>
                                <span className="truncate">{ch.title}</span>
                              </span>
                              <span className="font-sans text-[10.5px] tabular-nums text-[var(--text-faint)] shrink-0">
                                {ch.readingMinutes}m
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

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="vd-chip h-9 w-9 cursor-pointer touch-manipulation shrink-0"
          >
            {theme === 'dark' ? (
              <Sun className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Moon className="w-3.5 h-3.5" aria-hidden="true" />
            )}
          </button>

          {/* GPU Scroll Progress Hairline */}
          <div
            ref={progressBarRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 -bottom-[1px] h-[2px] origin-left bg-[var(--accent)] will-change-transform"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-[48rem] px-4 sm:px-6 pt-24 sm:pt-28 pb-24">
        <article>
          {/* Editorial Masthead — Refined Archival Quality */}
          <header className="space-y-6 pb-8 border-b border-[var(--border-subtle)]">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-sans text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--text-primary)]/55 tabular-nums">
              <span className="h-2 w-2 rounded-full bg-[var(--accent)]" aria-hidden="true" />
              <span className="text-[var(--accent)]">Project {project.index}</span>
              <span aria-hidden="true">·</span>
              <span>{project.year}</span>
              <span aria-hidden="true">·</span>
              <span>{language}</span>
              <span aria-hidden="true">·</span>
              <span>{parsedDoc.totalMinutes} min read</span>
            </div>

            <div className="space-y-2.5">
              <h1 className="font-serif-editorial text-[42px] sm:text-[58px] font-normal leading-[1.0] tracking-[-0.025em] text-[var(--text-primary)] text-balance">
                {project.title}
              </h1>
              {heroSubtitle && (
                <p className="font-sans text-[16px] sm:text-[18px] font-medium leading-snug text-[var(--accent)]/85">
                  {heroSubtitle}
                </p>
              )}
            </div>

            <p className="max-w-[62ch] text-[16px] sm:text-[17.5px] leading-[1.72] text-[var(--text-secondary)]">
              {heroLead}
            </p>

            {/* Archival Metrics Ledger & Repository Actions */}
            <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div className="grid grid-cols-3 gap-5 sm:gap-8">
                {project.stats.map((st) => (
                  <div key={st.label}>
                    <p className="font-serif-editorial text-[26px] sm:text-[30px] leading-none tabular-nums text-[var(--text-primary)]">
                      {st.value}
                    </p>
                    <p className="mt-1 font-sans text-[10px] font-medium uppercase tracking-[0.12em] text-[var(--text-muted)]">
                      {st.label}
                    </p>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-4 shrink-0">
                {liveSite && (
                  <a
                    href={liveSite}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-1.5 font-sans text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--accent)] underline decoration-[var(--accent)]/50 underline-offset-4 hover:decoration-[var(--accent)]"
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
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-1.5 font-sans text-[11px] font-medium text-[var(--text-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
                >
                  <Github className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>GitHub</span>
                  {pushedAt && (
                    <span className="hidden sm:inline text-[var(--text-faint)]">
                      · {formatRepoDate(pushedAt)}
                    </span>
                  )}
                </a>
              </div>
            </div>
          </header>

          {/* Opening Project Lead (from README top section) */}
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

          {/* Clean Curated Chapters */}
          <div className="divide-y divide-[var(--border-subtle)]">
            {parsedDoc.chapters.map((chapter) => (
              <ChapterSection
                key={chapter.id}
                chapter={chapter}
                showDiagram={chapter.id === diagramAnchorChapterId}
                project={project}
                repoUrl={repoUrl}
                branch={branch}
                theme={theme}
                onJumpAnchor={jumpToChapter}
              />
            ))}
          </div>

          {/* Quiet pointer to full CLI / API / Roadmap docs on GitHub */}
          <div className="pt-4 pb-2 border-t border-[var(--border-subtle)]">
            <a
              href={repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-1.5 text-[13.5px] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
            >
              <span>Full local setup, API reference, and roadmap live in the GitHub repository</span>
              <ArrowUpRight
                className="w-3.5 h-3.5 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </a>
          </div>
        </article>

        {/* Bottom Navigation & Continue Reading Next Project */}
        <footer className="mt-8 pt-7 border-t border-[var(--border-subtle)] space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex cursor-pointer items-center gap-1.5 text-[13.5px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors touch-manipulation"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>All projects</span>
            </button>

            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex cursor-pointer items-center gap-1.5 font-sans text-[11px] font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors touch-manipulation"
            >
              <ArrowUp className="w-3 h-3" aria-hidden="true" />
              <span>Back to top</span>
            </button>
          </div>

          {nextProject && (
            <button
              type="button"
              onClick={() => onOpenProject(nextProject.slug)}
              className="group flex w-full cursor-pointer items-center justify-between gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 sm:px-5 py-4 text-left transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-secondary)]/55 touch-manipulation"
            >
              <div className="space-y-0.5 min-w-0">
                <p className="font-sans text-[10.5px] font-medium uppercase tracking-[0.14em] text-[var(--text-faint)]">
                  Next · {nextProject.index}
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
