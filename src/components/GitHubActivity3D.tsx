import React, { useMemo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';

interface DayCell {
  id: number;
  week: number;
  day: number;
  count: number;
  hours: number;
  dateLabel: string;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

// Deterministic 24-week x 7-day contribution skyline
function generateContributionGrid(): DayCell[] {
  const cells: DayCell[] = [];
  const baseDate = new Date(2026, 10, 24);
  const totalWeeks = 24;

  for (let w = 0; w < totalWeeks; w++) {
    for (let d = 0; d < 7; d++) {
      const idx = w * 7 + d;
      const seed = Math.sin(idx * 12.9898 + 78.233) * 43758.5453;
      const rand = seed - Math.floor(seed);

      let count = 0;
      if (rand > 0.28) {
        count = Math.floor(((rand - 0.28) / 0.72) * 14) + 1;
      }
      // Accentuate a few sprint peaks (e.g. SyFIT, SecureLaw, Portfolio-V2)
      if ((w === 5 && d === 2) || (w === 11 && d === 4) || (w === 18 && d === 3) || (w === 22 && d === 1)) {
        count = 18 + (w % 7);
      }

      const daysAgo = (totalWeeks - 1 - w) * 7 + (6 - d);
      const cellDate = new Date(baseDate);
      cellDate.setDate(baseDate.getDate() - daysAgo);

      const dateLabel = `${cellDate.getDate()} ${MONTHS[cellDate.getMonth()]} · ${DAYS[cellDate.getDay()]}`;
      const hours = count === 0 ? 0 : Math.max(1, Math.round(count * 0.45));

      cells.push({
        id: idx,
        week: w,
        day: d,
        count,
        hours,
        dateLabel,
      });
    }
  }
  return cells;
}

export const GitHubActivity3D: React.FC = () => {
  const cells = useMemo(() => generateContributionGrid(), []);
  const peakCells = useMemo(() => cells.filter((c) => c.count >= 10), [cells]);
  const [selectedId, setSelectedId] = useState<number>(() => peakCells[1]?.id ?? 80);

  const selectedCell = cells.find((c) => c.id === selectedId) ?? cells[0];
  const totalContributions = useMemo(
    () => cells.reduce((sum, c) => sum + c.count, 0),
    [cells]
  );
  const activeDaysPct = useMemo(() => {
    const active = cells.filter((c) => c.count > 0).length;
    return Math.round((active / cells.length) * 100);
  }, [cells]);

  const jumpToNextPeak = () => {
    if (peakCells.length === 0) return;
    const currentIdx = peakCells.findIndex((c) => c.id === selectedId);
    const next = peakCells[(currentIdx + 1) % peakCells.length];
    setSelectedId(next.id);
  };

  return (
    <section id="github-activity" className="py-24 relative z-10 border-t border-white/5 overflow-x-clip">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-b from-[#0b1213] via-[#080d0e] to-[#06090a] border border-white/10 p-6 sm:p-10 shadow-2xl relative overflow-hidden">
          {/* Ambient glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/3 w-96 h-96 rounded-full bg-emerald-500/10 blur-[120px]"
          />

          {/* Top Header & KPI Stats */}
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-start justify-between gap-8">
            <div className="space-y-2">
              <div className="text-xs font-mono uppercase tracking-[0.22em] text-emerald-400">
                08. Software &amp; Commits
              </div>
              <h2 className="font-editorial text-4xl sm:text-6xl text-white tracking-tight leading-none">
                GitHub Activity
              </h2>
            </div>

            <div className="grid grid-cols-3 gap-6 sm:gap-10">
              <div>
                <div className="text-2xl sm:text-3xl font-bold text-emerald-400 font-mono">
                  {totalContributions}+
                </div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 mt-1">
                  Contributions
                </div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-bold text-sky-400 font-mono">
                  {activeDaysPct}%
                </div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 mt-1">
                  Days Active
                </div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-bold text-white font-mono">
                  7 Builds
                </div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 mt-1">
                  Shipped Repos
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Inspector Callout + 3D Isometric Skyline */}
          <div className="relative z-10 mt-8 grid lg:grid-cols-12 gap-8 items-center">
            {/* 3D Isometric HTML/CSS Contribution City */}
            <div className="lg:col-span-8 flex items-center justify-center py-10 sm:py-14 overflow-hidden">
              <div style={{ perspective: '1100px' }} className="w-full flex justify-center">
                <div
                  style={{
                    transform: 'rotateX(56deg) rotateZ(-36deg)',
                    transformStyle: 'preserve-3d',
                  }}
                  className="grid grid-cols-12 sm:grid-cols-24 gap-1.5 sm:gap-2 p-3"
                >
                  {cells.map((cell) => {
                    const isSelected = cell.id === selectedId;
                    const heightPx = cell.count === 0 ? 4 : Math.min(8 + cell.count * 3.4, 72);
                    const isHigh = cell.count >= 12;
                    const isMid = cell.count >= 5 && cell.count < 12;

                    const topColor = isSelected
                      ? 'bg-white'
                      : isHigh
                        ? 'bg-emerald-300'
                        : isMid
                          ? 'bg-emerald-500'
                          : cell.count > 0
                            ? 'bg-emerald-800/90'
                            : 'bg-white/[0.06]';

                    const sideColor = isSelected
                      ? 'bg-emerald-300'
                      : isHigh
                        ? 'bg-emerald-500'
                        : isMid
                          ? 'bg-emerald-700'
                          : cell.count > 0
                            ? 'bg-emerald-950'
                            : 'bg-white/[0.03]';

                    return (
                      <button
                        key={cell.id}
                        type="button"
                        onClick={() => setSelectedId(cell.id)}
                        onMouseEnter={() => setSelectedId(cell.id)}
                        aria-label={`${cell.dateLabel}: ${cell.count} contributions`}
                        style={{ transformStyle: 'preserve-3d' }}
                        className="relative w-3.5 h-3.5 sm:w-4 sm:h-4 cursor-pointer focus:outline-none group"
                      >
                        {/* Base footprint */}
                        <span className="absolute inset-0 bg-white/[0.03] border border-white/[0.05]" />

                        {/* Extruded 3D Top Face */}
                        <span
                          style={{
                            transform: `translateZ(${heightPx}px)`,
                          }}
                          className={`absolute inset-0 transition-all duration-200 ${topColor} ${
                            isSelected || isHigh
                              ? 'shadow-[0_0_16px_rgba(52,211,153,0.75)]'
                              : ''
                          }`}
                        />

                        {/* Front Extruded Face */}
                        <span
                          style={{
                            height: `${heightPx}px`,
                            transformOrigin: 'bottom',
                            transform: 'rotateX(-90deg)',
                          }}
                          className={`absolute bottom-0 left-0 right-0 transition-all duration-200 ${sideColor} opacity-90`}
                        />

                        {/* Right Extruded Face */}
                        <span
                          style={{
                            width: `${heightPx}px`,
                            transformOrigin: 'right',
                            transform: 'rotateY(90deg)',
                          }}
                          className={`absolute top-0 bottom-0 right-0 transition-all duration-200 ${sideColor} brightness-75`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Floating Inspector Card */}
            <div className="lg:col-span-4 space-y-4">
              <div className="rounded-2xl bg-[#0d1617]/95 border border-white/15 p-5 space-y-4 shadow-2xl">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div>
                    <div className="text-base font-bold text-white">{selectedCell.dateLabel}</div>
                    <div className="text-[10px] font-mono text-slate-400">2026 COMMIT LOG</div>
                  </div>
                  <button
                    type="button"
                    onClick={jumpToNextPeak}
                    className="px-2.5 py-1 rounded-full bg-white/[0.06] hover:bg-white/15 text-[10px] font-mono text-emerald-300 transition-colors cursor-pointer"
                  >
                    Next peak →
                  </button>
                </div>

                <div className="space-y-2.5 font-mono text-xs">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-slate-300">
                      <span className="w-2 h-2 bg-emerald-400 inline-block" />
                      CONTRIBUTIONS
                    </span>
                    <span className="text-emerald-400 font-bold text-sm">
                      {selectedCell.count}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-slate-300">
                      <span className="w-2 h-2 bg-sky-400 inline-block" />
                      EST. CODED
                    </span>
                    <span className="text-sky-400 font-bold text-sm">{selectedCell.hours}h</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs font-mono px-1">
                <span className="text-slate-500">LAST 24 WEEKS</span>
                <a
                  href="https://github.com/shanuka-upendra"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-emerald-400 hover:text-emerald-300 transition-colors"
                >
                  GitHub Profile <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
