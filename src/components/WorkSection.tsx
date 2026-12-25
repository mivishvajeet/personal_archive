import React, { useState } from 'react';
import { ArrowRight, ArrowUpRight, ChevronDown, GitFork, Github, Star } from 'lucide-react';
import {
  GithubRepoSnapshot,
  TopProject,
  TopProjectSlug,
  formatRepoDate,
} from '../data/topProjects';

interface WorkSectionProps {
  projects: TopProject[];
  liveRepos: Record<string, GithubRepoSnapshot>;
  onOpenProject: (slug: TopProjectSlug) => void;
}

export const WorkSection: React.FC<WorkSectionProps> = ({
  projects,
  liveRepos,
  onOpenProject,
}) => {
  const [expandedSlug, setExpandedSlug] = useState<TopProjectSlug | null>(null);

  /* Deliberately two clicks: one to eavesdrop on the README, another to commit to the full essay. */
  const handleRowClick = (slug: TopProjectSlug) => {
    // 1st click: unfold short info; 2nd click on the already-open project: open full blog page
    if (expandedSlug === slug) {
      onOpenProject(slug);
    } else {
      setExpandedSlug(slug);
    }
  };

  return (
    <section
      id="work"
      data-bird-perch="true"
      className="reveal-section scroll-mt-14"
      aria-labelledby="work-heading"
    >
      <div className="ak-section-heading flex items-baseline justify-between gap-3">
        <h2
          id="work-heading"
          className="text-[20px] sm:text-[22px] font-normal leading-[1.2] tracking-[-0.022em]"
        >
          Work
        </h2>
        <span className="font-mono-code text-[11px] text-[var(--text-faint)] tabular-nums">
          {projects.length} selected
        </span>
      </div>

      <div className="px-4 sm:px-6 pt-1 pb-5 sm:pb-6 space-y-4 sm:space-y-6">
        <p className="max-w-[60ch] text-[14.5px] sm:text-[15px] leading-[1.62] sm:leading-[1.65] text-[var(--text-muted)]">
          Working across{' '}
          <span className="text-[var(--text-primary)] underline decoration-dashed decoration-[var(--accent)] underline-offset-4">
            data engineering
          </span>
          , analytics, and software development—building practical pipelines, small web products, and keeping a quiet log of things worth remembering.
        </p>

        {/* Minimal open Top 4 Projects list (2-click progressive disclosure) */}
        <ul className="divide-y divide-[var(--border-subtle)]">
          {projects.map((project) => {
            const live = liveRepos[project.slug];
            const isOpen = expandedSlug === project.slug;
            const repoUrl = live?.htmlUrl || project.githubUrl;
            const language = live?.language || project.primaryLanguage;
            const pushedAt = live?.pushedAt || project.pushedAt;
            const stars = live?.stars ?? project.stars;
            const forks = live?.forks ?? project.forks;
            const shortSummary =
              live?.description && live.description.trim().length > 24
                ? live.description
                : project.summary;
            const langs =
              live && live.languages.length > 0 ? live.languages : project.fallbackLanguages;

            return (
              <li key={project.slug} className="group/row">
                <div className="flex items-center justify-between gap-2.5 sm:gap-3 py-3.5 sm:py-4">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => handleRowClick(project.slug)}
                    data-cursor={isOpen ? 'Read full story' : 'Preview project'}
                    className="flex flex-1 min-w-0 cursor-pointer items-center sm:items-baseline justify-between gap-3 sm:gap-4 text-left focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent)] rounded-[4px]"
                  >
                    <div className="flex min-w-0 flex-col sm:flex-row sm:items-baseline sm:gap-3.5">
                      <span className="hidden sm:inline font-mono-code text-[11px] tabular-nums text-[var(--text-faint)] shrink-0">
                        {project.index}
                      </span>
                      <div className="min-w-0 space-y-0.5">
                        <span className="flex flex-wrap items-baseline gap-2">
                          <span className="text-[15.5px] sm:text-[16px] font-medium tracking-[-0.015em] text-[var(--text-primary)] group-hover/row:underline underline-offset-4">
                            {project.title}
                          </span>
                          {project.nativeTitle && (
                            <span className="text-[12.5px] text-[var(--text-faint)]">
                              {project.nativeTitle}
                            </span>
                          )}
                        </span>
                        <span className="block text-[13px] leading-[1.45] text-[var(--text-muted)] line-clamp-2 sm:truncate">
                          {project.tagline}
                        </span>
                      </div>
                    </div>

                    <span className="inline-flex shrink-0 items-center gap-2 font-mono-code text-[11px] text-[var(--text-faint)] tabular-nums">
                      <span className="hidden sm:inline">{language}</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 text-[var(--text-muted)] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                          isOpen ? 'rotate-180 text-[var(--text-primary)]' : 'rotate-0'
                        }`}
                        aria-hidden="true"
                      />
                    </span>
                  </button>

                  <a
                    href={repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open ${project.title} on GitHub`}
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] text-[var(--text-faint)] transition-colors hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]"
                  >
                    <Github className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>

                {/* Smooth Inline Short Info Panel (1st click reveals; clicking row again or link opens blog) */}
                <div
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}
                  aria-hidden={!isOpen}
                >
                  <div className="overflow-hidden">
                    <div className="pb-5 sm:pl-[2.15rem] space-y-3.5">
                      <p className="max-w-[58ch] text-[14px] leading-[1.68] text-[var(--text-secondary)]">
                        {shortSummary}
                      </p>

                      {/* Clean unboxed repo metadata from GitHub */}
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono-code text-[11px] tabular-nums text-[var(--text-faint)]">
                        <span className="text-[var(--text-secondary)]">{language}</span>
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

                      {/* Subtle language ratio strip */}
                      {langs.length > 0 && (
                        <div className="flex h-[2px] max-w-[320px] overflow-hidden rounded-full bg-[var(--bg-secondary)] gap-[2px]">
                          {langs.map((l, idx) => (
                            <span
                              key={l.name}
                              style={{
                                width: `${l.percent}%`,
                                opacity: Math.max(0.2, 1 - idx * 0.25),
                              }}
                              className="h-full bg-[var(--text-primary)]"
                            />
                          ))}
                        </div>
                      )}

                      {/* Action Row: Open full project blog page */}
                      <div className="flex flex-wrap items-center gap-5 pt-1">
                        <button
                          type="button"
                          tabIndex={isOpen ? 0 : -1}
                          onClick={() => onOpenProject(project.slug)}
                          className="group/open inline-flex cursor-pointer items-center gap-1.5 text-[13.5px] font-medium text-[var(--text-primary)] underline decoration-[var(--border-strong)] underline-offset-4 transition-colors hover:decoration-[var(--text-primary)]"
                        >
                          <span>Read full write-up</span>
                          <ArrowRight
                            className="w-3.5 h-3.5 transition-transform duration-200 group-hover/open:translate-x-0.5"
                            aria-hidden="true"
                          />
                        </button>

                        {(live?.homepage || project.liveUrl) && (
                          <a
                            href={live?.homepage || project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            tabIndex={isOpen ? 0 : -1}
                            className="group/site inline-flex items-center gap-1 font-mono-code text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
                          >
                            <span>Live site</span>
                            <ArrowUpRight
                              className="w-3 h-3 transition-transform group-hover/site:translate-x-0.5 group-hover/site:-translate-y-0.5"
                              aria-hidden="true"
                            />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
};
