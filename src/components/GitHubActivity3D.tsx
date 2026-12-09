import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, RotateCcw, RotateCw } from 'lucide-react';

interface DayCell {
  id: number;
  week: number;
  day: number;
  count: number;
  hours: number;
  dateLabel: string;
  year: number;
}

const GITHUB_USERNAME = 'shanuka-upendra';
const CONTRIBUTIONS_API = `https://github-contributions-api.jogruber.de/v4/${GITHUB_USERNAME}?y=last`;
const SKYLINE_CACHE_KEY = 'github_skyline_52w_v1';
const TOTAL_WEEKS = 52;
const TOTAL_CELLS = TOTAL_WEEKS * 7;

function readCachedSkyline(): DayCell[] | null {
  try {
    const raw = sessionStorage.getItem(SKYLINE_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length === TOTAL_CELLS ? parsed : null;
  } catch {
    return null;
  }
}

const DEFAULT_TILT = 58;
const DEFAULT_YAW = -18;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

function parseIsoDate(isoDate: string): Date {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return new Date(isoDate);
  return new Date(y, m - 1, d);
}

function formatCellMeta(date: Date, count: number, id: number): DayCell {
  return {
    id,
    week: Math.floor(id / 7),
    day: id % 7,
    count,
    hours: count === 0 ? 0 : Math.max(1, Math.round(count * 0.45)),
    dateLabel: `${date.getDate()} ${MONTHS[date.getMonth()]} · ${DAYS[date.getDay()]}`,
    year: date.getFullYear(),
  };
}

// Fallback 52-week skyline anchored to today's date if offline/API unavailable
function generateFallbackGrid(today: Date): DayCell[] {
  const cells: DayCell[] = [];
  for (let i = 0; i < TOTAL_CELLS; i++) {
    const w = Math.floor(i / 7);
    const d = i % 7;
    const seed = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
    const rand = seed - Math.floor(seed);

    let count = 0;
    if (rand > 0.3) {
      count = Math.floor(((rand - 0.3) / 0.7) * 14) + 1;
    }
    if (
      (w === 8 && d === 2) ||
      (w === 19 && d === 4) ||
      (w === 31 && d === 3) ||
      (w === 42 && d === 1) ||
      (w === 49 && d === 5)
    ) {
      count = 18 + (w % 7);
    }

    const daysAgo = TOTAL_CELLS - 1 - i;
    const cellDate = new Date(today);
    cellDate.setDate(today.getDate() - daysAgo);
    cells.push(formatCellMeta(cellDate, count, i));
  }
  return cells;
}

function buildLiveGrid(contributions: Array<{ date: string; count: number }>): DayCell[] {
  const sorted = [...contributions].sort((a, b) => a.date.localeCompare(b.date));
  const sliced = sorted.slice(-TOTAL_CELLS);
  const padCount = Math.max(0, TOTAL_CELLS - sliced.length);
  const cells: DayCell[] = [];

  if (padCount > 0) {
    const firstDate = sliced[0] ? parseIsoDate(sliced[0].date) : new Date();
    for (let i = padCount; i > 0; i--) {
      const d = new Date(firstDate);
      d.setDate(firstDate.getDate() - i);
      cells.push(formatCellMeta(d, 0, cells.length));
    }
  }

  for (const entry of sliced) {
    cells.push(formatCellMeta(parseIsoDate(entry.date), Number(entry.count) || 0, cells.length));
  }

  return cells;
}

interface SkylineCellProps {
  cell: DayCell;
  isSelected: boolean;
  onSelect: (id: number) => void;
}

const SkylineCell = memo<SkylineCellProps>(({ cell, isSelected, onSelect }) => {
  const heightPx = cell.count === 0 ? 4 : Math.min(8 + cell.count * 3.2, 68);
  const isHigh = cell.count >= 12;
  const isMid = cell.count >= 5 && cell.count < 12;

  const topColor = isSelected
    ? 'bg-white shadow-[0_0_14px_rgba(52,211,153,0.85)]'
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
      type="button"
      onClick={() => onSelect(cell.id)}
      onMouseEnter={() => onSelect(cell.id)}
      aria-label={`${cell.dateLabel}: ${cell.count} contributions`}
      style={{ transformStyle: 'preserve-3d' }}
      className="relative w-2 h-2 sm:w-2.5 sm:h-2.5 cursor-pointer focus:outline-none"
    >
      {/* Base footprint */}
      <span className="absolute inset-0 bg-white/[0.03] border border-white/[0.05]" />

      {/* Extruded 3D Top Face */}
      <span
        style={{ transform: `translateZ(${heightPx}px)` }}
        className={`absolute inset-0 transition-colors duration-150 ${topColor}`}
      />

      {/* Front Extruded Face */}
      <span
        style={{
          height: `${heightPx}px`,
          transformOrigin: 'bottom',
          transform: 'rotateX(-90deg)',
        }}
        className={`absolute bottom-0 left-0 right-0 ${sideColor} opacity-90`}
      />

      {/* Right Extruded Face */}
      <span
        style={{
          width: `${heightPx}px`,
          transformOrigin: 'right',
          transform: 'rotateY(90deg)',
        }}
        className={`absolute top-0 bottom-0 right-0 ${sideColor} opacity-70`}
      />
    </button>
  );
});

