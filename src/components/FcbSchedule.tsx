import React, { useMemo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';

type CompetitionFilter = 'All' | 'La Liga' | 'UCL';

interface FcbFixture {
  id: string;
  date: string;
  home: string;
  away: string;
  homeCode: string;
  awayCode: string;
  isBarcaHome: boolean;
  comp: Exclude<CompetitionFilter, 'All'>;
}

// Verified upcoming January 2027 fixtures from FotMob
const FCB_FIXTURES: FcbFixture[] = [
  { id: 'esp-fcb', date: '02 Jan', home: 'Espanyol', away: 'Barcelona', homeCode: 'ESP', awayCode: 'FCB', isBarcaHome: false, comp: 'La Liga' },
  { id: 'osa-fcb', date: '10 Jan', home: 'Osasuna', away: 'Barcelona', homeCode: 'OSA', awayCode: 'FCB', isBarcaHome: false, comp: 'La Liga' },
  { id: 'fcb-elc', date: '17 Jan', home: 'Barcelona', away: 'Elche', homeCode: 'FCB', awayCode: 'ELC', isBarcaHome: true, comp: 'La Liga' },
  { id: 'scp-fcb', date: '20 Jan', home: 'Sporting CP', away: 'Barcelona', homeCode: 'SCP', awayCode: 'FCB', isBarcaHome: false, comp: 'UCL' },
  { id: 'ala-fcb', date: '24 Jan', home: 'Alavés', away: 'Barcelona', homeCode: 'ALA', awayCode: 'FCB', isBarcaHome: false, comp: 'La Liga' },
  { id: 'fcb-com', date: '27 Jan', home: 'Barcelona', away: 'Como', homeCode: 'FCB', awayCode: 'COM', isBarcaHome: true, comp: 'UCL' },
  { id: 'fcb-val', date: '31 Jan', home: 'Barcelona', away: 'Valencia', homeCode: 'FCB', awayCode: 'VAL', isBarcaHome: true, comp: 'La Liga' },
];

const FILTERS: CompetitionFilter[] = ['All', 'La Liga', 'UCL'];
const FOTMOB_URL = 'https://www.fotmob.com/teams/8634/fixtures/barcelona';

const DotCrest: React.FC<{ isBarca: boolean }> = ({ isBarca }) =>
  isBarca ? (
    <span
      aria-hidden="true"
      className="inline-block size-3 shrink-0 rounded-full ring-1 ring-black/10 dark:ring-white/15"
      style={{ background: 'linear-gradient(90deg, #004d98 50%, #a50044 50%)' }}
    />
  ) : (
    <span
      aria-hidden="true"
      className="inline-block size-3 shrink-0 rounded-full border border-[var(--border-strong)] bg-[var(--bg-secondary)]"
    />
  );

export const FcbSchedule: React.FC = () => {
  const [filter, setFilter] = useState<CompetitionFilter>('All');

  const rows = useMemo(
    () => (filter === 'All' ? FCB_FIXTURES : FCB_FIXTURES.filter((f) => f.comp === filter)),
    [filter]
  );

  return (
    <section
      aria-labelledby="fcb-schedule-heading"
      className="border-b border-[var(--border-subtle)] py-10 space-y-4"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <DotCrest isBarca />
          <h4
            id="fcb-schedule-heading"
            className="text-[15px] font-medium tracking-[-0.015em] text-[var(--text-primary)]"
          >
            FC Barcelona
          </h4>
        </div>

        <div className="flex items-center gap-4" role="tablist" aria-label="Filter fixtures">
          {FILTERS.map((item) => {
            const active = filter === item;
            return (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(item)}
                className={`font-mono-code text-[11px] transition-colors cursor-pointer ${
                  active
                    ? 'text-[var(--text-primary)] underline underline-offset-4'
                    : 'text-[var(--text-faint)] hover:text-[var(--text-secondary)]'
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>
      </div>

      <div className="divide-y divide-[var(--border-subtle)] rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
        {rows.map((f) => (
          <div
            key={f.id}
            className="grid grid-cols-[54px_minmax(0,1fr)_auto] items-center gap-3 px-3.5 py-2.5 transition-colors hover:bg-[var(--bg-secondary)]/55"
          >
            <span className="font-mono-code text-[11px] text-[var(--text-muted)] tabular-nums">
              {f.date}
            </span>

            <div className="flex flex-col gap-1 min-w-0">
              <div className="flex items-center gap-2 min-w-0">
                <DotCrest isBarca={f.home === 'Barcelona'} />
                <span
                  className={`text-[13px] leading-none truncate ${
                    f.home === 'Barcelona'
                      ? 'font-medium text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {f.home}
                </span>
              </div>
              <div className="flex items-center gap-2 min-w-0">
                <DotCrest isBarca={f.away === 'Barcelona'} />
                <span
                  className={`text-[13px] leading-none truncate ${
                    f.away === 'Barcelona'
                      ? 'font-medium text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {f.away}
                </span>
              </div>
            </div>

            <div className="text-right font-mono-code text-[10.5px] text-[var(--text-faint)] whitespace-nowrap tabular-nums">
              <span>{f.comp}</span>
              <span className="mx-1.5 opacity-40">·</span>
              <span className={f.isBarcaHome ? 'text-[#a50044] dark:text-[#e58aa8]' : ''}>
                {f.isBarcaHome ? 'H' : 'A'}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-end">
        <a
          href={FOTMOB_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-mono-code text-[10.5px] text-[var(--text-faint)] hover:text-[var(--text-primary)] transition-colors"
        >
          <span>FotMob</span>
          <ArrowUpRight className="size-3" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
};
