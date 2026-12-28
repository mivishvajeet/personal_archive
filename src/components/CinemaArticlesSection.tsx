import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  PenLine,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  CINEMA_ARTICLE_CATEGORIES,
  CinemaArticle,
  CinemaArticleCategory,
  CinemaArticleStatus,
  estimateReadTime,
  loadCinemaArticles,
  saveCinemaArticles,
  slugifyArticleTitle,
} from '../data/cinemaArticles';

interface CinemaArticlesSectionProps {
  onOpenCaseStudy: (slug: string) => void;
  /** Optional slug currently being viewed (so the active study isn't duplicated as a CTA to itself). */
  currentCaseStudySlug?: string;
}

type CategoryFilter = 'All' | CinemaArticleCategory;
type StatusFilter = 'all' | 'published' | 'draft';

export const CinemaArticlesSection: React.FC<CinemaArticlesSectionProps> = ({
  onOpenCaseStudy,
  currentCaseStudySlug,
}) => {
  const [articles, setArticles] = useState<CinemaArticle[]>(() => loadCinemaArticles());
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('All');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  // Reading modal state for user-authored articles
  const [readingId, setReadingId] = useState<string | null>(null);

  // Composer / editor modal state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftSubtitle, setDraftSubtitle] = useState('');
  const [draftCategory, setDraftCategory] = useState<CinemaArticleCategory>('Analysis');
  const [draftStatus, setDraftStatus] = useState<CinemaArticleStatus>('published');
  const [draftBody, setDraftBody] = useState('');
  const [formError, setFormError] = useState('');

  const persistArticles = (next: CinemaArticle[]) => {
    setArticles(next);
    saveCinemaArticles(next);
  };

  const readingArticle = useMemo(
    () => (readingId ? articles.find((a) => a.id === readingId) ?? null : null),
    [articles, readingId]
  );

  // Isolate Escape and lock body scroll when reader or editor modal is open
  useEffect(() => {
    if (!readingArticle && !editorOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        if (editorOpen) {
          setEditorOpen(false);
        } else {
          setReadingId(null);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown, true);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown, true);
    };
  }, [readingArticle, editorOpen]);

  const draftCount = useMemo(
    () => articles.filter((a) => a.status === 'draft').length,
    [articles]
  );

  const visibleArticles = useMemo(() => {
    return articles.filter((art) => {
      if (categoryFilter !== 'All' && art.category !== categoryFilter) return false;
      if (statusFilter === 'published' && art.status !== 'published') return false;
      if (statusFilter === 'draft' && art.status !== 'draft') return false;
      return true;
    });
  }, [articles, categoryFilter, statusFilter]);

  const featuredArticle = useMemo(
    () => visibleArticles.find((a) => a.featured) ?? null,
    [visibleArticles]
  );

  const listedArticles = useMemo(
    () => visibleArticles.filter((a) => a.id !== featuredArticle?.id),
    [visibleArticles, featuredArticle]
  );

  const openNewComposer = () => {
    setEditingId(null);
    setDraftTitle('');
    setDraftSubtitle('');
    setDraftCategory('Analysis');
    setDraftStatus('published');
    setDraftBody('');
    setFormError('');
    setEditorOpen(true);
  };

  const openEditComposer = (article: CinemaArticle) => {
    if (article.caseStudySlug) return;
    setEditingId(article.id);
    setDraftTitle(article.title);
    setDraftSubtitle(article.subtitle);
    setDraftCategory(article.category);
    setDraftStatus(article.status);
    setDraftBody(article.bodyParagraphs.join('\n\n'));
    setFormError('');
    setReadingId(null);
    setEditorOpen(true);
  };

  const handleSaveArticle = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = draftTitle.trim();
    if (!cleanTitle) {
      setFormError('Give your article a title before saving.');
      return;
    }
    const paragraphs = draftBody
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);
    if (paragraphs.length === 0) {
      setFormError('Write at least one paragraph for the article body.');
      return;
    }

    const todayLabel = new Intl.DateTimeFormat('en-US', {
      month: 'short',
      year: 'numeric',
    }).format(new Date());

    const readTime = estimateReadTime(paragraphs.join(' '));
    const excerpt =
      paragraphs[0].length > 210 ? `${paragraphs[0].slice(0, 207).trim()}…` : paragraphs[0];

    if (editingId) {
      const next = articles.map((a) =>
        a.id === editingId
          ? {
              ...a,
              title: cleanTitle.slice(0, 140),
              slug: slugifyArticleTitle(cleanTitle),
              subtitle: draftSubtitle.trim().slice(0, 200),
              category: draftCategory,
              status: draftStatus,
              readTime,
              excerpt,
              bodyParagraphs: paragraphs,
            }
          : a
      );
      persistArticles(next);
    } else {
      const created: CinemaArticle = {
        id: `art-${Date.now().toString(36)}`,
        slug: slugifyArticleTitle(cleanTitle),
        title: cleanTitle.slice(0, 140),
        subtitle: draftSubtitle.trim().slice(0, 200),
        category: draftCategory,
        date: todayLabel,
        readTime,
        status: draftStatus,
        excerpt,
        bodyParagraphs: paragraphs,
        featured: false,
      };
      persistArticles([articles[0], created, ...articles.slice(1)]);
    }

    setEditorOpen(false);
  };

  const handleToggleStatus = (id: string) => {
    const next = articles.map((a) =>
      a.id === id && !a.caseStudySlug
        ? { ...a, status: a.status === 'published' ? ('draft' as const) : ('published' as const) }
        : a
    );
    persistArticles(next);
  };

  const handleDeleteArticle = (id: string) => {
    const target = articles.find((a) => a.id === id);
    if (!target || target.caseStudySlug) return;
    const next = articles.filter((a) => a.id !== id);
    persistArticles(next);
    if (readingId === id) setReadingId(null);
  };

  const openArticle = (article: CinemaArticle) => {
    if (article.caseStudySlug) {
      if (currentCaseStudySlug === article.caseStudySlug) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        onOpenCaseStudy(article.caseStudySlug);
      }
      return;
    }
    setReadingId(article.id);
  };

  return (
    <section
      id="cinema-articles"
      aria-labelledby="cinema-articles-heading"
      className="pt-12 border-t border-[var(--border-subtle)] space-y-6"
    >
      {/* Editorial Section Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="font-sans text-[10.5px] font-medium uppercase tracking-[0.14em] text-[var(--text-faint)]">
            Journal · Essays & Analysis
          </p>
          <h4
            id="cinema-articles-heading"
            className="font-serif-editorial text-[30px] sm:text-[36px] leading-[1.05] tracking-[-0.02em] text-[var(--text-primary)]"
          >
            Articles
          </h4>
        </div>

        <button
          type="button"
          onClick={openNewComposer}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-[var(--text-primary)] px-4 text-[12.5px] font-medium text-[var(--bg-canvas)] transition-opacity hover:opacity-90 cursor-pointer whitespace-nowrap"
        >
          <Plus className="size-3.5" aria-hidden="true" />
          <span>Write article</span>
        </button>
      </div>

      {/* Category & Status Underline Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-2.5">
        <div
          role="tablist"
          aria-label="Filter articles by topic"
          className="flex items-center gap-4 overflow-x-auto no-scrollbar"
        >
          {(['All', ...CINEMA_ARTICLE_CATEGORIES] as CategoryFilter[]).map((cat) => {
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategoryFilter(cat)}
                className={`relative shrink-0 pb-1 text-[12.5px] transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'text-[var(--text-primary)] font-medium'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {cat}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[11px] h-[1.5px] bg-[var(--text-primary)]"
                  />
                )}
              </button>
            );
          })}
        </div>

        {draftCount > 0 && (
          <div className="flex items-center gap-3 font-sans text-[10.5px] font-medium">
            {(['all', 'published', 'draft'] as StatusFilter[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setStatusFilter(mode)}
                className={`capitalize cursor-pointer transition-colors ${
                  statusFilter === mode
                    ? 'text-[var(--text-primary)] underline underline-offset-4'
                    : 'text-[var(--text-faint)] hover:text-[var(--text-secondary)]'
                }`}
              >
                {mode === 'draft' ? `Drafts (${draftCount})` : mode}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Featured Published Article */}
      {featuredArticle && (
        <article className="group border-b border-[var(--border-subtle)] pb-8">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-sans text-[10.5px] text-[var(--text-faint)]">
            <span className="text-[var(--text-primary)]">{featuredArticle.category}</span>
            <span aria-hidden="true">·</span>
            <span>{featuredArticle.date}</span>
            <span aria-hidden="true">·</span>
            <span>{featuredArticle.readTime}</span>
            {currentCaseStudySlug === featuredArticle.caseStudySlug && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[var(--text-secondary)]">Currently reading</span>
              </>
            )}
          </div>

          <h5 className="mt-2.5 font-serif-editorial text-[28px] sm:text-[34px] leading-[1.1] tracking-[-0.015em] text-[var(--text-primary)] max-w-[30ch] text-balance">
            <button
              type="button"
              onClick={() => openArticle(featuredArticle)}
              className="text-left hover:opacity-80 transition-opacity cursor-pointer"
            >
              {featuredArticle.title}
            </button>
          </h5>

          <p className="mt-3 text-[15px] leading-[1.72] text-[var(--text-secondary)] max-w-[64ch]">
            {featuredArticle.excerpt}
          </p>

          <button
            type="button"
            onClick={() => openArticle(featuredArticle)}
            className="mt-4 inline-flex items-center gap-1.5 font-sans text-[11.5px] font-medium text-[var(--text-primary)] border-b border-[var(--border-strong)] pb-0.5 transition-colors hover:border-[var(--text-primary)] cursor-pointer"
          >
            <span>
              {currentCaseStudySlug === featuredArticle.caseStudySlug
                ? 'Back to top'
                : 'Read full case study'}
            </span>
            <ArrowRight
              className="size-3 transition-transform duration-150 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </button>
        </article>
      )}

      {/* User-Published & Draft Articles Index */}
      {listedArticles.length > 0 ? (
        <div className="divide-y divide-[var(--border-subtle)] border-b border-[var(--border-subtle)]">
          {listedArticles.map((article) => (
            <article
              key={article.id}
              className="group py-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
            >
              <button
                type="button"
                onClick={() => openArticle(article)}
                className="min-w-0 flex-1 text-left space-y-1.5 cursor-pointer"
              >
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-sans text-[10.5px] text-[var(--text-faint)]">
                  <span className="text-[var(--text-secondary)]">{article.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{article.date}</span>
                  <span aria-hidden="true">·</span>
                  <span>{article.readTime}</span>
                  {article.status === 'draft' && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="uppercase tracking-[0.08em] text-[var(--text-muted)]">
                        Draft
                      </span>
                    </>
                  )}
                </div>

                <h5 className="font-serif-editorial text-[22px] sm:text-[24px] leading-[1.18] text-[var(--text-primary)] group-hover:opacity-80 transition-opacity">
                  {article.title}
                </h5>

                {article.excerpt && (
                  <p className="text-[14px] leading-[1.62] text-[var(--text-secondary)] max-w-[60ch]">
                    {article.excerpt}
                  </p>
                )}
              </button>

              {!article.caseStudySlug && (
                <div className="flex shrink-0 items-center gap-1 self-start pt-0.5">
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(article.id)}
                    aria-label={
                      article.status === 'published' ? 'Move to drafts' : 'Publish article'
                    }
                    title={article.status === 'published' ? 'Move to drafts' : 'Publish'}
                    className="inline-flex size-8 items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--text-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    {article.status === 'published' ? (
                      <Eye className="size-3.5" aria-hidden="true" />
                    ) : (
                      <EyeOff className="size-3.5" aria-hidden="true" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditComposer(article)}
                    aria-label={`Edit ${article.title}`}
                    title="Edit article"
                    className="inline-flex size-8 items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--text-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    <PenLine className="size-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteArticle(article.id)}
                    aria-label={`Delete ${article.title}`}
                    title="Delete article"
                    className="inline-flex size-8 items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--text-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      ) : !featuredArticle ? (
        <div className="py-10 text-center space-y-3 border-b border-[var(--border-subtle)]">
          <p className="font-serif-editorial italic text-[20px] text-[var(--text-muted)]">
            No articles filed under {categoryFilter} yet.
          </p>
          <button
            type="button"
            onClick={openNewComposer}
            className="inline-flex items-center gap-1.5 font-sans text-[11.5px] font-medium text-[var(--text-primary)] border-b border-[var(--border-strong)] pb-0.5 cursor-pointer"
          >
            <Plus className="size-3" aria-hidden="true" />
            <span>Write the first one</span>
          </button>
        </div>
      ) : (
        <p className="pt-1 font-sans text-[11px] text-[var(--text-faint)]">
          Notes and essays you write here save locally in your browser.
        </p>
      )}

      {/* Editorial Article Reader Modal */}
      {readingArticle &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={readingArticle.title}
            className="vd-modal-backdrop fixed inset-0 z-[90] flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]"
          >
            <div className="shrink-0 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/95 backdrop-blur-md px-4 sm:px-8">
              <div className="mx-auto flex h-14 max-w-3xl items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setReadingId(null)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-[13px] font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer"
                >
                  <ArrowLeft className="size-3.5" aria-hidden="true" />
                  <span>Articles</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEditComposer(readingArticle)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 font-sans text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    <PenLine className="size-3" aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setReadingId(null)}
                    aria-label="Close article"
                    className="inline-flex size-9 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    <X className="size-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-5 sm:px-8 py-10 sm:py-14">
              <article className="mx-auto max-w-[62ch] space-y-6">
                <header className="space-y-3 border-b border-[var(--border-subtle)] pb-7">
                  <p className="font-sans text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--text-faint)]">
                    {readingArticle.category} · {readingArticle.date} · {readingArticle.readTime}
                    {readingArticle.status === 'draft' ? ' · Draft' : ''}
                  </p>
                  <h2 className="font-serif-editorial text-[34px] sm:text-[44px] leading-[1.06] tracking-[-0.02em] text-[var(--text-primary)] text-balance">
                    {readingArticle.title}
                  </h2>
                  {readingArticle.subtitle && (
                    <p className="font-serif-editorial italic text-[20px] leading-[1.4] text-[var(--text-muted)]">
                      {readingArticle.subtitle}
                    </p>
                  )}
                </header>

                <div className="space-y-5 text-[16px] sm:text-[17px] leading-[1.82] text-[var(--text-secondary)]">
                  {readingArticle.bodyParagraphs.map((paragraph, idx) => (
                    <p
                      key={idx}
                      className={idx === 0 ? 'editorial-dropcap text-[var(--text-primary)]' : ''}
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
              </article>
            </div>
          </div>,
          document.body
        )}

      {/* Article Composer / Editor Modal */}
      {editorOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={editingId ? 'Edit cinema article' : 'Write cinema article'}
            className="vd-modal-backdrop fixed inset-0 z-[95] flex items-center justify-center bg-black/55 backdrop-blur-sm p-3 sm:p-6"
            onClick={(e) => {
              if (e.target === e.currentTarget) setEditorOpen(false);
            }}
          >
            <form
              onSubmit={handleSaveArticle}
              className="vd-modal-panel flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] shadow-2xl"
            >
              <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-5 py-4">
                <div>
                  <h3 className="font-serif-editorial text-[24px] leading-none text-[var(--text-primary)]">
                    {editingId ? 'Edit article' : 'New cinema article'}
                  </h3>
                  <p className="mt-1 font-sans text-[10.5px] text-[var(--text-faint)]">
                    Saved locally in your browser · separate paragraphs with a blank line
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  aria-label="Close editor"
                  className="inline-flex size-9 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4">
                <label className="block space-y-1.5">
                  <span className="font-sans text-[10.5px] font-medium uppercase tracking-[0.1em] text-[var(--text-muted)]">
                    Title
                  </span>
                  <input
                    type="text"
                    value={draftTitle}
                    onChange={(e) => setDraftTitle(e.target.value)}
                    placeholder="On framing silence in contemporary thrillers"
                    maxLength={140}
                    className="w-full rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-[15px] text-[var(--text-primary)] placeholder:text-[var(--text-faint)] focus:border-[var(--border-strong)] focus:outline-none"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="font-sans text-[10.5px] font-medium uppercase tracking-[0.1em] text-[var(--text-muted)]">
                    Subtitle (optional)
                  </span>
                  <input
                    type="text"
                    value={draftSubtitle}
                    onChange={(e) => setDraftSubtitle(e.target.value)}
                    placeholder="Notes on blocking, pacing, and negative space"
                    maxLength={200}
                    className="w-full rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-faint)] focus:border-[var(--border-strong)] focus:outline-none"
                  />
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block space-y-1.5">
                    <span className="font-sans text-[10.5px] font-medium uppercase tracking-[0.1em] text-[var(--text-muted)]">
                      Category
                    </span>
                    <select
                      value={draftCategory}
                      onChange={(e) => setDraftCategory(e.target.value as CinemaArticleCategory)}
                      className="w-full rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-[13.5px] text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
                    >
                      {CINEMA_ARTICLE_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </label>

                  <div className="space-y-1.5">
                    <span className="block font-sans text-[10.5px] font-medium uppercase tracking-[0.1em] text-[var(--text-muted)]">
                      Visibility
                    </span>
                    <div className="flex h-[38px] items-center rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5">
                      {(['published', 'draft'] as CinemaArticleStatus[]).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setDraftStatus(st)}
                          className={`flex-1 h-full rounded-[6px] font-sans text-[11px] capitalize transition-colors cursor-pointer ${
                            draftStatus === st
                              ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)] font-medium'
                              : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <label className="block space-y-1.5">
                  <span className="font-sans text-[10.5px] font-medium uppercase tracking-[0.1em] text-[var(--text-muted)]">
                    Article body
                  </span>
                  <textarea
                    value={draftBody}
                    onChange={(e) => setDraftBody(e.target.value)}
                    rows={9}
                    placeholder="Start writing your essay, review, or scene breakdown..."
                    className="w-full resize-y rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-[14.5px] leading-[1.7] text-[var(--text-primary)] placeholder:text-[var(--text-faint)] focus:border-[var(--border-strong)] focus:outline-none"
                  />
                </label>

                {formError && (
                  <p role="alert" className="font-sans text-[11.5px] text-rose-500">
                    {formError}
                  </p>
                )}
              </div>

              <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-[var(--border-subtle)] px-5 py-3.5">
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="h-9 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 text-[12.5px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-9 rounded-full bg-[var(--text-primary)] px-5 text-[12.5px] font-medium text-[var(--bg-canvas)] hover:opacity-90 cursor-pointer"
                >
                  {editingId
                    ? 'Save changes'
                    : draftStatus === 'published'
                      ? 'Publish article'
                      : 'Save draft'}
                </button>
              </div>
            </form>
          </div>,
          document.body
        )}
    </section>
  );
};
