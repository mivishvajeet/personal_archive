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
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);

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

  const orderedItems = useMemo(() => {
    const groupsOrder: CommandItem['group'][] = ['Sections', 'Projects', 'Folders', 'Cinema', 'Actions', 'Links'];
    return groupsOrder.flatMap((g) => filtered.filter((i) => i.group === g));
  }, [filtered]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    setQuery('');
    setActiveIndex(0);
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 20);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
        return;
      }
      if (orderedItems.length === 0) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => {
          const next = (prev + 1) % orderedItems.length;
          itemRefs.current[next]?.scrollIntoView({ block: 'nearest' });
          return next;
        });
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => {
          const next = (prev - 1 + orderedItems.length) % orderedItems.length;
          itemRefs.current[next]?.scrollIntoView({ block: 'nearest' });
          return next;
        });
      } else if (e.key === 'Enter') {
        const chosen = orderedItems[activeIndex];
        if (chosen) {
          e.preventDefault();
          chosen.onSelect();
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown, true);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown, true);
    };
  }, [isOpen, onClose, orderedItems, activeIndex]);

  if (!isOpen) return null;

  const groups: CommandItem['group'][] = ['Sections', 'Projects', 'Folders', 'Cinema', 'Actions', 'Links'];
  const activeOptionId = orderedItems[activeIndex] ? `cmd-opt-${orderedItems[activeIndex].id}` : undefined;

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
      className="vd-modal-backdrop fixed inset-0 z-[110] flex items-start justify-center pt-[14vh] px-4 bg-black/62"
      role="dialog"
      aria-modal="true"
      aria-label="Quick navigation command palette"
      onClick={onClose}
    >
      <div
        className="vd-modal-panel w-full max-w-md rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] overflow-hidden shadow-lg"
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
            role="combobox"
            aria-expanded="true"
            aria-controls="cmd-listbox"
            aria-activedescendant={activeOptionId}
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

        <div id="cmd-listbox" role="listbox" aria-label="Commands" className="max-h-[320px] overflow-y-auto p-2 space-y-3">
          {filtered.length === 0 ? (
            <p className="px-3 py-6 text-center font-sans text-xs text-[var(--text-muted)]">
              No matching commands.
            </p>
          ) : (
            groups.map((groupName) => {
              const groupItems = filtered.filter((i) => i.group === groupName);
              if (groupItems.length === 0) return null;
              return (
                <div key={groupName} className="space-y-0.5">
                  <span className="block px-2.5 py-1 font-sans text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--text-muted)]">
                    {groupName}
                  </span>
                  {groupItems.map((item) => {
                    const flatIdx = orderedItems.indexOf(item);
                    const isSelected = flatIdx === activeIndex;
                    return (
                      <button
                        key={item.id}
                        id={`cmd-opt-${item.id}`}
                        ref={(el) => {
                          if (flatIdx >= 0) itemRefs.current[flatIdx] = el;
                        }}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onMouseEnter={() => {
                          if (flatIdx >= 0) setActiveIndex(flatIdx);
                        }}
                        onClick={() => {
                          item.onSelect();
                          onClose();
                        }}
                        className={`w-full min-h-[40px] px-2.5 py-1.5 rounded-[4px] flex items-center justify-between gap-3 text-left text-sm text-[var(--text-primary)] transition-colors cursor-pointer ${
                          isSelected ? 'bg-[var(--bg-secondary)]' : 'hover:bg-[var(--bg-secondary)]'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0 truncate">
                          {renderIcon(item)}
                          <span className="truncate">{item.label}</span>
                        </span>
                        {item.hint && (
                          <span className="font-sans text-[11px] text-[var(--text-muted)] shrink-0">
                            {item.hint}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
