import React, { useEffect } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react';
import { ProjectItem } from '../data/portfolioData';

interface ProjectModalProps {
  project: ProjectItem | null;
  projects: ProjectItem[];
  onSelectProject: (project: ProjectItem) => void;
  onClose: () => void;
}

export const ProjectModal: React.FC<ProjectModalProps> = ({
  project,
  projects,
  onSelectProject,
  onClose,
}) => {
  const currentIndex = project ? projects.findIndex((p) => p.id === project.id) : -1;
  const hasMultiple = projects.length > 1 && currentIndex !== -1;

  const goPrev = () => {
    if (!hasMultiple) return;
    const prevIdx = (currentIndex - 1 + projects.length) % projects.length;
    onSelectProject(projects[prevIdx]);
  };

  const goNext = () => {
    if (!hasMultiple) return;
    const nextIdx = (currentIndex + 1) % projects.length;
    onSelectProject(projects[nextIdx]);
  };

  useEffect(() => {
    if (!project) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      } else if (e.key === 'ArrowLeft' && hasMultiple) {
        e.preventDefault();
        const prevIdx = (currentIndex - 1 + projects.length) % projects.length;
        onSelectProject(projects[prevIdx]);
      } else if (e.key === 'ArrowRight' && hasMultiple) {
        e.preventDefault();
        const nextIdx = (currentIndex + 1) % projects.length;
        onSelectProject(projects[nextIdx]);
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      window.removeEventListener('keydown', handleKeyDown, true);
      document.body.style.overflow = prevOverflow;
    };
  }, [project, projects, currentIndex, hasMultiple, onSelectProject, onClose]);

  if (!project) return null;

  return (
    <div
      className="ak-modal-backdrop fixed inset-0 z-[105] flex items-center justify-center p-4 sm:p-6 bg-black/68 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-project-title"
      onClick={onClose}
    >
      <div
        className="ak-modal-panel relative w-full max-w-xl my-auto bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-strong)] rounded-[8px] overflow-hidden shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 px-5 sm:px-6 py-5 border-b border-[var(--border-subtle)] bg-[var(--bg-section-bar)]">
          <div className="space-y-1">
            <div className="flex items-center gap-2 font-mono-code text-xs text-[var(--text-muted)]">
              <span className="text-[var(--accent)]">{project.year}</span>
              <span aria-hidden="true">·</span>
              <span>{project.category}</span>
              {project.flagship && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[var(--accent)]">Flagship</span>
                </>
              )}
            </div>
            <h2
              id="modal-project-title"
              className="font-sans text-xl sm:text-[22px] font-medium text-[var(--text-primary)] tracking-[-0.025em]"
            >
              {project.title}
            </h2>
            <p className="font-mono-code text-xs text-[var(--text-secondary)]">
              {project.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="w-10 h-10 -mr-1.5 inline-flex items-center justify-center rounded-[4px] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[75vh] overflow-y-auto px-5 sm:px-6 py-6 space-y-6">
          {/* Minimal Data Pipeline Schematic when defined (e.g. Airlytics) */}
          {project.pipelineSteps && project.pipelineSteps.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-mono-code text-[var(--text-muted)]">
                Data flow
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {project.pipelineSteps.map((step, idx) => (
                  <div
                    key={step.label}
                    className="relative rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3 py-2.5"
                  >
                    <span className="block font-mono-code text-[10px] text-[var(--accent)]">
                      0{idx + 1}
                    </span>
                    <span className="block text-xs font-medium text-[var(--text-primary)] mt-0.5">
                      {step.label}
                    </span>
                    <span className="block font-mono-code text-[10px] text-[var(--text-muted)] mt-0.5">
                      {step.sublabel}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <h3 className="text-xs font-mono-code text-[var(--text-muted)]">
                Problem
              </h3>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                {project.problemStatement}
              </p>
            </div>
            <div className="space-y-1.5">
              <h3 className="text-xs font-mono-code text-[var(--text-muted)]">
                Approach
              </h3>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                {project.technicalApproach}
              </p>
            </div>
          </div>

          <div className="py-4 border-y border-dashed border-[var(--border-subtle)] space-y-1.5">
            <span className="block font-mono-code text-xs text-[var(--accent)]">
              Outcome
            </span>
            <p className="text-base font-medium text-[var(--text-primary)] leading-snug">
              {project.highlight}
            </p>
            <p className="font-mono-code text-xs text-[var(--text-muted)]">
              {project.objectiveNote}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="font-mono-code text-xs text-[var(--text-muted)]">
              {project.technologies.join(' · ')}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-[8px] border border-[var(--border-strong)] text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors whitespace-nowrap"
                >
                  <span>Live</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              )}
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-[8px] bg-[var(--accent)] text-[var(--accent-ink)] text-xs font-medium hover:bg-[var(--accent-hover)] transition-colors whitespace-nowrap"
                >
                  <span>GitHub</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Next / Previous Project Navigation Bar */}
        {hasMultiple && (
          <div className="flex items-center justify-between gap-3 px-5 sm:px-6 py-3 border-t border-dashed border-[var(--border-subtle)] bg-[var(--bg-section-bar)]">
            <button
              type="button"
              onClick={goPrev}
              className="inline-flex items-center gap-1.5 min-h-[36px] px-2.5 rounded-[4px] font-mono-code text-xs text-[var(--text-secondary)] hover:text-[var(--accent)] hover:bg-[var(--bg-secondary)] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Prev</span>
            </button>

            <span className="font-mono-code text-[11px] text-[var(--text-muted)]">
              {String(currentIndex + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}
              <span className="hidden sm:inline text-[var(--text-faint)]"> · use ← → keys</span>
            </span>

            <button
              type="button"
              onClick={goNext}
              className="inline-flex items-center gap-1.5 min-h-[36px] px-2.5 rounded-[4px] font-mono-code text-xs text-[var(--text-secondary)] hover:text-[var(--accent)] hover:bg-[var(--bg-secondary)] transition-colors cursor-pointer"
            >
              <span>Next</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
