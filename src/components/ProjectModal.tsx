import React, { useEffect } from 'react';
import { X, ArrowUpRight } from 'lucide-react';
import { ProjectItem } from '../data/portfolioData';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export const ProjectModal: React.FC<ProjectModalProps> = ({ project, onClose }) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (project) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/65 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-project-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-xl my-auto bg-[var(--bg-surface)] text-[var(--text-primary)] border border-dashed border-[var(--border-strong)] rounded-[8px] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 px-5 sm:px-6 py-5 border-b border-dashed border-[var(--border-subtle)] bg-[var(--bg-section-bar)]">
          <div className="space-y-1">
            <div className="flex items-center gap-2 font-mono-code text-xs text-[var(--text-muted)]">
              <span className="text-[var(--accent)]">{project.year}</span>
              <span aria-hidden="true">·</span>
              <span>{project.category}</span>
            </div>
            <h2
              id="modal-project-title"
              className="font-display text-xl sm:text-2xl font-semibold text-[var(--text-primary)] tracking-tight"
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
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-[8px] border border-[var(--border-strong)] text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors whitespace-nowrap"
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
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-[8px] bg-[var(--accent)] text-[var(--accent-ink)] text-xs font-medium hover:bg-[var(--accent-hover)] transition-colors whitespace-nowrap"
                >
                  <span>GitHub</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
