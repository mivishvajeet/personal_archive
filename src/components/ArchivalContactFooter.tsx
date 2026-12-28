import React from 'react';
import { ArrowUp, ArrowUpRight, Check, Copy, Mail } from 'lucide-react';

interface ArchivalContactFooterProps {
  name: string;
  email: string;
  location: string;
  githubUrl: string;
  linkedinUrl: string;
  letterboxdUrl: string;
  copiedEmail: boolean;
  onCopyEmail: () => void;
  onGoHome: () => void;
  onJumpToSection: (sectionId: string) => void;
  onOpenTech: () => void;
  onOpenVisuals: () => void;
}

export const ArchivalContactFooter: React.FC<ArchivalContactFooterProps> = ({
  name,
  email,
  location,
  githubUrl,
  linkedinUrl,
  letterboxdUrl,
  copiedEmail,
  onCopyEmail,
  onGoHome,
  onJumpToSection,
}) => {
  const channels = [
    { num: '01', label: 'GitHub', handle: '@mivishvajeet', href: githubUrl, external: true },
    { num: '02', label: 'LinkedIn', handle: 'in/mivishvajeet', href: linkedinUrl, external: true },
    { num: '03', label: 'Letterboxd', handle: '@mivishvajeet', href: letterboxdUrl, external: true },
    { num: '04', label: 'Email', handle: email, href: `mailto:${email}`, external: false },
  ];

  return (
    <footer
      id="contact"
      aria-labelledby="footer-heading"
      className="relative w-full overflow-hidden bg-gradient-to-b from-[var(--bg-canvas)] via-[var(--bg-canvas)] to-[#dcd4b4] dark:to-[#171614] text-[var(--text-primary)] scroll-mt-16"
    >
      <div className="relative z-10 mx-auto w-full max-w-5xl px-5 pt-24 pb-24 sm:pb-32 md:px-12 md:pt-32 md:pb-44 lg:pb-[190px]">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12 md:items-start md:gap-12">
          {/* Left: Exact Reference Headline & Electronic Mail Ledger */}
          <div className="md:col-span-7">
            <div className="mb-6 flex items-center gap-2.5">
              <span className="h-2 w-2 rounded-full bg-[var(--accent)]" aria-hidden="true" />
              <span className="font-sans text-[11px] font-medium uppercase tracking-[0.1em] text-[var(--text-primary)]/60">
                Get in touch
              </span>
            </div>

            <h2
              id="footer-heading"
              className="font-sans text-[42px] font-medium leading-[1.02] tracking-[-0.035em] text-[var(--text-primary)] sm:text-[54px] lg:text-[64px]"
            >
              Let&rsquo;s build something{' '}
              <span className="font-serif-editorial italic font-normal tracking-[-0.015em] underline decoration-[var(--accent)]/60 decoration-[1.5px] underline-offset-[6px]">
                enduring.
              </span>
            </h2>

            <p className="mt-5 max-w-md font-sans text-sm font-normal leading-relaxed text-[var(--text-primary)]/70 sm:text-[15px]">
              Whether it&rsquo;s a data problem, a civic map, a film worth arguing about, or just saying hello—my inbox is always open.
            </p>

            <div className="mt-9 space-y-3">
              <p className="font-sans text-[10px] font-medium uppercase tracking-[0.2em] text-[var(--text-primary)]/50">
                Electronic Mail
              </p>
              <ul className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
                <li className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <div className="min-w-0">
                    <span className="block font-sans text-[10px] font-medium uppercase tracking-[0.18em] text-[var(--accent)]/85">
                      Personal
                    </span>
                    <a
                      href={`mailto:${email}`}
                      className="group inline-flex items-center gap-2 font-serif-editorial text-xl tracking-[-0.01em] text-[var(--text-primary)] transition-colors hover:text-[var(--accent)] sm:text-2xl"
                    >
                      <Mail
                        className="h-4 w-4 shrink-0 text-[var(--text-primary)]/45 transition-colors group-hover:text-[var(--accent)]"
                        aria-hidden="true"
                      />
                      <span className="truncate underline decoration-[var(--text-primary)]/25 decoration-1 underline-offset-4 transition-colors group-hover:decoration-[var(--accent)]">
                        {email}
                      </span>
                    </a>
                  </div>

                  <button
                    type="button"
                    onClick={onCopyEmail}
                    aria-label="Copy email address"
                    className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-[var(--text-primary)]/20 bg-[var(--bg-canvas)]/80 px-3 font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-[var(--text-primary)]/75 backdrop-blur-xs transition-all duration-150 hover:border-[var(--text-primary)]/50 hover:text-[var(--text-primary)] active:scale-95 cursor-pointer"
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="h-3 w-3 text-[var(--accent)]" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </li>
              </ul>
            </div>
          </div>

          {/* Right: Exact Reference Framed Channels Elsewhere Box */}
          <div className="md:col-span-5 md:pt-10">
            <div className="border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/70 p-5 backdrop-blur-[2px] sm:p-6">
              <div className="mb-4 flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
                <span className="font-sans text-[10px] font-medium uppercase tracking-[0.2em] text-[var(--text-primary)]/55">
                  Channels · Elsewhere
                </span>
                <span className="font-serif-editorial text-sm italic text-[var(--text-primary)]/60">
                  Index
                </span>
              </div>

              <ul className="divide-y divide-[var(--border-subtle)]">
                {channels.map((ch) => (
                  <li key={ch.num}>
                    <a
                      href={ch.href}
                      target={ch.external ? '_blank' : undefined}
                      rel={ch.external ? 'noopener noreferrer' : undefined}
                      className="group flex items-center justify-between gap-3 py-3.5 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--focus-ring)]"
                    >
                      <div className="flex min-w-0 items-baseline gap-3">
                        <span className="font-sans text-[11px] font-medium tabular-nums text-[var(--text-primary)]/40 transition-colors group-hover:text-[var(--accent)]">
                          {ch.num}
                        </span>
                        <div className="min-w-0">
                          <span className="block font-serif-editorial text-[22px] leading-none text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent)]">
                            {ch.label}
                          </span>
                          <span className="mt-1 block truncate font-sans text-[11px] text-[var(--text-primary)]/55">
                            {ch.handle}
                          </span>
                        </div>
                      </div>

                      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--text-primary)]/15 text-[var(--text-primary)]/70 transition-all duration-200 group-hover:border-[var(--accent)]/50 group-hover:bg-[var(--accent)] group-hover:text-[var(--accent-ink)]">
                        <ArrowUpRight
                          className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          aria-hidden="true"
                        />
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Full-Width Renaissance Cloud Bank Artwork (/art/cloud.png) */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-x-0 bottom-0 z-[1] w-full overflow-hidden"
      >
        <img
          src="/art/cloud.png"
          alt=""
          width={1448}
          height={724}
          loading="lazy"
          decoding="async"
          className="archival-cloud-art h-[280px] w-full object-cover object-bottom sm:h-[400px] md:h-auto"
        />
      </div>

      {/* Soft Gradient Scrim Over Bottom Cloud Edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-28 bg-gradient-to-t from-[#211c17]/82 via-[#211c17]/38 to-transparent"
      />

      {/* Ivory Footer Bar Over Cloud Base */}
      <div className="relative z-10 border-t border-[#f5efe0]/15 px-5 py-5 text-[#f5efe0] md:px-12">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-[#f5efe0]/85 tabular-nums">
            <span>&copy; {name}</span>
            <span aria-hidden="true" className="text-[#f5efe0]/40">·</span>
            <span>{location}</span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-5 sm:justify-end">
            <nav aria-label="Footer navigation" className="flex items-center gap-5 font-serif-editorial text-[16px] text-[#f5efe0]/90">
              <button
                type="button"
                onClick={onGoHome}
                className="transition-opacity hover:opacity-65 cursor-pointer"
              >
                Home
              </button>
              <button
                type="button"
                onClick={() => onJumpToSection('credo')}
                className="transition-opacity hover:opacity-65 cursor-pointer"
              >
                Credo
              </button>
              <button
                type="button"
                onClick={() => onJumpToSection('experience')}
                className="transition-opacity hover:opacity-65 cursor-pointer"
              >
                Experience
              </button>
            </nav>

            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              aria-label="Back to top"
              className="group inline-flex items-center gap-1.5 rounded-full border border-[#f5efe0]/30 bg-[#211c17]/35 px-3 py-1 font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-[#f5efe0] backdrop-blur-xs transition-all duration-200 hover:border-[#f5efe0]/75 hover:bg-[#211c17]/60 active:scale-95 cursor-pointer"
            >
              <span>Top</span>
              <ArrowUp
                className="h-3 w-3 transition-transform duration-200 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