SkylineCell.displayName = 'SkylineCell';

export const GitHubActivity3D: React.FC = () => {
  const [liveCells, setLiveCells] = useState<DayCell[] | null>(() => readCachedSkyline());
  const [isScrolling, setIsScrolling] = useState(false);

  // 3D view rotation state
  const [tilt, setTilt] = useState(DEFAULT_TILT);
  const [yaw, setYaw] = useState(DEFAULT_YAW);
  const [autoRotate, setAutoRotate] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef<{ startX: number; startY: number; startYaw: number; startTilt: number } | null>(
    null
  );

  const fallbackCells = useMemo(() => generateFallbackGrid(new Date()), []);
  const cells = liveCells ?? fallbackCells;

  const peakCells = useMemo(() => {
    const high = cells.filter((c) => c.count >= 10);
    if (high.length > 0) return high;
    return [...cells]
      .filter((c) => c.count > 0)
      .sort((a, b) => b.count - a.count)
      .slice(0, 8)
      .sort((a, b) => a.id - b.id);
  }, [cells]);

  const [selectedId, setSelectedId] = useState<number>(() => peakCells[1]?.id ?? cells.length - 1);

  // Fetch live day-by-day GitHub contributions for the past 52 weeks (with 5s timeout + session cache)
  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 5000);

    const fetchLatest = async () => {
      try {
        const res = await fetch(CONTRIBUTIONS_API, {
          cache: 'no-store',
          signal: controller.signal,
        });
        if (!res.ok) return;
        const json = await res.json();
        if (active && Array.isArray(json.contributions) && json.contributions.length > 0) {
          const nextCells = buildLiveGrid(json.contributions);
          setLiveCells(nextCells);
          try {
            sessionStorage.setItem(SKYLINE_CACHE_KEY, JSON.stringify(nextCells));
          } catch {
            // Ignore storage quota errors
          }
          const peaks = nextCells.filter((c) => c.count >= 10);
          const defaultTarget = peaks[peaks.length - 1] ?? nextCells[nextCells.length - 1];
          if (defaultTarget) setSelectedId(defaultTarget.id);
        }
      } catch {
        // Keep cached or fallback grid anchored to today's date
      } finally {
        window.clearTimeout(timeoutId);
      }
    };

    fetchLatest();
    return () => {
      active = false;
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, []);

  // Optional smooth auto-rotation
  useEffect(() => {
    if (!autoRotate || isDragging) return;
    let rafId: number;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(now - lastTime, 50);
      lastTime = now;
      setYaw((prev) => prev + dt * 0.018);
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [autoRotate, isDragging]);

  // Prevent hover re-renders while scrolling the page
  useEffect(() => {
    let timeoutId: number | undefined;
    const onScroll = () => {
      setIsScrolling((prev) => (prev ? prev : true));
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
      timeoutId = window.setTimeout(() => setIsScrolling(false), 140);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Allow clicking individual cells without starting a drag unless moved
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      startYaw: yaw,
      startTilt: tilt,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (!isDragging && Math.hypot(dx, dy) > 5) {
      setIsDragging(true);
      setAutoRotate(false);
    }
    if (Math.hypot(dx, dy) > 5) {
      setYaw(dragRef.current.startYaw + dx * 0.35);
      setTilt(Math.max(25, Math.min(75, dragRef.current.startTilt - dy * 0.25)));
    }
  };

  const handlePointerUp = () => {
    dragRef.current = null;
    if (isDragging) {
      window.setTimeout(() => setIsDragging(false), 40);
    }
  };

  const handleSelect = useCallback((id: number) => {
    setSelectedId(id);
  }, []);

  const selectedCell = cells.find((c) => c.id === selectedId) ?? cells[cells.length - 1];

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

  const resetView = () => {
    setAutoRotate(false);
    setTilt(DEFAULT_TILT);
    setYaw(DEFAULT_YAW);
  };

  return (
    <section id="github-activity" className="py-24 relative z-10 border-t border-white/5 overflow-x-clip">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div
          style={{ transform: 'translateZ(0)' }}
          className="rounded-3xl bg-gradient-to-b from-[#0b1213] via-[#080d0e] to-[#06090a] border border-white/10 p-6 sm:p-10 shadow-2xl relative overflow-hidden"
        >
          {/* Ambient glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/3 w-96 h-96 rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.14)_0%,transparent_70%)]"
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

            <div className="grid grid-cols-3 gap-3 sm:gap-10">
              <div>
                <div className="text-xl sm:text-3xl font-bold text-emerald-400 font-mono">
                  {totalContributions}+
                </div>
                <div className="text-[9px] sm:text-[10px] font-mono uppercase tracking-wider text-slate-400 mt-1">
                  Contributions
                </div>
              </div>
              <div>
                <div className="text-xl sm:text-3xl font-bold text-sky-400 font-mono">
                  {activeDaysPct}%
                </div>
                <div className="text-[9px] sm:text-[10px] font-mono uppercase tracking-wider text-slate-400 mt-1">
                  Days Active
                </div>
              </div>
              <div>
                <div className="text-xl sm:text-3xl font-bold text-white font-mono whitespace-nowrap">
                  7 Builds
                </div>
                <div className="text-[9px] sm:text-[10px] font-mono uppercase tracking-wider text-slate-400 mt-1">
                  Shipped Repos
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Inspector Callout + 52-Week 3D Isometric Skyline */}
          <div className="relative z-10 mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* 3D Isometric Contribution City with Drag & Button Rotation */}
            <div className="lg:col-span-8 min-w-0 w-full flex flex-col items-center">
              <div
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerLeave={handlePointerUp}
                style={{ touchAction: 'pan-y' }}
                className={`w-full max-w-full flex items-center justify-center h-[190px] sm:h-auto sm:py-20 overflow-hidden select-none [contain:layout_paint] ${isDragging ? 'cursor-grabbing' : 'cursor-grab'
                  }`}
              >
                <div
                  style={{ perspective: '1200px' }}
                  className="shrink-0 flex justify-center scale-[0.46] sm:scale-100 origin-center"
                >
                  <div
                    style={{
                      transform: `rotateX(${tilt}deg) rotateZ(${yaw}deg)`,
                      transformStyle: 'preserve-3d',
                      transition: isDragging || autoRotate ? 'none' : 'transform 250ms ease-out',
                    }}
                    className={`grid grid-flow-col grid-rows-7 gap-[3px] sm:gap-1 p-2 ${isScrolling || isDragging ? 'pointer-events-none' : ''
                      }`}
                  >
                    {cells.map((cell) => (
                      <SkylineCell
                        key={cell.id}
                        cell={cell}
                        isSelected={cell.id === selectedId}
                        onSelect={handleSelect}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* View Rotation Controls */}
              <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] font-mono text-slate-400">
                <span className="text-slate-500 mr-1 hidden sm:inline">Drag to rotate ·</span>
                <button
                  type="button"
                  onClick={() => {
                    setAutoRotate(false);
                    setYaw((y) => y - 45);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/[0.04] hover:bg-white/10 border border-white/10 text-slate-300 transition-colors cursor-pointer"
                  aria-label="Rotate left 45 degrees"
                >
                  <RotateCcw className="w-3 h-3 text-emerald-400" /> -45°
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAutoRotate(false);
                    setYaw((y) => y + 45);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/[0.04] hover:bg-white/10 border border-white/10 text-slate-300 transition-colors cursor-pointer"
                  aria-label="Rotate right 45 degrees"
                >
                  +45° <RotateCw className="w-3 h-3 text-emerald-400" />
                </button>
                <button
                  type="button"
                  onClick={() => setAutoRotate((v) => !v)}
                  className={`px-2.5 py-1 rounded-full border transition-colors cursor-pointer ${autoRotate
                    ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                    : 'bg-white/[0.04] hover:bg-white/10 border-white/10 text-slate-300'
                    }`}
                >
                  {autoRotate ? 'Spinning' : 'Auto-spin'}
                </button>
                <button
                  type="button"
                  onClick={resetView}
                  className="px-2.5 py-1 rounded-full bg-white/[0.04] hover:bg-white/10 border border-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  Reset
                </button>
              </div>
            </div>

            {/* Floating Inspector Card */}
            <div className="lg:col-span-4 min-w-0 w-full space-y-4">
              <div className="rounded-2xl bg-[#0d1617]/95 border border-white/15 p-5 space-y-4 shadow-2xl">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div>
                    <div className="text-base font-bold text-white">{selectedCell.dateLabel}</div>
                    <div className="text-[10px] font-mono text-slate-400">
                      {selectedCell.year} COMMIT LOG
                    </div>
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
                <span className="text-slate-500">LAST 52 WEEKS</span>
                <a
                  href={`https://github.com/${GITHUB_USERNAME}`}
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
