import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Copy,
  FileText,
  Film,
  Folder,
  Gamepad2,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';

export interface CommandItem {
  id: string;
  label: string;
  group: 'Sections' | 'Projects' | 'Folders' | 'Cinema' | 'Actions' | 'Links';
  hint?: string;
  onSelect: () => void;
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  items: CommandItem[];
  theme: 'dark' | 'light';
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  items,
  theme,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setQuery('');
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 20);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown, true);
    };
  }, [isOpen, onClose]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (i) =>
        i.label.toLowerCase().includes(q) ||
        i.group.toLowerCase().includes(q) ||
        (i.hint && i.hint.toLowerCase().includes(q))
    );
  }, [items, query]);

  if (!isOpen) return null;

  const groups: CommandItem['group'][] = ['Sections', 'Projects', 'Folders', 'Cinema', 'Actions', 'Links'];

  const renderIcon = (item: CommandItem) => {
    if (item.id === 'theme') {
      return theme === 'dark' ? (
        <Sun className="w-3.5 h-3.5 text-[var(--text-muted)]" aria-hidden="true" />
      ) : (
        <Moon className="w-3.5 h-3.5 text-[var(--text-muted)]" aria-hidden="true" />
      );
    }
    if (item.id === 'play-game') {
      return <Gamepad2 className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />;
    }
    if (item.id === 'copy-email') {
      return <Copy className="w-3.5 h-3.5 text-[var(--text-muted)]" aria-hidden="true" />;
    }
    if (item.id === 'jot-note' || item.group === 'Projects') {
      return <FileText className="w-3.5 h-3.5 text-[var(--text-muted)]" aria-hidden="true" />;
    }
    if (item.id === 'room-grandstand') {
      return <BookOpen className="w-3.5 h-3.5 text-[var(--text-muted)]" aria-hidden="true" />;
    }
    if (item.id === 'room-frame' || item.id === 'letterboxd' || item.id === 'cinema-case-study') {
      return <Film className="w-3.5 h-3.5 text-[var(--text-muted)]" aria-hidden="true" />;
    }
    if (item.group === 'Folders' || item.id === 'folders') {
      return <Folder className="w-3.5 h-3.5 text-[var(--text-muted)]" aria-hidden="true" />;
    }
    return <ArrowRight className="w-3.5 h-3.5 text-[var(--text-muted)]" aria-hidden="true" />;
  };

  return (
    <div
      className="ak-modal-backdrop fixed inset-0 z-[110] flex items-start justify-center pt-[14vh] px-4 bg-black/62"
      role="dialog"
      aria-modal="true"
      aria-label="Quick navigation command palette"
      onClick={onClose}
    >
      <div
        className="ak-modal-panel w-full max-w-md rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] overflow-hidden shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 px-3.5 py-2.5 border-b border-[var(--border-subtle)]">
          <Search className="w-4 h-4 text-[var(--text-muted)] shrink-0" aria-hidden="true" />
          <label htmlFor="cmd-search" className="sr-only">
            Type a section or command
          </label>
          <input
            ref={inputRef}
            id="cmd-search"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to section or run action..."
            className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="w-8 h-8 inline-flex items-center justify-center rounded-[4px] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="max-h-[320px] overflow-y-auto p-2 space-y-3">
          {filtered.length === 0 ? (
            <p className="px-3 py-6 text-center font-mono-code text-xs text-[var(--text-muted)]">
              No matching commands.
            </p>
          ) : (
            groups.map((groupName) => {
              const groupItems = filtered.filter((i) => i.group === groupName);
              if (groupItems.length === 0) return null;
              return (
                <div key={groupName} className="space-y-0.5">
                  <span className="block px-2.5 py-1 font-mono-code text-[10px] tracking-wider text-[var(--text-muted)]">
                    {groupName}
                  </span>
                  {groupItems.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        item.onSelect();
                        onClose();
                      }}
                      className="w-full min-h-[40px] px-2.5 py-1.5 rounded-[4px] flex items-center justify-between gap-3 text-left text-sm text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5 min-w-0 truncate">
                        {renderIcon(item)}
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.hint && (
                        <span className="font-mono-code text-[11px] text-[var(--text-muted)] shrink-0">
                          {item.hint}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
