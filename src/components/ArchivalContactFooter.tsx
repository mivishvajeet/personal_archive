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
    { num: '02', label: 'Letterboxd', handle: '@mivishvajeet', href: letterboxdUrl, external: true },
  ];

  return (
    <footer
      id="contact"
      aria-labelledby="footer-heading"
      className="relative w-full overflow-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)] scroll-mt-16"
    >
      {/* DESKTOP (md+): Full-bleed classical golden-pear beacon matched directly to canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none hidden md:block absolute inset-0 z-0 overflow-hidden"
      >
        {/* Light Mode — Calibrated to exact #e1dcc3 parchment */}
        <img
          src="/art/home-footer-parchment.webp?v=2"
          srcSet="/art/home-footer-parchment-md.webp?v=2 1080w, /art/home-footer-parchment.webp?v=2 1376w"
          sizes="100vw"
          alt="Classical woman atop a Corinthian marble column raising a glowing golden pear beneath sepia-gold celestial rings as a crowd gazes upward"
          width={1376}
          height={768}
          loading="lazy"
          decoding="async"
          className="home-footer-beacon-plate block dark:hidden h-full w-full object-cover object-[72%_0%]"
        />
        {/* Dark Mode — Calibrated to exact #0e0e0d obsidian */}
        <img
          src="/art/home-footer-obsidian.webp?v=2"
          srcSet="/art/home-footer-obsidian-md.webp?v=2 1080w, /art/home-footer-obsidian.webp?v=2 1376w"
          sizes="100vw"
          alt="Classical woman atop a Corinthian marble column raising a glowing golden pear beneath antique-gold celestial rings as a crowd gazes upward"
          width={1376}
          height={768}
          loading="lazy"
          decoding="async"
          className="home-footer-beacon-plate hidden dark:block h-full w-full object-cover object-[72%_0%]"
        />
      </div>

      {/* Feather-soft top dissolve erasing the top edge directly into the page canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden md:block absolute inset-x-0 top-0 z-[1] h-10 bg-gradient-to-b from-[var(--bg-canvas)] to-transparent"
      />

      {/* Whisper-soft localized radial halo behind desktop text only — keeps celestial rings & crowd crisp */}
      <div
        aria-hidden="true"
        className="home-footer-text-halo pointer-events-none hidden md:block absolute inset-0 z-[2]"
      />

      {/* Main Contact Block — anchored in the serene upper-left sky so ZERO text touches the crowd, woman, or pear */}
      <div className="relative z-10 mx-auto w-full max-w-6xl px-5 pt-16 pb-6 sm:pt-20 sm:pb-8 md:px-10 md:pt-20 md:pb-[210px] lg:px-12 lg:pt-24 lg:pb-[250px]">
        <div className="max-w-[33rem] space-y-5 md:space-y-6">
          <div className="flex items-center gap-2.5">
            <span
              className="h-2 w-2 rounded-full bg-[var(--accent)]"
              aria-hidden="true"
            />
            <span className="font-sans text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--text-primary)]/70">
              Get in touch
            </span>
          </div>

          <h2
            id="footer-heading"
            className="font-sans text-[38px] sm:text-[48px] lg:text-[56px] font-medium leading-[1.0] tracking-[-0.038em] text-[var(--text-primary)]"
          >
            Let&rsquo;s build something{' '}
            <span className="font-serif-editorial italic font-normal tracking-[-0.015em] text-[var(--accent)] underline decoration-[var(--accent)]/50 decoration-[1.5px] underline-offset-[6px]">
              enduring.
            </span>
          </h2>

          <p className="max-w-[42ch] font-sans text-sm sm:text-[15px] font-normal leading-[1.68] text-[var(--text-secondary)]">
            Whether it&rsquo;s a data problem, a civic map, a film worth arguing about, or just saying hello—my inbox is always open.
          </p>

          {/* Electronic Mail Hairline Row */}
          <div className="pt-1 space-y-2 max-w-[30rem]">
            <p className="font-sans text-[10px] font-medium uppercase tracking-[0.2em] text-[var(--text-muted)]">
              Electronic Mail
            </p>
            <div className="flex flex-wrap items-center justify-between gap-3 border-y border-[var(--border-strong)]/70 py-3">
              <a
                href={`mailto:${email}`}
                className="group inline-flex min-h-[44px] sm:min-h-0 items-center gap-2.5 font-serif-editorial text-[22px] sm:text-[26px] tracking-[-0.01em] text-[var(--text-primary)] transition-colors hover:text-[var(--accent)] min-w-0"
              >
                <Mail
                  className="h-4 w-4 shrink-0 text-[var(--text-muted)] transition-colors group-hover:text-[var(--accent)]"
                  aria-hidden="true"
                />
                <span className="truncate underline decoration-[var(--border-strong)] decoration-1 underline-offset-4 transition-colors group-hover:decoration-[var(--accent)]">
                  {email}
                </span>
              </a>

              <button
                type="button"
                onClick={onCopyEmail}
                aria-label="Copy email address"
                className="inline-flex h-10 sm:h-8 shrink-0 items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-canvas)]/80 px-3.5 sm:px-3 font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-[var(--text-primary)] backdrop-blur-sm transition-colors duration-150 hover:border-[var(--accent)] hover:text-[var(--accent)] active:scale-95 cursor-pointer"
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
            </div>
          </div>

          {/* Open Hairline Channels */}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-1.5 pt-0.5">
            {channels.map((ch) => (
              <a
                key={ch.num}
                href={ch.href}
                target={ch.external ? '_blank' : undefined}
                rel={ch.external ? 'noopener noreferrer' : undefined}
                className="group inline-flex min-h-[40px] sm:min-h-0 items-center gap-2 font-sans text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--text-secondary)] transition-colors hover:text-[var(--accent)]"
              >
                <span className="tabular-nums text-[var(--text-faint)] group-hover:text-[var(--accent)]">
                  {ch.num}
                </span>
                <span className="font-serif-editorial text-[19px] normal-case tracking-normal text-[var(--text-primary)] group-hover:text-[var(--accent)]">
                  {ch.label}
                </span>
                <span className="hidden sm:inline text-[11px] normal-case tracking-normal text-[var(--text-muted)]">
                  {ch.handle}
                </span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 text-[var(--text-muted)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent)]"
                  aria-hidden="true"
                />
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* MOBILE (<md): Unobstructed full-width 16:9 painting showing pear, woman, rings & crowd with zero text overlap */}
      <div
        aria-hidden="true"
        className="md:hidden relative -mt-4 w-full aspect-[16/10] overflow-hidden home-footer-mobile-mask"
      >
        <img
          src="/art/home-footer-parchment-md.webp?v=2"
          srcSet="/art/home-footer-parchment-md.webp?v=2 1080w, /art/home-footer-parchment.webp?v=2 1376w"
          sizes="100vw"
          alt="Classical woman atop a Corinthian marble column raising a glowing golden pear beneath sepia-gold celestial rings as a crowd gazes upward"
          width={1080}
          height={603}
          loading="lazy"
          decoding="async"
          className="home-footer-beacon-plate block dark:hidden h-full w-full object-cover object-[70%_12%]"
        />
        <img
          src="/art/home-footer-obsidian-md.webp?v=2"
          srcSet="/art/home-footer-obsidian-md.webp?v=2 1080w, /art/home-footer-obsidian.webp?v=2 1376w"
          sizes="100vw"
          alt="Classical woman atop a Corinthian marble column raising a glowing golden pear beneath antique-gold celestial rings as a crowd gazes upward"
          width={1080}
          height={603}
          loading="lazy"
          decoding="async"
          className="home-footer-beacon-plate hidden dark:block h-full w-full object-cover object-[70%_12%]"
        />
      </div>

      {/* Grounding bottom scrim over the marble balustrade (desktop) */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden md:block absolute inset-x-0 bottom-0 z-[3] h-28 bg-gradient-to-t from-[#211c17]/90 via-[#211c17]/48 to-transparent dark:from-[#0e0e0d]/95 dark:via-[#0e0e0d]/58"
      />

      {/* Slim Ivory Colophon Bar — beneath painting on mobile, grounded over balustrade on desktop */}
      <div className="relative md:absolute md:inset-x-0 md:bottom-0 z-10 bg-[#211c17] dark:bg-[#0e0e0d] md:bg-transparent md:dark:bg-transparent border-t border-[#f5efe0]/16 px-5 py-3.5 sm:py-4 text-[#f5efe0] md:px-10 lg:px-12">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-sans text-[10.5px] font-medium uppercase tracking-[0.16em] text-[#f5efe0]/88 tabular-nums">
            <span>&copy; {name}</span>
            <span aria-hidden="true" className="text-[#f5efe0]/40">·</span>
            <span>{location}</span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-5 sm:justify-end">
            <nav aria-label="Footer navigation" className="flex items-center gap-5 font-serif-editorial text-[16px] text-[#f5efe0]/92">
              <button
                type="button"
                onClick={onGoHome}
                className="inline-flex min-h-[40px] sm:min-h-0 items-center transition-colors hover:text-[#d4b87e] cursor-pointer"
              >
                Home
              </button>
              <button
                type="button"
                onClick={() => onJumpToSection('credo')}
                className="inline-flex min-h-[40px] sm:min-h-0 items-center transition-colors hover:text-[#d4b87e] cursor-pointer"
              >
                Credo
              </button>
              <button
                type="button"
                onClick={() => onJumpToSection('experience')}
                className="inline-flex min-h-[40px] sm:min-h-0 items-center transition-colors hover:text-[#d4b87e] cursor-pointer"
              >
                Experience
              </button>
            </nav>

            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              aria-label="Back to top"
              className="group inline-flex min-h-[38px] sm:min-h-0 items-center gap-1.5 rounded-full border border-[#f5efe0]/32 bg-[#211c17]/60 dark:bg-[#0e0e0d]/75 px-3.5 py-1.5 sm:px-3 sm:py-1 font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-[#f5efe0] backdrop-blur-sm transition-colors duration-200 hover:border-[#d4b87e]/80 hover:text-[#d4b87e] active:scale-95 cursor-pointer"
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
