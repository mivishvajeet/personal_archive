import React, { useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  Film,
  Github,
  Linkedin,
  Mail,
  Send,
} from 'lucide-react';
import { EyeTrackerCharacter } from './EyeTrackerCharacter';

interface SocialLinkItem {
  id: string;
  label: string;
  handle: string;
  href: string;
  external: boolean;
}

interface ContactSectionProps {
  email: string;
  location: string;
  letterboxdUrl: string;
  socials: SocialLinkItem[];
  copiedEmail: boolean;
  onCopyEmail: () => void;
}

export const ContactSection: React.FC<ContactSectionProps> = ({
  email,
  location,
  letterboxdUrl,
  socials,
  copiedEmail,
  onCopyEmail,
}) => {
  const [composerOpen, setComposerOpen] = useState(false);
  const [pressedBtn, setPressedBtn] = useState<'message' | 'copy' | null>(null);
  const [hoveredBtn, setHoveredBtn] = useState<'message' | 'copy' | null>(null);
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState<'idle' | 'sent' | 'copied'>('idle');

  const allSocials: SocialLinkItem[] = [
    ...socials.filter((s) => s.id !== 'email'),
    {
      id: 'letterboxd',
      label: 'Letterboxd',
      handle: '@mivishvajeet',
      href: letterboxdUrl,
      external: true,
    },
  ];

  const renderIcon = (id: string) => {
    if (id === 'github') return <Github className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
    if (id === 'linkedin') return <Linkedin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
    if (id === 'letterboxd') return <Film className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
    return <Mail className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = senderName.trim();
    const cleanMsg = message.trim();
    if (!cleanMsg) {
      setError('Write a short note before sending.');
      return;
    }
    setError('');
    const subject = cleanName
      ? `Hello from ${cleanName}`
      : 'Hello from your portfolio';
    const bodyLines = [
      cleanMsg,
      '',
      cleanName ? `— ${cleanName}` : '',
      senderEmail.trim() ? `Reply to: ${senderEmail.trim()}` : '',
    ]
      .filter((line, idx, arr) => !(line === '' && arr[idx - 1] === ''))
      .join('\n');

    const mailtoHref = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(bodyLines)}`;

    const a = document.createElement('a');
    a.href = mailtoHref;
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setSubmitted('sent');
  };

  const handleCopyDraft = async () => {
    const cleanMsg = message.trim();
    if (!cleanMsg) {
      setError('Write a short note first to copy.');
      return;
    }
    setError('');
    const composed = `${cleanMsg}${senderName.trim() ? `\n\n— ${senderName.trim()}` : ''}${
      senderEmail.trim() ? `\nReply to: ${senderEmail.trim()}` : ''
    }`;
    try {
      await navigator.clipboard.writeText(composed);
      setSubmitted('copied');
      window.setTimeout(() => setSubmitted('idle'), 2600);
    } catch {
      // Fallback for restricted clipboard contexts
      const ta = document.createElement('textarea');
      ta.value = composed;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        setSubmitted('copied');
        window.setTimeout(() => setSubmitted('idle'), 2600);
      } catch {
        setError('Could not copy automatically — select the text to copy.');
      }
      document.body.removeChild(ta);
    }
  };

  const showMsgCheck = composerOpen || submitted === 'sent';

  return (
    <section
      id="socials"
      data-bird-perch="true"
      className="reveal-section scroll-mt-14 border-t border-[var(--border-subtle)]"
      aria-labelledby="contact-heading"
    >
      <div className="px-5 sm:px-6 pt-11 sm:pt-12 pb-10 sm:pb-12 space-y-6">
        {/* Adenekan-inspired warm direct prompt */}
        <div className="space-y-1.5 max-w-[36rem]">
          <h2
            id="contact-heading"
            className="text-[22px] sm:text-[26px] font-normal leading-[1.22] tracking-[-0.024em] text-[var(--text-primary)] text-balance"
          >
            Building something worth caring about?
          </h2>
          <p className="text-[14.5px] sm:text-[15px] text-[var(--text-muted)] text-pretty">
            I&apos;d love to hear about it.{' '}
            <a
              href={`mailto:${email}`}
              className="text-[var(--text-primary)] underline decoration-[var(--border-strong)] underline-offset-4 transition-colors duration-200 hover:decoration-[var(--text-primary)]"
            >
              {email}
            </a>
          </p>
        </div>

        {/* Interactive Action Buttons with Live Cursor-Tracking Mascots */}
        <div className="space-y-3 max-w-[630px]">
          <ul aria-label="Get in touch" className="flex flex-wrap gap-2.5">
            <li>
              <button
                type="button"
                aria-pressed={composerOpen}
                onPointerEnter={() => setHoveredBtn('message')}
                onPointerLeave={() => {
                  setHoveredBtn(null);
                  setPressedBtn(null);
                }}
                onPointerDown={() => setPressedBtn('message')}
                onPointerUp={() => setPressedBtn(null)}
                onClick={() => {
                  setComposerOpen((prev) => !prev);
                  setSubmitted('idle');
                  setError('');
                }}
                className={`inline-flex cursor-pointer items-center rounded-[12px] py-2 pl-2.5 text-[14px] leading-none transition-[background-color,color,padding,transform] duration-200 ease-out active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                  composerOpen
                    ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)] pr-2.5'
                    : 'bg-[var(--bg-secondary)] text-[var(--text-primary)] pr-3.5 hover:bg-[var(--border-subtle)]'
                }`}
              >
                <span className="mr-2 inline-flex">
                  <EyeTrackerCharacter
                    shape="hex"
                    bodyColor={composerOpen ? 'var(--bg-canvas)' : 'var(--accent)'}
                    eyeColor={composerOpen ? 'var(--text-primary)' : 'var(--bg-canvas)'}
                    size={22}
                    squint={pressedBtn === 'message'}
                    attentive={hoveredBtn === 'message'}
                  />
                </span>
                <span className="whitespace-nowrap">Send a message</span>
                <span
                  aria-hidden="true"
                  className={`flex items-center justify-center overflow-hidden transition-[width,margin,opacity,transform] duration-200 ease-out ${
                    showMsgCheck
                      ? 'ml-2 w-[18px] scale-100 opacity-100'
                      : 'ml-0 w-0 scale-50 opacity-0'
                  }`}
                >
                  <span
                    className={`flex size-[18px] flex-none items-center justify-center rounded-full ${
                      composerOpen
                        ? 'bg-[var(--bg-canvas)] text-[var(--text-primary)]'
                        : 'bg-[var(--text-primary)] text-[var(--bg-canvas)]'
                    }`}
                  >
                    <Check className="size-2.5" strokeWidth={2.2} />
                  </span>
                </span>
              </button>
            </li>

            <li>
              <button
                type="button"
                onPointerEnter={() => setHoveredBtn('copy')}
                onPointerLeave={() => {
                  setHoveredBtn(null);
                  setPressedBtn(null);
                }}
                onPointerDown={() => setPressedBtn('copy')}
                onPointerUp={() => setPressedBtn(null)}
                onClick={onCopyEmail}
                className="inline-flex cursor-pointer items-center rounded-[12px] bg-[var(--bg-secondary)] py-2 pl-2 pr-3 text-[14px] leading-none text-[var(--text-primary)] transition-[background-color,color,padding,transform] duration-200 ease-out hover:bg-[var(--border-subtle)] active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              >
                <span className="mr-2 inline-flex">
                  <EyeTrackerCharacter
                    shape="circle"
                    bodyColor="#e6a8b7"
                    eyeColor="#141413"
                    size={22}
                    squint={pressedBtn === 'copy' || copiedEmail}
                    attentive={hoveredBtn === 'copy'}
                  />
                </span>
                <span className="whitespace-nowrap">
                  {copiedEmail ? 'Email copied' : 'Copy email'}
                </span>
                <span
                  aria-hidden="true"
                  className={`flex items-center justify-center overflow-hidden transition-[width,margin,opacity,transform] duration-200 ease-out ${
                    copiedEmail
                      ? 'ml-2 w-[18px] scale-100 opacity-100'
                      : 'ml-0 w-0 scale-50 opacity-0'
                  }`}
                >
                  <span className="flex size-[18px] flex-none items-center justify-center rounded-full bg-[var(--text-primary)] text-[var(--bg-canvas)]">
                    <Check className="size-2.5" strokeWidth={2.2} />
                  </span>
                </span>
              </button>
            </li>
          </ul>

          {/* Smooth Fold/Unfold Swap: Handwritten arrow note <-> Inline composer (no negative-margin jump) */}
          <div
            className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              composerOpen ? 'grid-rows-[0fr] opacity-0' : 'grid-rows-[1fr] opacity-100'
            }`}
            aria-hidden={composerOpen}
          >
            <div className="overflow-hidden">
              <p className="relative flex h-8 items-end pl-[3.6rem] font-hand text-[22px] leading-none whitespace-nowrap text-[var(--text-muted)]">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 40 34"
                  width="36"
                  height="30"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="pointer-events-none absolute -top-0.5 left-4 -scale-y-100 opacity-75"
                >
                  <path d="M36 6C24 4 12 9 9 26" />
                  <path d="M4.5 21.5L9 27l5-4.5" />
                </svg>
                <span className="inline-block -rotate-2 select-none">say hi, i don&apos;t bite</span>
              </p>
            </div>
          </div>

          <div
            className={`grid transition-[grid-template-rows,opacity] duration-350 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              composerOpen
                ? 'grid-rows-[1fr] opacity-100'
                : 'grid-rows-[0fr] opacity-0 pointer-events-none'
            }`}
            aria-hidden={!composerOpen}
          >
            <div className="overflow-hidden">
              <form
                onSubmit={handleSubmit}
                className="max-w-[540px] space-y-4 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block space-y-1">
                    <span className="font-mono-code text-[10.5px] text-[var(--text-faint)]">
                      Name
                    </span>
                    <input
                      type="text"
                      value={senderName}
                      onChange={(e) => {
                        setSenderName(e.target.value);
                        if (submitted !== 'idle') setSubmitted('idle');
                      }}
                      placeholder="Your name"
                      tabIndex={composerOpen ? 0 : -1}
                      className="w-full border-b border-[var(--border-subtle)] bg-transparent py-2 text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-faint)] transition-colors focus:border-[var(--text-primary)] focus:outline-none"
                    />
                  </label>

                  <label className="block space-y-1">
                    <span className="font-mono-code text-[10.5px] text-[var(--text-faint)]">
                      Email
                    </span>
                    <input
                      type="email"
                      value={senderEmail}
                      onChange={(e) => {
                        setSenderEmail(e.target.value);
                        if (submitted !== 'idle') setSubmitted('idle');
                      }}
                      placeholder="you@example.com"
                      tabIndex={composerOpen ? 0 : -1}
                      className="w-full border-b border-[var(--border-subtle)] bg-transparent py-2 text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-faint)] transition-colors focus:border-[var(--text-primary)] focus:outline-none"
                    />
                  </label>
                </div>

                <label className="block space-y-1">
                  <span className="font-mono-code text-[10.5px] text-[var(--text-faint)]">
                    Message
                  </span>
                  <textarea
                    rows={3}
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (error) setError('');
                      if (submitted !== 'idle') setSubmitted('idle');
                    }}
                    placeholder="Tell me what you're building or just say hello..."
                    tabIndex={composerOpen ? 0 : -1}
                    className="w-full resize-none border-b border-[var(--border-subtle)] bg-transparent py-2 text-[14px] leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-faint)] transition-colors focus:border-[var(--text-primary)] focus:outline-none"
                  />
                </label>

                {error && (
                  <p className="font-mono-code text-[11px] text-[var(--text-primary)]" role="alert">
                    {error}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex items-center gap-4">
                    <button
                      type="submit"
                      tabIndex={composerOpen ? 0 : -1}
                      className="group inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-[8px] bg-[var(--text-primary)] px-4 text-[12.5px] font-medium text-[var(--bg-canvas)] transition-opacity hover:opacity-85 active:scale-[0.98]"
                    >
                      <span>Open in mail app</span>
                      <Send
                        className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleCopyDraft()}
                      tabIndex={composerOpen ? 0 : -1}
                      className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 font-mono-code text-[11px] text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
                    >
                      {submitted === 'copied' ? (
                        <>
                          <Check className="w-3 h-3 text-[var(--text-primary)]" aria-hidden="true" />
                          <span className="text-[var(--text-primary)]">Message copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" aria-hidden="true" />
                          <span>Copy message</span>
                        </>
                      )}
                    </button>
                  </div>

                  {submitted === 'sent' && (
                    <p className="font-mono-code text-[11px] text-[var(--text-muted)]" role="status">
                      Opened in mail client.
                    </p>
                  )}
                </div>
              </form>
            </div>
          </div>
        </div>

        {/* Clean Unboxed Socials Row + Location */}
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-[var(--border-subtle)] pt-5">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5">
            {allSocials.map((social) => (
              <a
                key={social.id}
                href={social.href}
                target={social.external ? '_blank' : undefined}
                rel={social.external ? 'noopener noreferrer' : undefined}
                className="group relative inline-flex items-center gap-1.5 py-0.5 text-[13px] text-[var(--text-secondary)] transition-colors duration-200 hover:text-[var(--text-primary)]"
              >
                {renderIcon(social.id)}
                <span className="font-medium text-[var(--text-primary)]">{social.label}</span>
                <span className="font-mono-code text-[11px] text-[var(--text-faint)]">
                  {social.handle}
                </span>
                <ArrowUpRight
                  className="w-3 h-3 text-[var(--text-faint)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--text-primary)]"
                  aria-hidden="true"
                />
              </a>
            ))}
          </div>

          <span className="font-mono-code text-[11px] text-[var(--text-faint)]">
            {location}
          </span>
        </div>
      </div>
    </section>
  );
};
