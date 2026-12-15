import React, { useEffect, useState } from 'react';
import { X, ArrowLeft, Plus } from 'lucide-react';
import { NoteEntry } from '../data/portfolioData';

interface NotesModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultNotes: NoteEntry[];
}

export const NotesModal: React.FC<NotesModalProps> = ({
  isOpen,
  onClose,
  defaultNotes,
}) => {
  const [notes, setNotes] = useState<NoteEntry[]>(() => {
    try {
      const saved = localStorage.getItem('vvd_unfinished_notes');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // fallback to default notes
    }
    return defaultNotes;
  });

  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
  const [isComposing, setIsComposing] = useState(false);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftKind, setDraftKind] = useState('Observation');
  const [draftBody, setDraftBody] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (selectedNoteId) {
          setSelectedNoteId(null);
        } else {
          onClose();
        }
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, selectedNoteId, onClose]);

  if (!isOpen) return null;

  const activeNote = notes.find((n) => n.id === selectedNoteId) || null;

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftTitle.trim() || !draftBody.trim()) return;
    const paragraphs = draftBody
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);
    const newEntry: NoteEntry = {
      id: `note-${Date.now()}`,
      title: draftTitle.trim(),
      kind: draftKind,
      excerpt: paragraphs[0]?.slice(0, 110) || draftTitle.trim(),
      paragraphs: paragraphs.length > 0 ? paragraphs : [draftBody.trim()],
    };
    const updated = [newEntry, ...notes];
    setNotes(updated);
    localStorage.setItem('vvd_unfinished_notes', JSON.stringify(updated));
    setDraftTitle('');
    setDraftBody('');
    setIsComposing(false);
    setSelectedNoteId(newEntry.id);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 md:p-10 bg-slate-950/75 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="notes-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl my-auto bg-[#FAF6EE] dark:bg-[#0B101B] border border-[#E5DEC9] dark:border-slate-800/80 rounded-2xl overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-6 sm:px-8 py-6 border-b border-[#E5DEC9] dark:border-slate-800/80">
          <div className="space-y-1">
            <span className="font-mono-code text-xs text-amber-700 dark:text-teal-400 block">
              Unfinished Thoughts
            </span>
            <h2
              id="notes-modal-title"
              className="font-display text-2xl font-semibold text-slate-900 dark:text-slate-100 tracking-tight"
            >
              {activeNote ? activeNote.title : 'Notes & fragments'}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {!activeNote && !isComposing && (
              <button
                type="button"
                onClick={() => setIsComposing(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5DEC9] dark:border-slate-800 hover:border-amber-600/50 dark:hover:border-teal-400/50 font-mono-code text-xs text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Jot a note</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close notes"
              className="p-2 -mr-2 text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="max-h-[72vh] overflow-y-auto px-6 sm:px-8 py-7">
          {isComposing ? (
            <form onSubmit={handleSaveNote} className="space-y-4">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setIsComposing(false)}
                  className="inline-flex items-center gap-1.5 font-mono-code text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to notes</span>
                </button>
                <select
                  value={draftKind}
                  onChange={(e) => setDraftKind(e.target.value)}
                  className="px-2.5 py-1 rounded-md bg-transparent border border-[#E5DEC9] dark:border-slate-800 font-mono-code text-xs text-slate-700 dark:text-slate-300"
                >
                  <option value="Observation">Observation</option>
                  <option value="Question">Question</option>
                  <option value="Little story">Little story</option>
                </select>
              </div>

              <input
                type="text"
                value={draftTitle}
                onChange={(e) => setDraftTitle(e.target.value)}
                placeholder="Give this thought a quiet title..."
                className="w-full px-3.5 py-2.5 rounded-lg bg-white/70 dark:bg-slate-900/60 border border-[#E5DEC9] dark:border-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-600 dark:focus:border-teal-400"
                required
              />

              <textarea
                rows={6}
                value={draftBody}
                onChange={(e) => setDraftBody(e.target.value)}
                placeholder="Write whatever you wanted to get out of your head..."
                className="w-full px-3.5 py-2.5 rounded-lg bg-white/70 dark:bg-slate-900/60 border border-[#E5DEC9] dark:border-slate-800 text-sm text-slate-900 dark:text-slate-100 leading-relaxed focus:outline-none focus:border-amber-600 dark:focus:border-teal-400"
                required
              />

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-slate-900 dark:bg-teal-400 text-white dark:text-slate-950 text-xs font-semibold hover:bg-amber-700 dark:hover:bg-teal-300 transition-colors cursor-pointer"
                >
                  Save note
                </button>
              </div>
            </form>
          ) : activeNote ? (
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-[#E5DEC9] dark:border-slate-800/80">
                <button
                  type="button"
                  onClick={() => setSelectedNoteId(null)}
                  className="inline-flex items-center gap-1.5 font-mono-code text-xs text-amber-700 dark:text-teal-400 hover:underline cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>All notes</span>
                </button>
                <span className="font-mono-code text-xs text-slate-400">
                  {activeNote.kind}
                </span>
              </div>

              <div className="space-y-4">
                {activeNote.paragraphs.map((p, idx) => (
                  <p
                    key={idx}
                    className="text-base text-slate-700 dark:text-slate-200 leading-relaxed"
                  >
                    {p}
                  </p>
                ))}
              </div>
            </div>
          ) : (
            <div className="divide-y divide-[#E5DEC9] dark:divide-slate-800/80">
              {notes.map((note) => (
                <button
                  key={note.id}
                  type="button"
                  onClick={() => setSelectedNoteId(note.id)}
                  className="w-full text-left py-5 first:pt-0 last:pb-0 group cursor-pointer space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-4">
                    <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100 group-hover:text-amber-700 dark:group-hover:text-teal-300 transition-colors">
                      {note.title}
                    </h3>
                    <span className="font-mono-code text-xs text-slate-400 shrink-0">
                      {note.kind}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {note.excerpt}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
