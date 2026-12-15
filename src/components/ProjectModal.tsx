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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 md:p-10 bg-slate-950/75 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-project-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl my-auto bg-[#FAF6EE] dark:bg-[#0B101B] border border-[#E5DEC9] dark:border-slate-800/80 rounded-2xl overflow-hidden shadow-2xl transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="flex items-start justify-between gap-4 px-6 sm:px-8 py-6 border-b border-[#E5DEC9] dark:border-slate-800/80">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5 font-mono-code text-xs text-amber-700 dark:text-teal-400">
              <span>{project.index}</span>
              <span aria-hidden="true">·</span>
              <span>{project.category}</span>
            </div>
            <h2
              id="modal-project-title"
              className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-100 tracking-tight"
            >
              {project.title}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {project.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close case study"
            className="p-2 -mr-2 text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Minimal Body (No Thumbnail Image) */}
        <div className="max-h-[75vh] overflow-y-auto px-6 sm:px-8 py-8 space-y-8">
          {/* Problem & Technical Approach */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-2">
              <h3 className="text-xs font-mono-code text-slate-400 dark:text-slate-500">
                Problem Statement
              </h3>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {project.problemStatement}
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="text-xs font-mono-code text-slate-400 dark:text-slate-500">
                Technical Approach
              </h3>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {project.technicalApproach}
              </p>
            </div>
          </div>

          {/* Outcome */}
          <div className="py-5 border-y border-[#E5DEC9] dark:border-slate-800/80 space-y-1.5">
            <span className="block font-mono-code text-xs text-amber-700 dark:text-teal-400">
              Key Outcome &amp; Objective
            </span>
            <p className="font-display text-lg sm:text-xl text-slate-900 dark:text-slate-100 leading-snug">
              {project.highlight}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {project.objectiveNote}
            </p>
          </div>

          {/* System Flow */}
          <div className="space-y-4">
            <h3 className="text-xs font-mono-code text-slate-400 dark:text-slate-500">
              System Architecture Flow
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {project.architectureSteps.map((step: string, idx: number) => (
                <div
                  key={step}
                  className="pt-3 border-t border-[#E5DEC9] dark:border-slate-800 space-y-1"
                >
                  <span className="font-mono-code text-[11px] text-amber-700 dark:text-teal-400">
                    Stage 0{idx + 1}
                  </span>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    {step}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Representative Code Snippet */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-mono-code text-slate-400 dark:text-slate-500">
                Implementation Excerpt ({project.codeSnippet.language})
              </h3>
              <span className="font-mono-code text-xs text-slate-400 dark:text-slate-500">
                {project.codeSnippet.filename}
              </span>
            </div>
            <pre className="p-4 rounded-xl bg-slate-950 text-slate-100 border border-slate-800/90 overflow-x-auto font-mono-code text-xs leading-relaxed">
              <code>{project.codeSnippet.code}</code>
            </pre>
          </div>

          {/* Stack & Footer Action */}
          <div className="pt-6 border-t border-[#E5DEC9] dark:border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="font-mono-code text-xs text-slate-500 dark:text-slate-400">
              {project.technologies.join(' · ')}
            </div>

            {project.githubUrl ? (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 dark:text-teal-400 hover:underline whitespace-nowrap shrink-0"
              >
                <span>View GitHub Repository</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            ) : (
              <span className="font-mono-code text-xs text-slate-400 dark:text-slate-500">
                Architecture Case Study
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
